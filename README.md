# Silver Wedding Invitation

React + Vite digital wedding invitation and private management dashboard for Sherry & Rexie.

## Requirements
- Node.js 20.19+ or 22.12+
- npm
- Supabase project (optional while using local demo mode)

## 1. Install and run
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (usually http://localhost:5173).

Without Supabase environment variables, the project runs in demo mode and saves settings and RSVP submissions in this browser's localStorage. Demo data is not shared between devices and is not a production database.

## 2. Configure Supabase
1. Create a project at https://supabase.com/.
2. Open Project Settings > API.
3. Copy the Project URL and the publishable key (or legacy anon key).
4. Copy `backend/.env.example` to `backend/.env`.
5. Fill in:
```env
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```
6. In Supabase, open SQL Editor and run, in order, `backend/supabase/migrations/001_initial_schema.sql` and then `backend/supabase/migrations/002_seed_and_photo_storage.sql` (creates the settings row and a public `invitation-photos` bucket).
7. In Authentication > Users, create an admin user for yourself. Use that email and password at `/login`.
8. Restart Vite after changing `backend/.env`.

Never put the Supabase service_role key in `.env` for this frontend project. Vite variables beginning with `VITE_` are visible in the browser. The publishable/anon key is designed for browser use; Row Level Security (RLS) protects the tables.

## 3. Database access and security
- Public visitors can read invitation settings and insert RSVP records.
- Only authenticated users can read guest records or edit invitation settings.
- Do not disable RLS.
- Do not expose service_role credentials.
- For a production site, use a dedicated admin account, strong password, and consider adding stricter admin-role authorization (the starter policies treat every authenticated account as an admin).

## 4. Project organization
- `src/features/dashboard`: dashboard, guest list and login.
- `src/features/rsvp`: guest-facing RSVP form and admin RSVP settings.
- `src/features/invitation`: public invitation and invitation editor.
- `src/shared`: contexts, hooks and reusable components.
- `backend/config`: Supabase client configuration.
- `backend/services`: database access layer.
- `backend/supabase/migrations`: SQL schema and RLS policies.

## 5. Useful commands
```bash
npm run dev       # local development
npm run lint      # ESLint
npm run build     # production build
npm run preview   # preview production build
```

## 6. Add photos to the moving gallery
Open Dashboard > Digital invitation > Photos (moving images). Paste one publicly accessible image URL per line. In Supabase > Storage > `invitation-photos`, upload photos and copy each file's public URL. For a more reliable production setup, create a Supabase Storage bucket for photos, upload your images, and paste their public URLs. The invitation's gallery marquee automatically scrolls and pauses while hovered.

## 7. Publish
Build with `npm run build`, then deploy the generated `dist/` folder to a static host such as Vercel or Netlify. Add the same two environment variables in the host's project settings (Vite reads local values from `backend/.env`). Configure SPA fallback/rewrites so routes such as `/invitation`, `/rsvp`, and `/dashboard` serve `index.html`.

## Notes
This archive intentionally does not include `backend/.env`, `node_modules`, or build output. Add your credentials later using the steps above.

## Supabase connection notes
The browser app talks to Supabase through its API (Project URL + anon/publishable key). The Postgres connection string (session pooler) and the database password are for server-side tools only and must never be added to this project or committed to GitHub.
