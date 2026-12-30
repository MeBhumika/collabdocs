# CollabDocs

**CollabDocs** is a lightweight collaborative document editor inspired by Google Docs. It allows users to create, edit, save, import, and share documents through a simple web interface.

Built using React, TypeScript, Node.js, Express, TypeORM, and MySQL-compatible TiDB.

## Live Demo

- **Frontend:** https://doccolla.netlify.app
- **Backend API:** https://collabdocs-1w8q.onrender.com
- **API Health Check:** https://collabdocs-1w8q.onrender.com/api/health

## Features

- User registration and login with email and password.
- Secure password hashing using bcrypt.
- Create, rename, edit, save, and reopen documents.
- Rich text editing with bold, italic, underline, headings, and lists.
- Import `.txt`, `.md`, and `.docx` files (up to 5 MB).
- Share documents with registered users.
- Viewer and editor permissions.
- Separate sections for owned and shared documents.
- JWT-based authentication and protected API routes.
- Persistent document and user data storage.
- Automatic saving with a short debounce and manual Save option.

## Technology Stack

**Frontend**
- React.js
- TypeScript
- React Router
- TipTap Editor
- Axios
- CSS

**Backend**
- Node.js
- Express.js
- TypeScript
- TypeORM
- JWT Authentication
- Multer
- Mammoth

**Database**
- TiDB (MySQL compatible)

**Deployment**
- Netlify – Frontend
- Render – Backend API
- TiDB Cloud – Database

## Run Locally

### Prerequisites
- Node.js and npm
- MySQL-compatible database

### 1. Clone the repository

```bash
git clone https://github.com/MeBhumika/collabdocs.git
cd collabdocs
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` and configure:

```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_NAME=collabdocs
JWT_SECRET=your_private_secret
FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

Backend runs at `http://localhost:5000`.

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser and register an account.

## Document Sharing Walkthrough

1. Register two separate user accounts with different email addresses.
2. Sign in using the first account.
3. Create a document and select **Share**.
4. Enter the second user's registered email address.
5. Choose Viewer or Editor permission.
6. Sign in using the second account.
7. Open the document under **Shared With Me**.

Viewers can read documents, while editors can modify document titles and content.

## Testing and Build

Backend:

```bash
npm test
npm run build
```

Frontend:

```bash
npm run build
```

## Architecture and Development Notes

- [Architecture Documentation](ARCHITECTURE.md)
- [AI Workflow Documentation](AI_WORKFLOW.md)

## Scope and Limitations

- File import supports TXT, MD, and DOCX files up to 5 MB.
- Sharing is available only to registered users.
- Documents support Viewer and Editor permissions.
- Saving uses automatic debounce and manual save functionality.
- The application supports persistent document storage but does not currently provide simultaneous real-time collaborative editing.

## Author

**Bhumika Gupta**

Full Stack Developer

[GitHub](https://github.com/MeBhumika)