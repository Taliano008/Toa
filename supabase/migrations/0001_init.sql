-- Toa v1 schema. Privacy rule: no table stores who received an item.

create extension if not exists "pgcrypto";

-- ---------- enums ----------
create type user_role as enum ('giver', 'staff', 'admin');
create type institution_status as enum ('pending', 'approved', 'suspended');
create type item_category as enum ('clothes', 'food', 'books', 'toiletries', 'bedding', 'other');
create type item_condition as enum ('new_sealed', 'gently_used', 'clean_wearable');
create type donation_status as enum ('pledged', 'dropped_off', 'handed_over', 'cancelled', 'declined');

-- ---------- tables ----------
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  phone text unique,
  name text,
  area text,
  role user_role not null default 'giver',
  suspended boolean not null default false,
  created_at timestamptz not null default now()
);

create table institutions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null,                     -- church, campus, mosque, chama, other
  area text not null,
  address text not null,
  location jsonb,                         -- {lat, lng}
  hours text not null,
  contact_name text not null,
  contact_phone text not null,
  status institution_status not null default 'pending',
  accepting boolean not null default true,
  created_at timestamptz not null default now()
);

create table institution_staff (
  institution_id uuid not null references institutions(id) on delete cascade,
  profile_id uuid not null references profiles(id) on delete cascade,
  primary key (institution_id, profile_id)
);

create table needs (
  institution_id uuid not null references institutions(id) on delete cascade,
  category item_category not null,
  note text,
  primary key (institution_id, category)
);

create table donations (
  id uuid primary key default gen_random_uuid(),
  ref text generated always as ('TOA-' || upper(substr(replace(id::text, '-', ''), 1, 6))) stored,
  giver_id uuid not null references profiles(id),
  institution_id uuid not null references institutions(id),
  title text not null check (char_length(title) between 1 and 80),
  category item_category not null,
  qty int not null default 1 check (qty between 1 and 999),
  condition item_condition not null,
  notes text check (char_length(notes) <= 280),
  photo_path text,
  status donation_status not null default 'pledged',
  pledged_at timestamptz not null default now(),
  dropped_at timestamptz,
  handed_at timestamptz,
  decline_reason text
  -- deliberately no receiver column
);
create index donations_giver_idx on donations(giver_id);
create index donations_inst_idx on donations(institution_id, status);

create table events (
  id bigint generated always as identity primary key,
  donation_id uuid not null references donations(id) on delete cascade,
  actor_id uuid references profiles(id),
  type donation_status not null,
  at timestamptz not null default now()
);

-- ---------- helpers ----------
create function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin' and not suspended);
$$;

create function is_staff_of(inst uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from institution_staff s join profiles p on p.id = s.profile_id
    where s.institution_id = inst and s.profile_id = auth.uid() and not p.suspended
  );
$$;

-- create a profile whenever someone signs up
create function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, phone) values (new.id, new.phone);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- ---------- row-level security ----------
alter table profiles enable row level security;
alter table institutions enable row level security;
alter table institution_staff enable row level security;
alter table needs enable row level security;
alter table donations enable row level security;
alter table events enable row level security;

-- profiles: own row; staff see givers who pledged to their institution; admin sees all
create policy profiles_self_read on profiles for select using (id = auth.uid());
create policy profiles_staff_read on profiles for select using (
  exists (select 1 from donations d where d.giver_id = profiles.id and is_staff_of(d.institution_id))
);
create policy profiles_admin_all on profiles for all using (is_admin()) with check (is_admin());
-- users may edit their own name/area but never role or suspended (enforced by trigger below)
create policy profiles_self_update on profiles for update using (id = auth.uid()) with check (id = auth.uid());

create function protect_profile_columns() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() and (new.role <> old.role or new.suspended <> old.suspended or new.phone is distinct from old.phone) then
    raise exception 'not allowed to change role, suspended or phone';
  end if;
  return new;
end $$;
create trigger profiles_protect before update on profiles
  for each row execute function protect_profile_columns();

-- institutions: anyone signed in sees approved ones; staff see their own; admin all
create policy inst_public_read on institutions for select using (status = 'approved');
create policy inst_staff_read on institutions for select using (is_staff_of(id));
create policy inst_staff_update on institutions for update using (is_staff_of(id)) with check (is_staff_of(id));
create policy inst_apply on institutions for insert to authenticated
  with check (status = 'pending');
create policy inst_admin_all on institutions for all using (is_admin()) with check (is_admin());

-- staff cannot approve themselves
create function protect_institution_status() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() and new.status <> old.status then
    raise exception 'only admins can change institution status';
  end if;
  return new;
end $$;
create trigger institutions_protect before update on institutions
  for each row execute function protect_institution_status();

create policy staff_read_own on institution_staff for select using (profile_id = auth.uid());
create policy staff_admin_all on institution_staff for all using (is_admin()) with check (is_admin());

-- needs: readable for approved institutions; staff manage their own
create policy needs_read on needs for select using (
  exists (select 1 from institutions i where i.id = needs.institution_id and i.status = 'approved')
  or is_staff_of(institution_id)
);
create policy needs_staff_write on needs for all using (is_staff_of(institution_id)) with check (is_staff_of(institution_id));

-- donations: givers see their own, staff see their institution's, admin sees all.
-- Updates only happen through the functions below.
create policy don_giver_read on donations for select using (giver_id = auth.uid());
create policy don_staff_read on donations for select using (is_staff_of(institution_id));
create policy don_admin_read on donations for select using (is_admin());
create policy don_giver_insert on donations for insert to authenticated with check (
  giver_id = auth.uid()
  and status = 'pledged'
  and dropped_at is null and handed_at is null and decline_reason is null
  and exists (select 1 from institutions i where i.id = institution_id and i.status = 'approved' and i.accepting)
  and not exists (select 1 from profiles p where p.id = auth.uid() and p.suspended)
);

-- events: readable by whoever can read the donation
create policy events_read on events for select using (
  exists (select 1 from donations d where d.id = events.donation_id
          and (d.giver_id = auth.uid() or is_staff_of(d.institution_id) or is_admin()))
);

-- ---------- status transitions ----------
create function log_pledge() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into events (donation_id, actor_id, type) values (new.id, new.giver_id, 'pledged');
  return new;
end $$;
create trigger donations_log_pledge after insert on donations
  for each row execute function log_pledge();

create function cancel_pledge(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  update donations set status = 'cancelled'
   where id = p_id and giver_id = auth.uid() and status = 'pledged';
  if not found then raise exception 'cannot cancel this pledge'; end if;
  insert into events (donation_id, actor_id, type) values (p_id, auth.uid(), 'cancelled');
end $$;

create function confirm_drop_off(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  update donations d set status = 'dropped_off', dropped_at = now()
   where d.id = p_id and d.status = 'pledged' and is_staff_of(d.institution_id);
  if not found then raise exception 'cannot confirm drop-off'; end if;
  insert into events (donation_id, actor_id, type) values (p_id, auth.uid(), 'dropped_off');
end $$;

create function decline_item(p_id uuid, p_reason text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(trim(p_reason), '') = '' then raise exception 'a reason is required'; end if;
  update donations d set status = 'declined', decline_reason = p_reason
   where d.id = p_id and d.status in ('pledged', 'dropped_off') and is_staff_of(d.institution_id);
  if not found then raise exception 'cannot decline this item'; end if;
  insert into events (donation_id, actor_id, type) values (p_id, auth.uid(), 'declined');
end $$;

-- records only that staff handed the item on, never to whom
create function mark_handed_over(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  update donations d set status = 'handed_over', handed_at = now()
   where d.id = p_id and d.status = 'dropped_off' and is_staff_of(d.institution_id);
  if not found then raise exception 'cannot mark handed over'; end if;
  insert into events (donation_id, actor_id, type) values (p_id, auth.uid(), 'handed_over');
end $$;

revoke all on function cancel_pledge, confirm_drop_off, decline_item, mark_handed_over from public;
grant execute on function cancel_pledge, confirm_drop_off, decline_item, mark_handed_over to authenticated;

-- ---------- public stats (no personal data) ----------
create view institution_stats with (security_invoker = false) as
select i.id as institution_id,
       count(d.*) filter (where d.status = 'handed_over') as handed_over_count
from institutions i
left join donations d on d.institution_id = i.id
where i.status = 'approved'
group by i.id;
grant select on institution_stats to authenticated;
