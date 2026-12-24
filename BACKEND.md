# Firebase vs Supabase — how the backend works here

This portfolio is hosted on GitHub Pages (static files only, no server).
Firebase and Supabase are **backend-as-a-service** platforms: the website's
JavaScript talks directly to their cloud database, so no Python/Node server
is needed.

| | Supabase (recommended here) | Firebase |
|---|---|---|
| Company | Open-source, Postgres-based | Google |
| Database | PostgreSQL (SQL tables, like Excel with rules) | Firestore (NoSQL documents) |
| Best for | Leads, orders, reports, anything table-like | Mobile apps, realtime chat, Google login |
| Security | Row Level Security (SQL policies) | Firestore Security Rules |
| Already used by Rakib | Yes — Eco POS | No |
| Free tier | Yes | Yes (Spark plan) |

**Decision for this portfolio: Supabase.** One backend for both the Eco POS
and the portfolio, SQL you can read, and leads land in a normal table.

## What Supabase does on this site

1. **Contact form leads** — submissions are saved to the `portfolio_leads`
   table instead of only opening the visitor's email app.
2. **Visitor counter** — each visit inserts a row in `portfolio_page_views`;
   the footer shows the total via a safe count function.
3. If Supabase is not configured (or unreachable), the site automatically
   falls back to the old behaviour (mailto form, no counter). Nothing breaks.

## Setup (5 minutes)

1. Create a project at <https://supabase.com> (free).
2. Dashboard → **SQL Editor** → paste all of `supabase/schema.sql` → **Run**.
3. Dashboard → **Project Settings → API** → copy **Project URL** and the
   **anon / public** key.
4. Paste them into `config.js`:
   ```js
   window.RAKIB_CONFIG = {
     supabaseUrl: "https://YOUR-PROJECT.supabase.co",
     supabaseAnonKey: "YOUR-ANON-PUBLIC-KEY"
   };
   ```
5. Commit/push. Submit the contact form once and check
   Dashboard → **Table Editor → portfolio_leads**.

## Security rules to remember

- The **anon/public key is safe to publish** only because Row Level Security
  in `schema.sql` lets anonymous visitors *insert only* — they cannot read
  your leads.
- **Never** put the `service_role` key in website code, GitHub, or chat.
  It bypasses all security.
- To read leads yourself: Dashboard → Table Editor, or log in as an
  authenticated user (Authentication → Users) and query the table.

## If you chose Firebase instead

1. Create a project at <https://console.firebase.google.com>, add a Web app.
2. Enable **Firestore Database** and set rules so anyone can *create* a lead
   but only you can read:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /leads/{doc} {
         allow create: if true;
         allow read, update, delete: if request.auth != null;
       }
     }
   }
   ```
3. Load the Firebase JS SDK and `addDoc(collection(db, "leads"), {...})`
   from the contact form — same idea as the Supabase code in `script.js`,
   different SDK. Ask Muse to switch it if you ever want Firebase.
