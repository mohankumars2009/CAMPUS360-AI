import { useEffect, useMemo, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'

const API = import.meta.env.VITE_API_BASE_URL || 'https://campus360-ai-api-pnbh.onrender.com'
const campus = { name: 'Chennai Institute of Technology', position: [12.97141, 80.04383] } // Campus-level OSM location; internal building pins not yet verified.
const places = [
  { name: 'Digital Library', type: 'Learning', note: 'Digitalized library listed on CIT profile', url: 'https://www.citchennai.edu.in/profile' },
  { name: 'Physics Laboratory', type: 'Academic', note: 'Official CIT laboratory listing', url: 'https://www.citchennai.edu.in/infrastructure/laboratories' },
  { name: 'Chemistry Laboratory', type: 'Academic', note: 'Official CIT laboratory listing', url: 'https://www.citchennai.edu.in/infrastructure/laboratories' },
  { name: 'Computer Laboratory', type: 'Academic', note: 'Official CIT laboratory listing', url: 'https://www.citchennai.edu.in/infrastructure/laboratories' },
  { name: 'Communication Laboratory', type: 'Academic', note: 'English fluency laboratory', url: 'https://www.citchennai.edu.in/infrastructure/laboratories' },
  { name: 'Electrical & Electronics Laboratory', type: 'Academic', note: 'Official CIT laboratory listing', url: 'https://www.citchennai.edu.in/infrastructure/laboratories' },
  { name: 'Manufacturing Technology Laboratory', type: 'Academic', note: 'Mechanical engineering facility', url: 'https://www.citchennai.edu.in/departments/ug-courses/mechanical-engineering/infrastructure' },
  { name: 'Fluid Mechanics & Machinery Laboratory', type: 'Academic', note: 'Mechanical engineering facility', url: 'https://www.citchennai.edu.in/departments/ug-courses/mechanical-engineering/infrastructure' },
  { name: 'CAD / CAM Laboratory', type: 'Academic', note: 'Mechanical engineering facility', url: 'https://www.citchennai.edu.in/departments/ug-courses/mechanical-engineering/infrastructure' },
  { name: 'Centres of Excellence', type: 'Innovation', note: 'Industry-linked research and training centres', url: 'https://www.citchennai.edu.in/center-of-excellence' },
]
const categories = ['Electronics', 'ID / Cards', 'Books', 'Accessories', 'Keys', 'Clothing', 'Other']
const emptyForm = { kind: 'lost', title: '', category: 'Electronics', description: '', location: '', contact: '' }
const dateLabel = value => value ? new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : ''

function App() {
  const [tab, setTab] = useState('Explore')
  const [reports, setReports] = useState([])
  const [matches, setMatches] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [image, setImage] = useState(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [query, setQuery] = useState('')
  const [kindFilter, setKindFilter] = useState('all')
  const [apiState, setApiState] = useState('checking')

  async function loadData() {
    try {
      const [r, m, h] = await Promise.all([fetch(API + '/reports'), fetch(API + '/matches'), fetch(API + '/health')])
      if (!r.ok || !m.ok || !h.ok) throw new Error('API request failed')
      setReports(await r.json()); setMatches(await m.json()); setApiState('online')
    } catch { setApiState('offline') }
  }
  useEffect(() => { loadData(); const t = setInterval(loadData, 30000); return () => clearInterval(t) }, [])

  const filtered = useMemo(() => reports.filter(r => (kindFilter === 'all' || r.kind === kindFilter) && (r.title + ' ' + r.description + ' ' + r.location).toLowerCase().includes(query.toLowerCase())), [reports, kindFilter, query])
  const update = (key, value) => setForm(old => ({ ...old, [key]: value }))

  async function submitReport(e) {
    e.preventDefault()
    if (image && image.size > 8 * 1024 * 1024) { setNotice('Photo must be 8 MB or smaller.'); return }
    if (image && !['image/jpeg','image/png','image/webp'].includes(image.type)) { setNotice('Please choose a JPG, PNG or WEBP image.'); return }
    setBusy(true); setNotice('')
    const data = new FormData()
    Object.entries(form).forEach(([k,v]) => data.append(k, v))
    if (image) data.append('image', image)
    try {
      const res = await fetch(API + '/reports', { method: 'POST', body: data })
      const payload = await res.json()
      if (!res.ok) throw new Error(payload.detail || 'Could not submit report')
      setNotice('Report submitted successfully. Potential matches will appear in the dashboard.')
      setForm(emptyForm); setImage(null); await loadData(); setTab('Reports')
    } catch (err) { setNotice(err.message + '. Please check your connection and try again.') }
    finally { setBusy(false) }
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#"><span className="brand-mark">C</span><span>CAMPUS<span className="brand-light">360</span><small>AI · CHENNAI INSTITUTE OF TECHNOLOGY</small></span></a>
      <div className="side-label">WORKSPACE</div>
      {['Explore','Reports','Matches','Submit report'].map((item,i) => <button key={item} className={'nav-item '+(tab===item?'active':'')} onClick={()=>setTab(item)}><span>{['⌖','▤','✧','＋'][i]}</span>{item}</button>)}
      <div className="side-bottom"><div className="campus-chip"><span className="pulse"></span><div><b>Campus network</b><small>Chennai Institute of Technology</small></div></div><small className="version">HACKATHON EDITION · 2026</small></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="breadcrumb">CIT Chennai <span>/</span> {tab}</div><div className="top-right"><span className={'api-status '+apiState}><i></i> API {apiState}</span><div className="avatar">C</div></div></header>
      <div className="content">
        <section className="welcome"><div><div className="eyebrow">YOUR CAMPUS, CONNECTED</div><h1>{tab === 'Explore' ? 'Explore your campus.' : tab === 'Reports' ? 'Lost & found reports.' : tab === 'Matches' ? 'Potential matches.' : 'Report an item.'}</h1><p>One place to discover Chennai Institute of Technology facilities and help lost belongings find their way home.</p></div><div className="date-pill">CIT CAMPUS · KUNDRATHUR</div></section>
        <section className="campus-banner"><div className="banner-copy"><span className="banner-kicker">CHENNAI INSTITUTE OF TECHNOLOGY</span><h2>Campus life, made easier.</h2><p>Find campus facilities, share lost-and-found updates, and help your campus community reconnect with misplaced belongings.</p><div className="banner-actions"><a href="https://www.citchennai.edu.in/" target="_blank" rel="noreferrer">Official CIT website ↗</a><span>Sarathy Nagar, Kundrathur · Chennai 600069</span></div></div><div className="banner-seal">CIT<span>CHENNAI</span></div></section>
        <section className="stats">
          <div className="stat-card"><span className="stat-icon blue">⌖</span><div><small>FACILITY TYPES</small><strong>{places.length}</strong><em>Listed campus resources</em></div></div>
          <div className="stat-card"><span className="stat-icon orange">▤</span><div><small>LOST / FOUND POSTS</small><strong>{reports.length}</strong><em>{reports.filter(r=>r.kind==='lost').length} lost · {reports.filter(r=>r.kind==='found').length} found</em></div></div>
          <div className="stat-card"><span className="stat-icon green">✧</span><div><small>SUGGESTED PAIRS</small><strong>{matches.length}</strong><em>Require human verification</em></div></div>
        </section>
        {tab === 'Explore' && <div className="explore-grid">
          <section className="panel map-panel"><div className="panel-head"><div><h2>CIT campus location</h2><p>Chennai Institute of Technology · Kundrathur, Chennai</p></div><a className="map-tag" href="https://www.google.com/maps/search/?api=1&query=Chennai+Institute+of+Technology+Sarathy+Nagar+Kundrathur+Chennai" target="_blank" rel="noreferrer">OPEN DIRECTIONS ↗</a></div><div className="map-wrap"><MapContainer center={campus.position} zoom={16} scrollWheelZoom={false} className="map"><TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" /><Marker position={campus.position} icon={L.divIcon({className:'pin-wrap',html:'<div class="map-pin"></div>',iconSize:[22,22],iconAnchor:[11,11]})}><Popup><b>{campus.name}</b><br/>Sarathy Nagar, Kundrathur, Chennai – 600069<br/><a href="https://www.citchennai.edu.in/contact-us" target="_blank" rel="noreferrer">Official CIT contact page</a></Popup></Marker></MapContainer><div className="map-disclaimer">Campus-level location only · internal building locations not verified</div></div></section>
          <section className="panel directory"><div className="panel-head"><div><h2>Campus directory</h2><p>Quick access to facilities</p></div><span className="count">{places.length} PLACES</span></div><div className="place-list">{places.map((p,i)=><a className="place" key={p.name} href={p.url} target="_blank" rel="noreferrer"><span className="place-icon">{['▤','⚗','⚗','▦','◉','ϟ','⚙','◌','⌘','✧'][i]}</span><div><b>{p.name}</b><small>{p.type} · {p.note}</small></div><span className="arrow">↗</span></a>)}</div><button className="text-button" onClick={()=>setTab('Submit report')}>Report a lost or found item <span>→</span></button></section>
        </div>}
        {tab === 'Submit report' && <section className="panel form-panel"><div className="panel-head"><div><h2>Create a report</h2><p>Share enough detail to help the right person identify the item.</p><p className="privacy-hint">Please do not include passwords, student ID numbers or sensitive personal details. Contact information is not shown in public reports.</p></div><span className="count">NEW REPORT</span></div><form onSubmit={submitReport} className="report-form"><div className="kind-switch"><button type="button" className={form.kind==='lost'?'selected':''} onClick={()=>update('kind','lost')}>I lost something</button><button type="button" className={form.kind==='found'?'selected':''} onClick={()=>update('kind','found')}>I found something</button></div><label>Item name<input required value={form.title} onChange={e=>update('title',e.target.value)} placeholder="e.g. Black wireless earbuds"/></label><div className="form-row"><label>Category<select value={form.category} onChange={e=>update('category',e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></label><label>Where was it {form.kind==='lost'?'lost':'found'}?<input required value={form.location} onChange={e=>update('location',e.target.value)} placeholder="e.g. Library, Block A"/></label></div><label>Description<textarea required rows="4" value={form.description} onChange={e=>update('description',e.target.value)} placeholder="Color, brand, identifying marks, approximate time..."/></label><div className="form-row"><label>Contact (optional)<input value={form.contact} onChange={e=>update('contact',e.target.value)} placeholder="Email or phone for staff follow-up"/></label><label>Photo (optional)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.target.files?.[0]||null;setImage(f);setNotice(f && f.size>8*1024*1024?'Photo must be 8 MB or smaller.':'')}}/><small>JPG, PNG or WEBP · Max 8 MB</small></label></div><button className="primary-button" disabled={busy}>{busy?'Submitting…':'Submit report →'}</button>{notice && <div className="notice">{notice}</div>}</form></section>}
        {tab === 'Reports' && <section className="panel table-panel"><div className="panel-head"><div><h2>Community reports</h2><p>Recent lost and found submissions</p></div><button className="primary-button small" onClick={()=>setTab('Submit report')}>＋ New report</button></div><div className="filters"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search item, details or location…"/><select value={kindFilter} onChange={e=>setKindFilter(e.target.value)}><option value="all">All reports</option><option value="lost">Lost items</option><option value="found">Found items</option></select></div><div className="report-list">{filtered.length===0?<div className="empty">No reports yet. Be the first to submit one.</div>:filtered.map(r=><article className="report-row" key={r.id}><div className={'report-symbol '+r.kind}>{r.kind==='lost'?'?':'✓'}</div>{r.image_url && <img className="report-thumb" src={API + r.image_url} alt="" loading="lazy" />}<div className="report-info"><b>{r.title}</b><small>{r.category} · {r.location}</small><p>{r.description}</p><small className="report-date">Posted {dateLabel(r.created_at)} · {r.status || 'pending'} review</small></div><span className={'kind-badge '+r.kind}>{r.kind}</span></article>)}</div></section>}
        {tab === 'Matches' && <section className="panel table-panel"><div className="panel-head"><div><h2>AI-assisted suggestions</h2><p>Similarity suggestions from description, category, location and optional image hash.</p></div><span className="count">SUGGESTIONS · NOT CONFIRMATIONS</span></div>{matches.length===0?<div className="empty">No potential matches yet. New lost and found reports will be compared automatically.</div>:matches.map(m=><article className="match-card" key={m.id}><div className="match-score">{Math.round(m.score*100)}<small>%</small></div><div className="match-details"><div className="match-pair"><div><small>LOST</small><b>{m.lost.title}</b><span>{m.lost.location}</span></div><span className="match-arrow">↔</span><div><small>FOUND</small><b>{m.found.title}</b><span>{m.found.location}</span></div></div><p>{m.reason}</p><small className="human-note">Automated similarity estimate only. It can be wrong; staff must verify ownership before any handover.</small></div></article>)}</section>}
        <footer>Built for Chennai Institute of Technology · CAMPUS360 AI <span>Privacy-first · Human-verified recovery</span></footer>
      </div>
    </main>
  </div>
}
export default App
