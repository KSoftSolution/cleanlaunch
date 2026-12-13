-- 0022: Admin package management. Run after 0021. Safe to re-run.
--   * Admins can give any maker's product a package (Premium, feed ad weeks, sidebar ad weeks)
--     without a checkout. Each grant is recorded as a paid ₹0 payment with provider 'admin',
--     so it shows in the maker's billing history and is told apart from real revenue.
--   * Admins can take an ad week back (delete the slot) to free it or move a booking.

create or replace function public.admin_grant_package(
  p_product_id uuid, p_kind text, p_weeks text[], p_currency text
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_product record; v_id uuid; v_week text; v_placement text;
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_kind not in ('premium', 'ad_feed', 'ad_sidebar') then raise exception 'bad_kind'; end if;

  select id, maker_id, status::text as status, is_premium into v_product
  from public.products where id = p_product_id for update;
  if v_product.id is null then raise exception 'not_found'; end if;

  if p_kind = 'premium' then
    if v_product.is_premium then raise exception 'already_premium'; end if;
    p_weeks := '{}';
  else
    if v_product.status <> 'approved' then raise exception 'not_live'; end if;
    if coalesce(cardinality(p_weeks), 0) = 0 then raise exception 'no_weeks'; end if;
    -- Abandoned checkouts must not block a week the admin wants (same cleanup as create_payment).
    delete from public.ad_slots s using public.payments p
    where s.payment_id = p.id and s.status = 'reserved' and p.status = 'pending' and p.created_at < now() - interval '30 minutes';
  end if;

  insert into public.payments (user_id, product_id, kind, weeks, amount_cents, currency, status, provider, paid_at, emailed_at)
  values (v_product.maker_id, p_product_id, p_kind, p_weeks, 0, p_currency, 'paid', 'admin', now(), now())
  returning id into v_id;

  if p_kind = 'premium' then
    -- Same effect as a paid Premium: badge, and publish a product that was waiting for a plan.
    update public.products
    set is_premium = true,
        premium_since = coalesce(premium_since, now()),
        launch_date = case when status::text = 'awaiting_plan' then greatest(coalesce(launch_date, current_date), current_date) else launch_date end,
        status = case when status::text = 'awaiting_plan' then 'approved'::public.product_status else status end
    where id = p_product_id;
  else
    v_placement := case p_kind when 'ad_feed' then 'feed' else 'sidebar' end;
    foreach v_week in array p_weeks loop
      if v_week < to_char(now(), 'IYYY-"W"IW') then raise exception 'past_week:%', v_week; end if;
      begin
        insert into public.ad_slots (placement, iso_week, product_id, payment_id, status)
        values (v_placement, v_week, p_product_id, v_id, 'active');
      exception when unique_violation then
        raise exception 'week_taken:%', v_week; -- rolls back the whole grant
      end;
    end loop;
  end if;
  return v_id;
end $$;
revoke all on function public.admin_grant_package(uuid, text, text[], text) from public, anon;
grant execute on function public.admin_grant_package(uuid, text, text[], text) to authenticated;

-- Admins may release an ad week (refunds, moving a booking).
drop policy if exists "ads admin delete" on public.ad_slots;
create policy "ads admin delete" on public.ad_slots for delete to authenticated
  using ((select public.is_admin()));
