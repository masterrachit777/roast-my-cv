# RoastMyCV.in — Vercel Production Deployment Checklist

## 1. Supabase Production Setup
1. Ensure the `public.roasts` table exists with RLS enabled and `service_role` privileges granted:
   ```sql
   create extension if not exists pgcrypto;

   create table if not exists public.roasts (
     id uuid primary key default gen_random_uuid(),
     file_name text not null default 'resume.pdf',
     raw_text text not null,
     roast_json jsonb not null,
     rewrite_json jsonb not null,
     is_paid boolean not null default false,
     razorpay_order_id text,
     created_at timestamptz not null default now()
   );

   alter table public.roasts enable row level security;
   grant all on table public.roasts to service_role;
   ```

## 2. Vercel Environment Variables
In Vercel Dashboard → **Project Settings → Environment Variables** (Production & Preview):
- `NEXT_PUBLIC_APP_URL` = `https://roastmycv.in` (your custom domain or `.vercel.app` URL)
- `GEMINI_API_KEY` = your Google AI Studio API key (with billing/tier enabled for production traffic)
- `NEXT_PUBLIC_SUPABASE_URL` = `https://<project-ref>.supabase.co`
- `SUPABASE_SERVICE_ROLE_KEY` = your Supabase `sb_secret_...` or `service_role` key (Server-only, never expose publicly)
- `NEXT_PUBLIC_RAZORPAY_KEY_ID` = `rzp_live_...` (Switch from `rzp_test_` after KYC approval)
- `RAZORPAY_KEY_SECRET` = your Live Mode Key Secret
- `RAZORPAY_WEBHOOK_SECRET` = strong random secret matching your Razorpay Webhook config

## 3. Razorpay Live Mode & Webhook Configuration
1. Complete Razorpay KYC and toggle **Live Mode** ON in Razorpay Dashboard.
2. Generate Live API Keys **without IP whitelisting** (Vercel serverless functions use dynamic outbound IPs).
3. Go to **Account & Settings → Webhooks → Add New Webhook**:
   - **Webhook URL:** `https://roastmycv.in/api/webhooks/razorpay`
   - **Secret:** same string as `RAZORPAY_WEBHOOK_SECRET` in Vercel
   - **Active Events:** check `payment.captured` and `order.paid`
4. Verify UPI Intent works on mobile browsers (Android Chrome / iOS Safari / Instagram in-app browser) and UPI QR works on desktop.

## 4. Node.js Runtime & Rate Limiting
- `package.json` specifies `"engines": { "node": ">=20.9.0" }`; select **Node.js 22.x** in Vercel Project Settings → General.
- `POST /api/roast` enforces an in-memory per-IP rate limit of **5 requests per 10 minutes** (`src/lib/rateLimit.ts`) to protect your Gemini API bill. For multi-region/high-concurrency traffic, swap the store in `src/lib/rateLimit.ts` to Upstash Redis (`@upstash/ratelimit`).

## 5. Pre-Launch Smoke Checks
- Upload a 1-page and 2-page PDF → verify dates match verbatim and `/roast/<id>` loads cleanly after page refresh.
- Test **Download Story Card** (`1080×1920` PNG) on mobile viewport (`390px`).
- Complete a ₹29 payment → confirm `/api/verify-payment` and Razorpay webhook both set `is_paid = true` in Supabase.
- Click **Download ATS PDF** → verify single-page, selectable vector text PDF output.
