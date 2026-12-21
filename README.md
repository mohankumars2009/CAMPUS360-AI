# CAMPUS360 AI — Chennai Institute of Technology

**CampusTwin + ReFind:** a campus facility explorer and AI-assisted lost-and-found prototype built for the Cosmo Hacks 2026 hackathon.

## Live demo
- Frontend: https://campus360-ai-web.onrender.com
- API: https://campus360-ai-api-pnbh.onrender.com
- API health: https://campus360-ai-api-pnbh.onrender.com/health

## Features
- CIT campus-level map and an expanded directory of officially listed labs, digital library and Centres of Excellence, linked to CIT's source pages.
- Report-form checks for supported image formats and the 8 MB upload limit before submission.
- Lost/found report submission with optional JPG, PNG or WEBP image.
- Searchable community reports.
- Candidate matching based on text overlap, category, location and optional perceptual image hash.
- Private contact field: contact details are not returned in public report responses.
- Protected admin API endpoints for report review.

## Stack
- React 18, Vite, Leaflet and React-Leaflet
- FastAPI, SQLite and Pillow
- Render static site + Render web service

## Local development
### Backend
```bash
cd backend
python -m venv .venv
# Activate the virtual environment, then:
pip install -r requirements.txt
uvicorn app.main:app --reload
```
### Frontend
```bash
cd frontend
npm install
# Set VITE_API_BASE_URL=http://127.0.0.1:8000 in frontend/.env.local
npm run dev
```

## Deployment configuration
The live Render frontend builds from `frontend/` with `npm install && npm run build` and publishes `dist`. It uses `VITE_API_BASE_URL=https://campus360-ai-api-pnbh.onrender.com`.

The backend builds from `backend/` with `pip install -r requirements.txt`, starts with `uvicorn app.main:app --host 0.0.0.0 --port $PORT`, and allows the frontend origin through `CAMPUS360_CORS_ORIGINS`.

See [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) and [TESTING_CHECKLIST.md](TESTING_CHECKLIST.md).

## Important prototype limitations
- The map pin identifies the campus area only. Internal building coordinates have not been verified and are intentionally not shown as precise map pins.
- Matching is a transparent heuristic, **not a trained semantic AI model**. Image similarity uses a perceptual hash and can produce false positives.
- Render free web services may sleep when idle. Local SQLite data and uploaded images on an ephemeral filesystem may be lost during restart or redeploy.
- The admin endpoints require `CAMPUS360_ADMIN_KEY`; this is not a complete role-based admin interface.
- Do not submit real student phone numbers, private documents, or sensitive personal data in this public demo. A production pilot needs persistent managed storage, access controls, moderation, retention rules and security review.

## College reference
Chennai Institute of Technology, Sarathy Nagar, Kundrathur, Chennai – 600069. Official website: https://www.citchennai.edu.in/
