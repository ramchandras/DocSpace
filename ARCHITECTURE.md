
# DocSpace – System Architecture

## Overview

DocSpace follows a client-server architecture.

The React frontend communicates with a Node.js and Express backend through REST APIs. The backend uses Prisma ORM to interact with a PostgreSQL database.

## Architecture Components

### 1. Frontend
- React provides the user interface.
- React Router handles navigation.
- TipTap provides rich-text editing.
- Axios communicates with backend APIs.
- Tailwind CSS provides responsive styling.

### 2. Backend
- Express handles HTTP requests.
- Controllers implement business logic.
- Middleware handles authentication and file uploads.
- Prisma manages database operations.
- Multer processes uploaded files.

### 3. Database

PostgreSQL stores:

- Users
- Documents
- Document content
- Document sharing permissions
- File metadata

## Main Data Flow

1. User opens the DocSpace dashboard.
2. Frontend requests documents from the backend.
3. Backend identifies the demo user.
4. Prisma retrieves owned and shared documents.
5. Frontend displays the documents.
6. User creates or edits a document.
7. Backend validates permissions and saves changes.
8. Database persists the updated content.

## Sharing Flow

1. Document owner enters another user's email.
2. Backend verifies the recipient.
3. Owner selects Viewer or Editor permission.
4. Sharing information is stored in the database.
5. Backend checks permissions when documents are accessed or edited.

## Security and Access Control

- Document ownership is checked on the backend.
- Only owners can share or delete documents.
- Editors can update shared documents.
- Viewers cannot update document content.
- Demo authentication currently uses an x-user-id header.

## Deployment Architecture

- Frontend: Vercel
- Backend: Render
- Database: Supabase PostgreSQL

The frontend communicates with the deployed backend using HTTPS.
