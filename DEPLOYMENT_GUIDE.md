# CAMPUS360 AI — deployment guide

This project is configured for a Netlify frontend and Render FastAPI backend.

## Publish the API on Render
1. In Render, choose **New → Blueprint** and connect this GitHub repository.
2. Render reads `render.yaml`.
3. Set `CAMPUS360_CORS_ORIGINS` to the exact Netlify site origin after the frontend is created.
4. Deploy and verify `/health` returns an OK response.
5. Copy the Render service URL.

## Publish the frontend on Netlify
1. Choose **Add new site → Import an existing project** and connect this repository.
2. Set the build base directory to `frontend`, build command to `npm run build`, and publish directory to `frontend/dist` if not already configured.
3. Set `VITE_API_URL` to the Render service URL.
4. Deploy and test facility search, report submission and match refresh.

## Safety and prototype limits
Do not enter real student contact details or sensitive item data. The current demo admin UI is not a complete authenticated admin workflow. Render free filesystems are ephemeral; SQLite and uploaded images can be lost after restart/redeploy. Use managed PostgreSQL and object storage for a reliable pilot. Building-level campus markers must be verified by CIT before being used for navigation.
