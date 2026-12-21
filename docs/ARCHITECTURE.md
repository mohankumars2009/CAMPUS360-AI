# Architecture

- **Frontend:** React + Vite, with Leaflet/OpenStreetMap campus exploration.
- **API:** FastAPI exposes facility and lost/found report workflows.
- **Demo storage:** SQLite; uploaded images are local files.
- **Matching:** text-token overlap, category/location signals and perceptual difference hash where both images exist.
- **Production direction:** PostgreSQL/PostGIS, object storage, authenticated accounts, role-based admin access, moderation, audit logging and rate limiting.

Candidate matches are suggestions, never proof of ownership. Campus building pins are illustrative until verified against official CIT GIS data.
