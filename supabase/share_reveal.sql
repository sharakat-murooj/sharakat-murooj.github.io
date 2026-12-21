-- ===== روابط الاطلاع: إظهار الرابط مرة أخرى (تُشغَّل مرة واحدة؛ آمنة للتكرار) =====
-- يُحفظ الرابط على الخادم في عمود لا تصل إليه أي جهة إلا عبر الدوال أدناه (الجدول مغلق أمام anon و authenticated)،
-- ولا يُعرض إلا لإدارة الشراكات ومدير النظام، ولرابط سارٍ فقط. الروابط القديمة (قبل هذا التحديث) لم يُحفظ نصها،
-- فيمكن إصدار رابط جديد لها بنفس الإعدادات والمدة ويتوقف الرابط القديم.
alter table public.shk_shares add column if not exists token_plain text;
revoke all on table public.shk_shares from public, anon, authenticated;

create or replace function public.shk_share_create(p_token text, p_label text, p_sections jsonb, p_expires_at text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare me record; tk text; sid text; p_expires timestamptz := p_expires_at::timestamptz;
begin
  select * into me from shk_auth(p_token);
  if me.grp not in ('sys', 'admin') then raise exception 'forbidden' using errcode = 'P0001'; end if;
  if p_expires is null or p_expires <= now() or p_expires > now() + interval '90 days' then raise exception 'bad_expiry' using errcode = 'P0001'; end if;
  if jsonb_typeof(coalesce(p_sections, '[]'::jsonb)) <> 'array' or jsonb_array_length(coalesce(p_sections, '[]'::jsonb)) = 0 then raise exception 'bad_sections' using errcode = 'P0001'; end if;
  tk := encode(extensions.gen_random_bytes(24), 'hex');
  sid := encode(extensions.gen_random_bytes(6), 'hex');
  insert into shk_shares (id, token_hash, token_plain, label, sections, created_by, expires_at)
    values (sid, shk_hash_token(tk), tk, left(coalesce(p_label, ''), 120), p_sections, me.account_id, p_expires);
  return jsonb_build_object('id', sid, 'token', tk);
end $$;

-- القائمة لا تحمل الرابط نفسه؛ فقط هل يمكن إظهاره
create or replace function public.shk_share_list(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me record;
begin
  select * into me from shk_auth(p_token);
  if me.grp not in ('sys', 'admin') then raise exception 'forbidden' using errcode = 'P0001'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'label', label, 'sections', sections, 'by', created_by, 'at', created_at,
      'expires', expires_at, 'revoked', revoked, 'opens', opens, 'last', last_open, 'has_link', token_plain is not null) order by created_at desc) from shk_shares), '[]'::jsonb);
end $$;

-- إظهار رابط سارٍ
create or replace function public.shk_share_reveal(p_token text, p_id text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me record; s record;
begin
  select * into me from shk_auth(p_token);
  if me.grp not in ('sys', 'admin') then raise exception 'forbidden' using errcode = 'P0001'; end if;
  select * into s from shk_shares where id = p_id;
  if s.id is null then raise exception 'not_found' using errcode = 'P0001'; end if;
  if s.revoked or s.expires_at <= now() then raise exception 'not_live' using errcode = 'P0001'; end if;
  if s.token_plain is null then raise exception 'no_link' using errcode = 'P0001'; end if;
  return jsonb_build_object('token', s.token_plain);
end $$;

-- رابط جديد لنفس الإعدادات والمدة (للروابط القديمة التي لم يُحفظ نصها): الرابط القديم يتوقف عن الفتح
create or replace function public.shk_share_reissue(p_token text, p_id text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare me record; s record; tk text;
begin
  select * into me from shk_auth(p_token);
  if me.grp not in ('sys', 'admin') then raise exception 'forbidden' using errcode = 'P0001'; end if;
  select * into s from shk_shares where id = p_id;
  if s.id is null then raise exception 'not_found' using errcode = 'P0001'; end if;
  if s.revoked or s.expires_at <= now() then raise exception 'not_live' using errcode = 'P0001'; end if;
  tk := encode(extensions.gen_random_bytes(24), 'hex');
  update shk_shares set token_hash = shk_hash_token(tk), token_plain = tk where id = p_id;
  return jsonb_build_object('token', tk);
end $$;

revoke all on function public.shk_share_reveal(text, text) from public;
revoke all on function public.shk_share_reissue(text, text) from public;
grant execute on function public.shk_share_reveal(text, text) to anon, authenticated;
grant execute on function public.shk_share_reissue(text, text) to anon, authenticated;
