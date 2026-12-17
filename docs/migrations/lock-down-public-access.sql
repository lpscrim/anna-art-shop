-- Run in Supabase -> SQL Editor.
-- The browser only uses Supabase for admin login. All data access goes through the
-- server with the service-role key, which bypasses RLS, so the public (anon) and
-- logged-in (authenticated) roles need no access to these tables or functions.

BEGIN;

ALTER TABLE public.products       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.about_content  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_tracking ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.products, public.settings, public.about_content, public.order_tracking
  FROM anon, authenticated;

-- Postgres lets everyone run new functions by default
REVOKE EXECUTE ON FUNCTION public.reserve_stock(jsonb), public.restore_stock(jsonb)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_stock(jsonb), public.restore_stock(jsonb)
  TO service_role;

COMMIT;

-- Check 1: rowsecurity should be true for all four tables
SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';

-- Check 2: any policy listed here still grants access; review it
SELECT tablename, policyname, roles, cmd, qual FROM pg_policies WHERE schemaname = 'public';
