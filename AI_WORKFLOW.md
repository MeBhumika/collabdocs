# AI workflow note

I used OpenAI Codex to inspect the assignment and trace the existing frontend, API, and MySQL authentication flow. It helped locate the bcrypt registration/login code and the file-import endpoint that had no dashboard entry point.

I reviewed the generated changes and kept password handling as bcrypt hashes rather than adding plaintext password storage. I also checked the local database schema and aggregate hash formats without reading account identities or password values. I added and ran a Node test for converting imported text into the editor's paragraph structure, and built both projects.

The main product decision was to keep the assignment's small scope: registered-user sharing with viewer/editor access, limited file import, and debounced document persistence. Real-time collaboration, password recovery, and deployment still need follow-up work.
