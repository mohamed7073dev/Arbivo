# Setup guide

This guide connects Arbivo to **Supabase** (database + login) and **Vercel** (hosting).
Everything here uses free tiers. Nothing in Phase 1 needs a credit card.

> **Never paste keys into chat, GitHub issues or source files.** Keys go only into
> `.env.local` on your computer, or into the Vercel and Supabase dashboards.

---

## 1. Create the development database (Supabase)

1. Go to <https://supabase.com/dashboard> and sign in with GitHub.
2. If a project named **arbivo-dev** doesn't exist yet: click **New project**.
   - Name: `arbivo-dev`
   - Database password: click **Generate a password** and save it in your password manager
     (Arbivo doesn't need it, but you may later).
   - Region: the one closest to you / your customers (e.g. _East US_).
   - Plan: **Free**.
3. Wait ~2 minutes for the project to start.

### 1a. Run the database migrations

The migrations create every table, security rule and the plan/category data.

**Option A: SQL Editor (no tools needed)**

1. In the project, open **SQL Editor** (left sidebar) → **New query**.
2. Open each file in `supabase/migrations/` **in filename order**, copy its whole
   contents into the editor, and click **Run**. Do this four times:
   1. `20261204000100_initial_schema.sql`
   2. `20261204000200_security_and_entitlements.sql`
   3. `20261204000300_reference_data.sql`
   4. `20261204000400_usage_events.sql`
3. Each should finish with "Success. No rows returned".
4. Check: **Table Editor → plans** should show Preview, Starter, Pro and Elite.

**Option B: Supabase CLI** (for developers)

```bash
npx supabase login
```

```bash
npx supabase link --project-ref <your-project-ref>
```

```bash
npx supabase db push
```

### 1b. Configure authentication URLs

In Supabase → **Authentication → URL Configuration**:

| Setting                  | Value                                                                   |
| ------------------------ | ----------------------------------------------------------------------- |
| Site URL                 | `http://localhost:3000` for now; change to your Vercel URL after step 3 |
| Redirect URLs (add each) | `http://localhost:3000/**`                                              |
|                          | `https://<your-vercel-project>.vercel.app/**`                           |
|                          | `https://*-<your-vercel-team>.vercel.app/**` (preview deployments)      |

### 1c. Email settings

In **Authentication → Sign In / Providers → Email**:

- **Enable Email provider**: on
- **Confirm email**: on (users must verify their address)
- **Secure password change**: on

**Recommended: use links that work on any device.** In **Authentication → Emails**,
edit two templates and replace the link (`{{ .ConfirmationURL }}`) with these:

- _Confirm signup_:
  `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/dashboard`
- _Reset password_:
  `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/reset-password`

The default templates also work, but only when the email is opened in the same browser
that signed up.

**Email sending limits:** Supabase's built-in email service is only for testing (a few
emails per hour). Before launch, connect a real email provider under
**Authentication → Emails → SMTP Settings** (some providers have a free tier).

### 1d. Copy the API keys

In **Project Settings → API Keys** (or the **Connect** button):

- **Project URL**: looks like `https://abcdefgh.supabase.co`
- **Publishable key**: starts with `sb_publishable_…` (safe for browsers)

Do **not** copy the _secret_ / _service_role_ key. Phase 1 doesn't use it.

---

## 2. Run Arbivo on your computer (optional)

Requires Node.js 20.9+ (<https://nodejs.org>, LTS version).

```bash
git clone https://github.com/mohamed7073dev/Arbivo.git
```

```bash
cd Arbivo && npm install
```

```bash
cp .env.example .env.local
```

Open `.env.local` in a text editor and fill in `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from step 1d. Then:

```bash
npm run dev
```

Visit <http://localhost:3000>, create an account, and confirm the email.

---

## 3. Deploy to Vercel

1. Go to <https://vercel.com/new> and sign in with GitHub.
2. Under **Import Git Repository**, choose **Arbivo**. If it isn't listed, click
   **Adjust GitHub App Permissions** and grant access to the `Arbivo` repository.
3. Project name: `arbivo`. Framework preset: **Next.js** (auto-detected). Leave the
   build settings as they are.
4. Expand **Environment Variables** and add:

   | Name                                   | Value                                             | Environments                     |
   | -------------------------------------- | ------------------------------------------------- | -------------------------------- |
   | `NEXT_PUBLIC_SUPABASE_URL`             | Project URL from step 1d                          | Production, Preview, Development |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key from step 1d                      | Production, Preview, Development |
   | `NEXT_PUBLIC_SITE_URL`                 | `https://arbivo-eosin.vercel.app` (your real URL) | Production only                  |

   (Preview deployments use their own URL automatically.) Add `NEXT_PUBLIC_SITE_URL` as type
   **Config**, not Secret: it is a public address, and Vercel warns about `NEXT_PUBLIC_` secrets.

   **Check the real address.** Vercel adds a suffix when a name is taken, so the production
   domain is `arbivo-eosin.vercel.app`, not `arbivo.vercel.app` (that one belongs to someone
   else). Find it under the deployment's **Domains**. Use the same address in Supabase's Site
   URL and Redirect URLs, otherwise confirmation emails land on the wrong site.

5. Click **Deploy**. Plan: **Hobby (free)**. Don't add a custom domain or upgrade yet.
6. Copy the deployment URL and add it to Supabase's **Site URL** and **Redirect URLs**
   (step 1b).

**Production vs. preview:** Vercel publishes `main` to production and every other branch as a
preview. The app currently lives on the `claude/…` feature branch, so its preview deployment
is where you can try it. `main` gets the app (and production goes live) only when you approve
and merge the pull request.

---

## 4. Later: production database (`arbivo-prod`)

Before public launch, create a second Supabase project, `arbivo-prod`, run the same
migrations, and point Vercel's **Production** environment variables at it. Keep
`arbivo-dev` for Preview/Development.

---

## Troubleshooting

| Symptom                                                  | Fix                                                                                             |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Yellow "Sign-in is not available yet" banner             | Environment variables are missing; redeploy after adding them                                   |
| Verification link goes to `localhost`                    | Update **Site URL** in Supabase (step 1b)                                                       |
| "That link is invalid or has expired"                    | Link was used already, expired, or opened in another browser; use the token-hash templates (1c) |
| "Too many attempts"                                      | Supabase's built-in email limit; wait an hour or configure SMTP                                 |
| Pricing shows default prices after changing the database | Prices are cached for up to 1 hour                                                              |
