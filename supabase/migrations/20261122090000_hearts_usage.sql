-- Aşama 1: canlar, günlük ücretsiz sayaçlar, sunucu saati (bkz. docs/dev/server.md).
--
-- Durum CİHAZA bağlı (device_key), hesaba değil: "Verileri sıfırla" ya da yeniden
-- kurulum yeni bir anonim hesap açar; durum hesaba bağlı olsaydı her sıfırlama
-- tam can ve sıfır sayaç verirdi. Android ID yeniden kurulumda değişmez.
--
-- İstemci hiçbir tabloya doğrudan yazamaz; tüm yazmalar aşağıdaki
-- security definer fonksiyonlardan geçer. Zaman yalnızca now().
--
-- Kural istemcideki utils/hearts.ts ile aynı: en fazla 5 can, eksik can her
-- 4 saatte bir dolar, çapa son dolumun anı; tam candan düşülünce çapa şimdi.

create table if not exists public.devices (
  device_key text primary key check (char_length(device_key) between 8 and 128),
  user_id uuid not null references auth.users (id) on delete cascade,
  time_zone text not null default 'UTC',
  time_zone_changed_at timestamptz,
  created_at timestamptz not null default now(),
  seen_at timestamptz not null default now()
);
create index if not exists devices_user_id_idx on public.devices (user_id);

create table if not exists public.hearts (
  device_key text primary key references public.devices (device_key) on delete cascade,
  hearts int not null check (hearts between 0 and 5),
  anchor timestamptz not null
);

create table if not exists public.daily_usage (
  device_key text not null references public.devices (device_key) on delete cascade,
  day date not null,
  lessons int not null default 0,
  speaking int not null default 0,
  practice_rewards int not null default 0,
  ad_rewards int not null default 0,
  last_ad_reward_at timestamptz,
  primary key (device_key, day)
);

alter table public.devices enable row level security;
alter table public.hearts enable row level security;
alter table public.daily_usage enable row level security;

-- Okuma bile fonksiyonlardan geçiyor; doğrudan erişim tamamen kapalı.
revoke all on public.devices, public.hearts, public.daily_usage from anon, authenticated;

-- Sabitler tek yerde.
create or replace function public.fica_const(p_name text) returns int
language sql immutable set search_path = '' as $$
  select case p_name
    when 'max_hearts' then 5
    when 'refill_seconds' then 4 * 60 * 60
    when 'practice_rewards_per_day' then 10
    when 'ad_rewards_per_day' then 5
    when 'ad_min_interval_seconds' then 120
    else null end
$$;

-- Cihazı çağıran kullanıcıya bağlar (yoksa kaydeder, başka bir hesaba
-- bağlıysa yeni hesaba devreder: eski hesap sıfırlamayla kaybolmuştur).
create or replace function public.fica_claim_device(p_device text) returns public.devices
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_row public.devices;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  if p_device is null or char_length(p_device) not between 8 and 128 then
    raise exception 'bad_device' using errcode = '22023';
  end if;
  insert into public.devices (device_key, user_id)
  values (p_device, v_uid)
  on conflict (device_key) do update set user_id = v_uid, seen_at = now()
  returning * into v_row;
  return v_row;
end;
$$;

-- Cihazın "bugün"ü: sunucu saati + cihazın kayıtlı saat dilimi.
create or replace function public.fica_today(p_device public.devices) returns date
language sql stable set search_path = '' as $$
  select (now() at time zone p_device.time_zone)::date
$$;

-- Dolumları uygular ve satırı günceller; satır yoksa tam canla oluşturur.
create or replace function public.fica_resolve_hearts(p_device text) returns public.hearts
language plpgsql security definer set search_path = '' as $$
declare
  v_max int := public.fica_const('max_hearts');
  v_refill interval := make_interval(secs => public.fica_const('refill_seconds'));
  v_row public.hearts;
  v_refills int;
begin
  select * into v_row from public.hearts where device_key = p_device for update;
  if not found then
    insert into public.hearts (device_key, hearts, anchor) values (p_device, v_max, now())
    returning * into v_row;
    return v_row;
  end if;
  if v_row.hearts >= v_max then
    return v_row;
  end if;
  v_refills := floor(greatest(0, extract(epoch from now() - v_row.anchor)) / extract(epoch from v_refill))::int;
  if v_refills > 0 then
    if v_row.hearts + v_refills >= v_max then
      v_row.hearts := v_max;
      v_row.anchor := now();
    else
      v_row.hearts := v_row.hearts + v_refills;
      v_row.anchor := v_row.anchor + v_refills * v_refill;
    end if;
    update public.hearts set hearts = v_row.hearts, anchor = v_row.anchor where device_key = p_device;
  end if;
  return v_row;
end;
$$;

-- İstemciye dönen tek biçim: can, sonraki dolum, bugünkü sayaçlar, sunucu saati.
create or replace function public.fica_snapshot(p_device public.devices, p_hearts public.hearts) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_day date := public.fica_today(p_device);
  v_usage public.daily_usage;
begin
  select * into v_usage from public.daily_usage where device_key = p_device.device_key and day = v_day;
  return jsonb_build_object(
    'hearts', p_hearts.hearts,
    -- Zamanlar epoch milisaniye: istemcinin ISO mikrosaniye ayrıştırmasına güvenmeyiz.
    'next_refill_at', case when p_hearts.hearts >= public.fica_const('max_hearts') then null
      else floor(extract(epoch from p_hearts.anchor) * 1000)::bigint + public.fica_const('refill_seconds')::bigint * 1000 end,
    'server_now', floor(extract(epoch from now()) * 1000)::bigint,
    'day', v_day,
    'lessons', coalesce(v_usage.lessons, 0),
    'speaking', coalesce(v_usage.speaking, 0)
  );
end;
$$;

create or replace function public.fica_usage_row(p_device public.devices) returns public.daily_usage
language plpgsql security definer set search_path = '' as $$
declare
  v_day date := public.fica_today(p_device);
  v_row public.daily_usage;
begin
  insert into public.daily_usage (device_key, day) values (p_device.device_key, v_day)
  on conflict (device_key, day) do nothing;
  select * into v_row from public.daily_usage where device_key = p_device.device_key and day = v_day for update;
  return v_row;
end;
$$;

-- ---------------------------------------------------------------------------
-- İstemcinin çağırdığı fonksiyonlar (hepsi aynı anlık görüntüyü döner)
-- ---------------------------------------------------------------------------

create or replace function public.fica_state(p_device text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_device public.devices := public.fica_claim_device(p_device);
begin
  return public.fica_snapshot(v_device, public.fica_resolve_hearts(p_device));
end;
$$;

create or replace function public.fica_spend_heart(p_device text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_device public.devices := public.fica_claim_device(p_device);
  v_hearts public.hearts := public.fica_resolve_hearts(p_device);
begin
  if v_hearts.hearts > 0 then
    if v_hearts.hearts >= public.fica_const('max_hearts') then
      v_hearts.anchor := now();
    end if;
    v_hearts.hearts := v_hearts.hearts - 1;
    update public.hearts set hearts = v_hearts.hearts, anchor = v_hearts.anchor where device_key = p_device;
  end if;
  return public.fica_snapshot(v_device, v_hearts);
end;
$$;

-- Ödül: 'practice' (pratik oturumu bitti) ya da 'ad' (ödüllü reklam).
-- Günlük üst sınır ve reklamlar arası en kısa süre burada; sınır aşılırsa
-- can verilmez ama hata da atılmaz (istemci yalnızca sayıyı gösterir).
-- TODO(aşama 1b): 'ad' ödülü AdMob SSV Edge Function'ına taşınacak.
create or replace function public.fica_reward_hearts(p_device text, p_reason text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_device public.devices := public.fica_claim_device(p_device);
  v_hearts public.hearts := public.fica_resolve_hearts(p_device);
  v_usage public.daily_usage := public.fica_usage_row(v_device);
  v_max int := public.fica_const('max_hearts');
  v_allowed boolean;
begin
  if p_reason = 'practice' then
    v_allowed := v_usage.practice_rewards < public.fica_const('practice_rewards_per_day');
    if v_allowed then
      update public.daily_usage set practice_rewards = practice_rewards + 1
      where device_key = v_usage.device_key and day = v_usage.day;
    end if;
  elsif p_reason = 'ad' then
    v_allowed := v_usage.ad_rewards < public.fica_const('ad_rewards_per_day')
      and (v_usage.last_ad_reward_at is null
        or now() - v_usage.last_ad_reward_at >= make_interval(secs => public.fica_const('ad_min_interval_seconds')));
    if v_allowed then
      update public.daily_usage set ad_rewards = ad_rewards + 1, last_ad_reward_at = now()
      where device_key = v_usage.device_key and day = v_usage.day;
    end if;
  else
    raise exception 'bad_reason' using errcode = '22023';
  end if;

  if v_allowed and v_hearts.hearts < v_max then
    v_hearts.hearts := v_hearts.hearts + 1;
    if v_hearts.hearts >= v_max then
      v_hearts.anchor := now();
    end if;
    update public.hearts set hearts = v_hearts.hearts, anchor = v_hearts.anchor where device_key = p_device;
  end if;
  return public.fica_snapshot(v_device, v_hearts);
end;
$$;

create or replace function public.fica_record_lesson(p_device text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_device public.devices := public.fica_claim_device(p_device);
  v_usage public.daily_usage := public.fica_usage_row(v_device);
begin
  update public.daily_usage set lessons = lessons + 1 where device_key = v_usage.device_key and day = v_usage.day;
  return public.fica_snapshot(v_device, public.fica_resolve_hearts(p_device));
end;
$$;

create or replace function public.fica_record_speaking(p_device text, p_count int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_device public.devices := public.fica_claim_device(p_device);
  v_usage public.daily_usage := public.fica_usage_row(v_device);
begin
  if p_count is null or p_count < 0 or p_count > 50 then
    raise exception 'bad_count' using errcode = '22023';
  end if;
  update public.daily_usage set speaking = speaking + p_count where device_key = v_usage.device_key and day = v_usage.day;
  return public.fica_snapshot(v_device, public.fica_resolve_hearts(p_device));
end;
$$;

-- Saat dilimi günde en fazla bir kez değişir: dilimi oynatıp günlük hakkı
-- ikinci kez almak bu yüzden yarım günden fazla kazandırmaz.
create or replace function public.fica_set_time_zone(p_device text, p_time_zone text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_device public.devices := public.fica_claim_device(p_device);
begin
  if p_time_zone is distinct from v_device.time_zone
    and exists (select 1 from pg_catalog.pg_timezone_names where name = p_time_zone)
    and (v_device.time_zone_changed_at is null or now() - v_device.time_zone_changed_at >= interval '20 hours')
  then
    update public.devices set time_zone = p_time_zone, time_zone_changed_at = now()
    where device_key = p_device returning * into v_device;
  end if;
  return public.fica_snapshot(v_device, public.fica_resolve_hearts(p_device));
end;
$$;

-- Yalnızca giriş yapmış (anonim dahil) kullanıcı çağırabilir; yardımcılar dışarı kapalı.
revoke all on function
  public.fica_const(text),
  public.fica_claim_device(text),
  public.fica_today(public.devices),
  public.fica_resolve_hearts(text),
  public.fica_snapshot(public.devices, public.hearts),
  public.fica_usage_row(public.devices),
  public.fica_state(text),
  public.fica_spend_heart(text),
  public.fica_reward_hearts(text, text),
  public.fica_record_lesson(text),
  public.fica_record_speaking(text, int),
  public.fica_set_time_zone(text, text)
from public, anon, authenticated;

grant execute on function
  public.fica_state(text),
  public.fica_spend_heart(text),
  public.fica_reward_hearts(text, text),
  public.fica_record_lesson(text),
  public.fica_record_speaking(text, int),
  public.fica_set_time_zone(text, text)
to authenticated;
