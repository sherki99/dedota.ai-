# DEDOTTO.ai - Supabase Setup Checklist

## Status: Build OK - Auth Configuration Pending

---

## 1. Supabase Dashboard - Auth Providers

### Email Magic Link
- [ ] Go to Authentication > Providers > Email
- [ ] Enable Email provider
- [ ] Enable "Confirm email" (magic link)
- [ ] Set Site URL: `http://localhost:3000` (dev) or your production URL

### Google OAuth

1. **Supabase Dashboard:**
   - [ ] Go to Authentication > Providers > Google
   - [ ] Enable Google Provider

2. **Insert credentials:**
   - [ ] Client ID:
   ```
   YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com
   ```
   - [ ] Client Secret:
   ```
   YOUR_GOOGLE_CLIENT_SECRET
   ```

3. **Redirect URL (IMPORTANT!):**
   - [ ] Copy this URL:
   ```
   https://zphjegnahjmzsqemmsvh.supabase.co/auth/v1/callback
   ```
   - [ ] DO NOT modify it

4. **Google Cloud Console (final check):**
   - [ ] Go to [Google Cloud Console](https://console.cloud.google.com/)
   - [ ] APIs & Services > Credentials
   - [ ] Open the Client ID above
   - [ ] In "Authorized redirect URIs" add:
   ```
   https://zphjegnahjmzsqemmsvh.supabase.co/auth/v1/callback
   ```
   - [ ] Save

### Apple OAuth (Optional - skip for MVP)
- [ ] Go to Authentication > Providers > Apple
- [ ] Enable Apple Provider
- [ ] Configure Apple Developer credentials

---

## 2. Supabase Storage - PDF Bucket

- [ ] Go to Storage in Supabase Dashboard
- [ ] Click "New bucket"
- [ ] Name: `pdfs`
- [ ] Public: OFF (private)
- [ ] File size limit: 10MB
- [ ] Allowed MIME types: `application/pdf`

---

## 3. Test Auth Flow

After configuration:

```bash
npm run dev
```

- [ ] Go to http://localhost:3000/auth
- [ ] Test Magic Link login (check email)
- [ ] Test Google OAuth login
- [ ] Verify redirect to /dashboard after login
- [ ] Check user created in database (Supabase Table Editor > users)

---

## 4. What's Already Done

- [x] Prisma schema created (User, Scan, Payment models)
- [x] Database tables created on Supabase Postgres
- [x] Supabase client libraries installed
- [x] Auth utilities created (src/lib/auth.ts, src/lib/auth-client.ts)
- [x] AuthProvider component updated
- [x] Auth page created (/auth)
- [x] Auth callback route created (/auth/callback)
- [x] Middleware for route protection
- [x] Database service (src/lib/db.ts)
- [x] Storage service (src/lib/storage.ts)
- [x] API routes updated (analyze-batch, payment)
- [x] User scans API created
- [x] PDF download API created
- [x] Payment pages fixed (Suspense boundaries)
- [x] NextAuth removed
- [x] Build passes successfully

---

## 5. Files Reference

### New Files Created:
| File | Purpose |
|------|---------|
| `prisma/schema.prisma` | Database schema |
| `src/lib/supabase.ts` | Browser Supabase client |
| `src/lib/supabase-server.ts` | Server Supabase client |
| `src/lib/prisma.ts` | Prisma client |
| `src/lib/auth.ts` | Server auth utilities |
| `src/lib/auth-client.ts` | Client auth utilities |
| `src/lib/db.ts` | Database CRUD |
| `src/lib/storage.ts` | PDF storage |
| `src/middleware.ts` | Route protection |
| `src/app/auth/page.tsx` | Login page |
| `src/app/auth/callback/route.ts` | OAuth/Magic link callback |
| `src/app/api/auth/sync/route.ts` | User sync API |
| `src/app/api/user/scans/route.ts` | User scans history |
| `src/app/api/scan/[id]/pdf/route.ts` | PDF download |

### Environment Variables (.env.local):
```env
NEXT_PUBLIC_SUPABASE_URL=https://zphjegnahjmzsqemmsvh.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
DATABASE_URL=postgresql://postgres.zphjegnahjmzsqemmsvh:jvGCvgrU999@aws-1-eu-west-1.pooler.supabase.com:5432/postgres
```

---

## 6. Post-Setup Testing Checklist

- [ ] Magic link email arrives
- [ ] Magic link click logs user in
- [ ] Google OAuth redirect works
- [ ] Session persists after page refresh
- [ ] /dashboard requires login (redirects to /auth)
- [ ] /auth redirects to /dashboard if already logged in
- [ ] User record created in database after first login
- [ ] Scan saved after analysis (if logged in)
- [ ] PDF uploaded to Supabase Storage
- [ ] Stripe webhook updates Payment and Scan status
- [ ] Scan history visible in dashboard
- [ ] PDF download with signed URL works
- [ ] Sign out clears session

---

## Notes

- **Connection String**: Using Session Pooler (IPv4 compatible)
- **Region**: aws-1-eu-west-1
- **RLS**: Not implemented (Prisma handles data access)
- **Unauthenticated users**: Can still analyze but data not saved
