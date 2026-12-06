# Firdaws — Next.js Full-Stack Deployment (Vercel + MongoDB Atlas)

Firdaws now runs as **one Next.js app** (App Router). The React frontend and the
API live in the same project and on the same domain — no separate backend server,
no CORS, no second deployment.

```
Vercel project (one domain)
├── /              → React 19 UI (src/views, src/components)
├── /api/*         → src/app/api/[[...route]]/route.js
├── /sitemap.xml   → src/app/sitemap.xml/route.js
└── MongoDB Atlas  → backend/storage/mongoStorage.mjs (mongoose)
```

The API router in `backend/app.mjs` is runtime-agnostic. Next.js route handlers
pass a standard Web `Request` into it, and a storage adapter handles persistence.

---

## 1. Local development

```bash
npm install
cp .env.example .env.local   # fill MONGO_URI etc.
npm run dev                  # http://localhost:3000
```

The API is available at `http://localhost:3000/api/*`. If `MONGO_URI` is missing,
the app falls back to in-memory storage (data resets on restart).

Production build check:

```bash
npm run build
npm start
```

---

## 2. MongoDB Atlas (free M0)

1. Create a free **M0** cluster at <https://cloud.mongodb.com>.
2. Create a database user (username + password).
3. **Network Access** → add IP `0.0.0.0/0` (Vercel functions use dynamic IPs).
4. Copy the connection string:
   `mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/<dbname>?retryWrites=true&w=majority`

Reuse an existing cluster if your data is already there.

---

## 3. Deploy to Vercel (free Hobby)

1. Push this repository to GitHub.
2. **Vercel → Add New → Project → Import** the repo.
3. Leave **Root Directory** as `/` and **Framework Preset** as **Next.js**
   (`vercel.json` is already configured).
4. Add environment variables (Production + Preview):

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGO_URI` | yes | MongoDB Atlas connection string |
| `ADMIN_EMAIL` | yes | Server-side admin check |
| `NEXT_PUBLIC_ADMIN_EMAIL` | yes | Client-side admin UI |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | optional | Enables Clerk sign-in |
| `IMAGEKIT_PRIVATE_KEY` | optional | Server-side ImageKit upload auth |
| `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT` | optional | ImageKit endpoint |
| `NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY` | optional | ImageKit public key |
| `NEXT_PUBLIC_API_URL` | no | Leave empty for same-origin `/api` |

5. **Deploy**, then visit `/api/health`. It should report:

```json
{ "status": "ok", "service": "Firdaws Serverless API", "storage": "mongo" }
```

If it says `"storage": "memory"`, `MONGO_URI` is missing or the connection failed
(check Vercel logs and the Atlas IP allowlist).

---

## 4. Runtime notes

- **Node runtime is required.** The API route sets `export const runtime = 'nodejs'`
  because the MongoDB driver cannot run on the Edge runtime.
- **Cold starts:** the first request after idle reconnects to Atlas. The storage
  promise is cached per function instance, so later requests reuse it.
- **Request body limit:** Vercel functions accept up to ~4.5 MB. Base64 image
  uploads through `/api/ulama/upload` must stay under that; for larger media,
  upload directly to ImageKit from the browser using the auth endpoint.
- **Hobby plan** is for personal / non-commercial projects. If Firdaws becomes
  commercial, upgrade or move the API to a Node host.
- Earlier Cloudflare Pages Functions / D1 and the standalone Express server are
  no longer part of the deployed app. `backend/app.mjs` remains the shared API.

---

## 5. Route map

| URL | Source |
| --- | --- |
| `/` | `src/app/page.jsx` → `src/views/Home.jsx` |
| `/quran`, `/surah/[surahId]`, `/surah/[surahId]/[ayahId]` | Quran views |
| `/listen`, `/listen/[reciterId]`, `/listen/[reciterId]/[surahId]` | Audio views |
| `/ulama`, `/ulama/[scholarId]`, `/ulama/[scholarId]/[type]`, `/ulama/[scholarId]/[type]/[itemId]` | Scholars |
| `/sunnah`, `/sunnah/[bookId]`, `/sunnah/[bookId]/[sectionId]`, `/sunnah/[bookId]/[sectionId]/[hadithNumber]` | Hadith |
| `/blog`, `/blog/[id]`, `/forum`, `/live`, `/books`, `/books/[id]`, `/athkar`, `/athkar/[categoryId]` | Content |
| `/admin`, `/admin/ulama` | Admin (guarded by `AdminRoute`) |
| `/about`, `/contact`, `/privacy`, `/terms`, `/settings`, `/search` | Static / utility |
| `/api/*`, `/sitemap.xml` | Route handlers |

---

## 6. SEO

Every view renders the existing `<SEO>` component. React 19 hoists its
`<title>`, `<meta>`, canonical and JSON-LD tags into the document head during
server rendering. Static routes are prerendered; dynamic routes
(`/surah/*`, `/blog/*`, `/sunnah/*`, …) are server-rendered on demand.

For richer per-page Open Graph data later, add `generateMetadata()` to the
relevant `src/app/.../page.jsx` files.
