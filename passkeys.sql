-- An admin session: password plus 6-digit code (aal2), or the phone's own fingerprint or face (a passkey).
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = 'public' as $$
  select exists (select 1 from public.admins where user_id = auth.uid())
     and (coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
          or coalesce(auth.jwt() -> 'amr' @> '[{"method":"passkey"}]', false));
$$;
