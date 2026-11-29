-- ===== حذف روابط الاطلاع (إدارة الشراكات ومدير النظام) — آمن للتكرار =====
-- يحذف الرابط من السجل نهائيًا وتُغلق أي جلسة مفتوحة به. p_id = null ← حذف كل الموقوفة والمنتهية دفعة واحدة.
create or replace function public.shk_share_delete(p_token text, p_id text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me record; n int;
begin
  select * into me from shk_auth(p_token);
  if me.grp not in ('sys', 'admin') then raise exception 'forbidden' using errcode = 'P0001'; end if;
  if p_id is null then
    with d as (delete from shk_shares where revoked or expires_at <= now() returning id)
    select count(*) into n from d;
    delete from shk_sessions where account_id like 'share:%' and substr(account_id, 7) not in (select id from shk_shares);
  else
    delete from shk_shares where id = p_id;
    get diagnostics n = row_count;
    delete from shk_sessions where account_id = 'share:' || p_id;
  end if;
  return jsonb_build_object('deleted', n);
end $$;
grant execute on function public.shk_share_delete(text, text) to anon, authenticated;
notify pgrst, 'reload schema';
