# Architecture and priorities

The application uses a React and TypeScript single-page frontend, an Express and TypeScript JSON API, TypeORM entities, and MySQL persistence. JWT bearer tokens protect document, sharing, and upload routes.

The document is stored as rich-text JSON in its `content` field after editor saves. Owners can create, rename, edit, and delete their documents. A `document_shares` record grants a registered user viewer or editor access; the API checks this permission when reading and updating each document. Passwords are hashed with bcrypt before persistence, and the hash field is excluded from normal user queries.

The implementation prioritizes a complete local flow: register/sign in, create or import a document, edit and reopen it, then share it with a second account. TXT, MD, and DOCX import is intentionally bounded to 5 MB. Live collaborative editing, password recovery, and production deployment are outside the current implementation.

Development schema synchronization is enabled for local setup. Production should use explicit TypeORM migrations instead of `synchronize`.
