-- ===== تمديد رابط اطلاع (إدارة الشراكات ومدير النظام) — آمن للتكرار =====
-- يُمدَّد الرابط الساري أو المنتهي (لا الموقوف) حتى 90 يومًا من الآن كحد أقصى، بنفس الرابط دون إرسال جديد.
create or replace function public.shk_share_extend(p_token text, p_id text, p_expires_at text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me record; ex timestamptz := p_expires_at::timestamptz; s record;
begin
  select * into me from shk_auth(p_token);
  if me.grp not in ('sys', 'admin') then raise exception 'forbidden' using errcode = 'P0001'; end if;
  if ex is null or ex <= now() or ex > now() + interval '90 days' then raise exception 'bad_expiry' using errcode = 'P0001'; end if;
  select * into s from shk_shares where id = p_id;
  if s.id is null then raise exception 'not_found' using errcode = 'P0001'; end if;
  if s.revoked then raise exception 'revoked' using errcode = 'P0001'; end if;
  update shk_shares set expires_at = ex where id = p_id;
  return jsonb_build_object('ok', true, 'expires', ex);
end $$;
grant execute on function public.shk_share_extend(text, text, text) to anon, authenticated;
notify pgrst, 'reload schema';
