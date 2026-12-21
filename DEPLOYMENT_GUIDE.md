# CAMPUS360 AI — live Render deployment guide

## Current live services
- **Frontend:** https://campus360-ai-web.onrender.com
- **Backend API:** https://campus360-ai-api-pnbh.onrender.com
- **Health check:** https://campus360-ai-api-pnbh.onrender.com/health
- **Repository:** https://github.com/mohankumars2009/CAMPUS360-AI

## Render service configuration
### Frontend static site
- Root directory: `frontend`
- Build command: `npm install && npm run build`
- Publish directory: `dist`
- Environment variable: `VITE_API_BASE_URL=https://campus360-ai-api-pnbh.onrender.com`
- Auto-deploy: enabled from `main`

### Backend web service
- Root directory: `backend`
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Health check path: `/health`
- Environment variables:
  - `CAMPUS360_CORS_ORIGINS=https://campus360-ai-web.onrender.com`
  - `CAMPUS360_ADMIN_KEY` should be a strong secret before enabling admin review.
- Auto-deploy: enabled from `main`

## Post-deploy verification
1. Open the health URL and confirm JSON reports `status: ok`.
2. Open the frontend and check that the campus name says **Chennai Institute of Technology**.
3. Confirm the campus map shows one campus-level marker and the disclaimer that internal building positions are not verified.
4. Use **OPEN DIRECTIONS** and confirm it opens Google Maps for CIT Kundrathur.
5. Submit a clearly fictional lost-item report; confirm it appears under Reports.
6. Submit a corresponding fictional found-item report; confirm a candidate suggestion appears under Matches.
7. Confirm public report responses do not expose contact details.
8. Delete or resolve test data only through an authorized admin workflow; do not enter real student information.

## Local deployment alternative
The repository's current live hosting is Render. If recreating services, connect the GitHub repository and use the exact root directories, commands and environment variables above. Do not use the old Netlify settings or the obsolete `VITE_API_URL` variable.

## Prototype limitations
Render free services can sleep while idle. SQLite and uploaded files are stored on the service filesystem and are not durable across all restarts/redeployments. For a real campus pilot, migrate to managed PostgreSQL and persistent object storage, add authenticated staff/admin roles, abuse controls, audit logs, consent and data-retention policies, and complete a security review. The map currently provides campus-level orientation only; CIT must verify internal building coordinates before indoor navigation is offered.
