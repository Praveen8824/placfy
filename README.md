# Placfy

Monorepo containing Placfy UI (Vite React TS) and placfy-backend (Express + MongoDB).

## Structure
- `Placfy_ui/` — Frontend (Vite + React + TypeScript)
- `placfy-backend/` — Backend (Node.js + Express + MongoDB)

## Prerequisites
- Node.js v18+
- MongoDB connection string

## Backend setup
```bash
cd placfy-backend
npm install
# create .env with at least:
# MONGO_URI=your-mongodb-uri
# JWT_SECRET=your-strong-secret
# PORT=4000
npm run dev
```

## Frontend setup
```bash
cd Placfy_ui
npm install
# optional: create .env with
# VITE_API_BASE_URL=http://localhost:4000
# VITE_USE_BACKEND_AUTH=true
npm run dev
```

## Candidate Sourcing (Recruiter)
- Upload CSV/XLSX/PDF/DOCX; backend extracts candidates and returns facets
- Frontend shows filters: role/applied post, location, skill, min experience

## Scripts
- Backend: `npm run dev` (nodemon) or `npm start`
- Frontend: `npm run dev`

## Notes
- Do not commit .env files or secrets.
- The `uploads/` directory is created automatically by the backend.
