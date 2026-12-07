
# DocSpace – Collaborative Document Editor

DocSpace is a lightweight collaborative document management application inspired by Google Docs. It allows users to create, edit, upload, and share documents with different access permissions.

## Live Demo

- Frontend: https://doc-space-sage.vercel.app
- Backend: https://docspace-api-7m2e.onrender.com
- GitHub: https://github.com/ramchandras/DocSpace

## Features

- Create and manage documents
- Rich-text editing with TipTap
- Automatic document saving
- Upload files
- Share documents with other users
- Viewer and Editor permissions
- Search documents
- PostgreSQL database persistence

## Technology Stack

### Frontend
- React
- Vite
- Tailwind CSS
- React Router
- TipTap
- Axios
- Lucide React

### Backend
- Node.js
- Express.js
- Prisma ORM
- PostgreSQL
- Multer
- Zod

## Project Structure

```text
DocSpace/
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       └── App.jsx
├── backend/
│   ├── prisma/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   └── routes/
│   └── server.js
├── README.md
├── ARCHITECTURE.md
├── AI_WORKFLOW.md
└── SUBMISSION.md
```

## Local Setup

### Backend

```bash
cd backend
npm install
```

Create a `.env` file with:

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
FRONTEND_URL=http://localhost:5173
```

Run database migrations:

```bash
npx prisma migrate deploy
```

Start backend:

```bash
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Access Permissions

- Owner: Can edit, delete, and share documents.
- Editor: Can view and edit shared documents.
- Viewer: Can only view shared documents.

## Deployment

- Frontend deployed using Vercel.
- Backend deployed using Render.
- PostgreSQL hosted using Supabase.

## Authentication Note

The current implementation uses demo authentication through a user ID request header. It is intended for assessment demonstration and should be replaced with secure authentication before production use.
