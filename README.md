# CollabDocs

A small collaborative document editor built with React, Express, TypeScript, TypeORM, and MySQL.

## Features

- Register and sign in with email and password. The API stores a bcrypt password hash; it never stores the readable password.
- Create, rename, edit, save, and reopen documents with bold, italic, underline, headings, and lists.
- Import `.txt`, `.md`, or `.docx` files (up to 5 MB) as editable documents.
- Share owned documents with registered users as viewers or editors.
- Keep documents and sharing records in MySQL.

## Run locally

Requirements: Node.js, npm, and a running MySQL server.

1. Create a MySQL database (default name: `collabdocs`).
2. In `backend`, copy `.env.example` to `.env` and fill in the MySQL credentials and a private `JWT_SECRET`.
3. Install and start the API:

   ```sh
   cd backend
   npm install
   npm run dev
   ```

   In development, TypeORM synchronizes the entity schema. For production, use a reviewed migration before starting with `NODE_ENV=production`.

4. In another terminal, install and start the frontend:

   ```sh
   cd frontend
   npm install
   npm run dev
   ```

   The frontend defaults to `http://localhost:5000/api`. To use another API origin, set `VITE_API_URL` in `frontend/.env` to the origin only (for example, `https://api.example.com`). Set the backend `FRONTEND_URL` to the frontend origin for CORS.

5. Open the Vite URL (normally `http://localhost:5173`) and register an account. Registration signs the user in automatically. A user must know the password they registered with; password hashes cannot be converted back to passwords.

## Check the code

From `backend`, run `npm test` for the automated import-format test and `npm run build` to compile the API. From `frontend`, run `npm run build` to type-check and build the client.

## Sharing walkthrough

Register a second account using another email. From the first account, choose **Share** on a document and enter the second account's email. Sign in as that user to find the document under **Shared With Me**. Viewer access is read-only; editor access can change the title and content.

## Scope and limitations

- File import supports TXT, MD, and DOCX and is limited to 5 MB.
- Sharing is limited to registered users and viewer/editor permissions.
- Editing saves after a short debounce or with the **Save** button. This is persistence, not simultaneous real-time collaboration.
- Password recovery, production migration files, deployment, and a walkthrough recording are not included yet.

See [ARCHITECTURE.md](ARCHITECTURE.md) and [AI_WORKFLOW.md](AI_WORKFLOW.md) for implementation notes.
