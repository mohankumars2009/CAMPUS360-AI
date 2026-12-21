# CAMPUS360 AI — verification checklist

Use fictional test records only. Never use real student contact details in the public demo.

## Build and deployment checks
- [x] Frontend production build completed successfully on Render (Vite transformed modules and emitted production assets).
- [x] Frontend deploy for the CIT directions-link update reached `live`.
- [x] Backend deploy for the CIT branding/map update reached `live`.
- [x] Backend Render health checks returned HTTP 200 in service logs.
- [ ] Open the live website in a normal browser and confirm the latest UI visually.
- [ ] Confirm browser network requests to `/reports`, `/matches` and `/health` succeed from the frontend origin.

## Functional browser checks
- [ ] Campus name and address identify Chennai Institute of Technology, Kundrathur.
- [ ] Campus map displays one campus-level marker only.
- [ ] Map disclaimer is visible; no unverified building pins are shown.
- [ ] OPEN DIRECTIONS opens Google Maps for CIT.
- [ ] Submit a fictional lost-item report without an image.
- [ ] Submit a fictional found-item report with matching details.
- [ ] Confirm both reports appear and a candidate match is suggested.
- [ ] Confirm search and lost/found filters work.
- [ ] Confirm a public report response does not include the private contact field.
- [ ] Confirm unsupported, corrupt and oversized image uploads are rejected.
- [ ] Confirm the expanded facility directory links open the relevant official CIT pages.
- [ ] Confirm the report form blocks unsupported photo formats and files larger than 8 MB before upload.

## Known test limitations
The ChatGPT execution environment could inspect Render deployment records and logs, but could not load the live Render pages through its web/browser path or make outbound HTTP requests from the container. Therefore the browser-only checks above are **not yet independently verified here**. The frontend build and backend health-check evidence are verified; do not present the entire checklist as passed.

## Before a real campus pilot
- Replace ephemeral SQLite and uploads with managed persistent storage.
- Add authenticated staff roles and a complete moderation workflow.
- Add rate limiting, abuse reporting, audit logging, consent and retention controls.
- Obtain CIT confirmation for internal facility locations before adding building-level navigation.
- Treat matching scores as review suggestions, never proof of ownership.
