from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4
import re, sqlite3, os, io
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from PIL import Image

BASE=Path(__file__).resolve().parent.parent
DATA=BASE/'data'; UPLOADS=DATA/'uploads'; DATA.mkdir(exist_ok=True); UPLOADS.mkdir(exist_ok=True)
DB=DATA/'campus360.db'; MAX_UPLOAD=8*1024*1024; ALLOWED={'image/jpeg','image/png','image/webp'}
ADMIN_API_KEY=os.getenv('CAMPUS360_ADMIN_KEY', '')
app=FastAPI(title='CAMPUS360 AI API',version='0.1.0',description='Hackathon prototype API for CIT Chennai campus lost-and-found.')
ALLOWED_ORIGINS=[x.strip() for x in os.getenv('CAMPUS360_CORS_ORIGINS','http://localhost:5173,http://127.0.0.1:5173').split(',') if x.strip()]
app.add_middleware(CORSMiddleware,allow_origins=ALLOWED_ORIGINS,allow_credentials=False,allow_methods=['GET','POST','PATCH','OPTIONS'],allow_headers=['Content-Type','x-admin-key'])
app.mount('/uploads',StaticFiles(directory=UPLOADS),name='uploads')

def db():
    c=sqlite3.connect(DB); c.row_factory=sqlite3.Row; return c

def init():
    with db() as c:
        c.execute("CREATE TABLE IF NOT EXISTS reports(id TEXT PRIMARY KEY,kind TEXT NOT NULL CHECK(kind IN ('lost','found')),title TEXT NOT NULL,category TEXT NOT NULL,description TEXT NOT NULL,location TEXT NOT NULL,contact TEXT,image_path TEXT,status TEXT NOT NULL DEFAULT 'pending',created_at TEXT NOT NULL)")
init()

def public(row):
    d=dict(row); d['image_url']=f"/{d['image_path']}" if d.get('image_path') else None; d.pop('contact',None); return d

def public_pair(r):
    return {k:r[k] for k in ['id','kind','title','category','description','location','created_at']} | {'image_url':f"/{r['image_path']}" if r.get('image_path') else None}

def dhash(path):
    if not path: return None
    try:
        image=Image.open(BASE/path).convert('L').resize((9,8))
        pixels=list(image.get_flattened_data()); bits=0
        for y in range(8):
            for x in range(8): bits=(bits<<1) | int(pixels[y*9+x] > pixels[y*9+x+1])
        return bits
    except (OSError, ValueError): return None

def image_similarity(path_a,path_b):
    ha,hb=dhash(path_a),dhash(path_b)
    if ha is None or hb is None: return None
    return round(1-(ha^hb).bit_count()/64,3)

@app.get('/health')
def health(): return {'status':'ok','service':'campus360-api'}

@app.get('/reports')
def reports():
    with db() as c: rows=c.execute('SELECT * FROM reports ORDER BY created_at DESC').fetchall()
    return [public(r) for r in rows]

@app.post('/reports')
async def create_report(kind:str=Form(...),title:str=Form(...),category:str=Form(...),description:str=Form(...),location:str=Form(...),contact:str=Form(''),image:UploadFile|None=File(None)):
    if kind not in {'lost','found'}: raise HTTPException(400,'kind must be lost or found')
    if not title.strip() or not description.strip() or not location.strip(): raise HTTPException(400,'title, description and location are required')
    image_path=None
    if image and image.filename:
        if image.content_type not in ALLOWED: raise HTTPException(415,'Only JPG, PNG and WEBP images are accepted')
        content=await image.read(MAX_UPLOAD+1)
        if len(content)>MAX_UPLOAD: raise HTTPException(413,'Image must be 8 MB or smaller')
        try:
            with Image.open(io.BytesIO(content)) as check:
                fmt=check.format; check.verify()
        except (OSError, ValueError): raise HTTPException(415,'Uploaded file is not a valid image')
        formats={'JPEG':('.jpg','image/jpeg'),'PNG':('.png','image/png'),'WEBP':('.webp','image/webp')}
        if fmt not in formats or formats[fmt][1] != image.content_type: raise HTTPException(415,'Image content does not match its declared file type')
        name=f'{uuid4().hex}{formats[fmt][0]}'; (UPLOADS/name).write_bytes(content); image_path=f'uploads/{name}'
    rid=uuid4().hex[:12]; created=datetime.now(timezone.utc).isoformat()
    with db() as c:
        c.execute('INSERT INTO reports(id,kind,title,category,description,location,contact,image_path,created_at) VALUES(?,?,?,?,?,?,?,?,?)',(rid,kind,title.strip(),category.strip(),description.strip(),location.strip(),contact.strip(),image_path,created))
        row=c.execute('SELECT * FROM reports WHERE id=?',(rid,)).fetchone()
    return public(row)

def words(s): return set(re.findall(r'[a-z0-9]+',(s or '').lower()))
def score(a,b):
    x=words(a['title']+' '+a['description']); y=words(b['title']+' '+b['description'])
    overlap=len(x&y)/max(1,len(x|y)); cat=float(a['category'].lower()==b['category'].lower()); loc=float(a['location'].lower()==b['location'].lower())
    visual=image_similarity(a.get('image_path'),b.get('image_path'))
    val=round(.55*overlap+.30*cat+.15*loc,3) if visual is None else round(.40*overlap+.20*cat+.10*loc+.30*visual,3)
    reasons=[]
    if cat: reasons.append('same category')
    if overlap: reasons.append('overlapping description terms')
    if loc: reasons.append('same reported location')
    if visual is not None: reasons.append(f'visual hash similarity {visual:.0%}')
    return val,', '.join(reasons) or 'weak text similarity'

@app.get('/matches')
def matches():
    with db() as c: rows=[dict(r) for r in c.execute("SELECT * FROM reports WHERE status='pending'").fetchall()]
    out=[]
    for a in [r for r in rows if r['kind']=='lost']:
        for b in [r for r in rows if r['kind']=='found']:
            s,reason=score(a,b)
            if s>=.20: out.append({'id':a['id']+'-'+b['id'],'score':s,'reason':reason,'lost':public_pair(a),'found':public_pair(b)})
    return sorted(out,key=lambda x:x['score'],reverse=True)

@app.get('/admin/reports')
def admin_reports(x_admin_key:str=Header(default='')):
    if not ADMIN_API_KEY or x_admin_key!=ADMIN_API_KEY: raise HTTPException(403,'Admin access is not configured or key is invalid')
    with db() as c: rows=c.execute('SELECT * FROM reports ORDER BY created_at DESC').fetchall()
    return [dict(r) for r in rows]

@app.patch('/admin/reports/{report_id}/status')
def update_status(report_id:str,status:str,x_admin_key:str=Header(default='')):
    if not ADMIN_API_KEY or x_admin_key!=ADMIN_API_KEY: raise HTTPException(403,'Admin access is not configured or key is invalid')
    if status not in {'pending','verified','resolved','rejected'}: raise HTTPException(400,'Invalid status')
    with db() as c:
        cur=c.execute('UPDATE reports SET status=? WHERE id=?',(status,report_id))
        if cur.rowcount==0: raise HTTPException(404,'Report not found')
    return {'id':report_id,'status':status}
