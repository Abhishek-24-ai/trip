-- ============================================================================
-- TRIPMATE AI — Supabase PostgreSQL Schema & Row Level Security
-- Run this script inside the Supabase SQL Editor for your project.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES (extends Supabase auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null default '',
  avatar_url text,
  phone text,
  home_city text default 'Belagavi, Karnataka',
  preferred_currency text not null default 'INR',
  preferred_distance_unit text not null default 'km',
  preferred_language text not null default 'en',
  preferred_transport text default 'own_car',
  preferred_comfort text default 'standard',
  dietary_preference text default 'any',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Public-safe view mirroring core user fields requested by application
create or replace view public.users as
  select id, email, full_name, avatar_url, home_city, preferred_language, created_at
  from public.profiles;

-- ----------------------------------------------------------------------------
-- 2. TRIPS
-- ----------------------------------------------------------------------------
create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  origin_name text not null,
  origin_lat double precision not null,
  origin_lng double precision not null,
  start_date date not null,
  end_date date not null,
  travellers_count integer not null default 1 check (travellers_count >= 1 and travellers_count <= 50),
  trip_type text not null default 'friends' check (trip_type in ('solo','friends','family','couple','road_trip','college','corporate')),
  transport_mode text not null default 'own_car' check (transport_mode in ('own_car','rental_car','bike','train','bus','other')),
  budget_per_person numeric(12,2) not null default 5000,
  accommodation_pref text not null default 'budget' check (accommodation_pref in ('hostel','budget','mid_range','luxury','homestay')),
  food_pref text not null default 'local' check (food_pref in ('street','local','standard','fine_dining','mixed')),
  comfort_level text not null default 'balanced' check (comfort_level in ('saver','balanced','comfort','premium')),
  fuel_price_per_litre numeric(8,2) not null default 103.50,
  toll_estimate numeric(10,2) not null default 0,
  parking_estimate numeric(10,2) not null default 0,
  rental_cost_per_day numeric(10,2) not null default 0,
  train_fare_per_person numeric(10,2) not null default 0,
  bus_fare_per_person numeric(10,2) not null default 0,
  food_budget_breakfast numeric(8,2) not null default 120,
  food_budget_lunch numeric(8,2) not null default 220,
  food_budget_dinner numeric(8,2) not null default 280,
  food_budget_snacks numeric(8,2) not null default 100,
  hotel_per_night numeric(10,2) not null default 1800,
  status text not null default 'planning' check (status in ('draft','planning','confirmed','active','completed','cancelled')),
  invite_code text unique not null default encode(gen_random_bytes(6), 'hex'),
  is_demo boolean not null default false,
  cover_image text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_trips_owner on public.trips(owner_id);
create index if not exists idx_trips_start_date on public.trips(start_date);

-- ----------------------------------------------------------------------------
-- 3. TRIP MEMBERS
-- ----------------------------------------------------------------------------
create table if not exists public.trip_members (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  display_name text not null,
  email text,
  role text not null default 'member' check (role in ('owner','editor','member','viewer')),
  status text not null default 'accepted' check (status in ('pending','accepted','declined')),
  avatar_color text default '#0ea5e9',
  joined_at timestamptz not null default now()
);

create index if not exists idx_trip_members_trip on public.trip_members(trip_id);
create index if not exists idx_trip_members_user on public.trip_members(user_id);

-- ----------------------------------------------------------------------------
-- 4. DESTINATIONS (ordered multi-stop waypoints)
-- ----------------------------------------------------------------------------
create table if not exists public.destinations (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  name text not null,
  state text,
  country text not null default 'India',
  lat double precision not null,
  lng double precision not null,
  order_index integer not null default 0,
  stay_nights integer not null default 0,
  notes text,
  estimated_entry_fee numeric(10,2) not null default 0,
  planned_arrival timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_destinations_trip_order on public.destinations(trip_id, order_index);

-- ----------------------------------------------------------------------------
-- 5. TRIP ROUTES (cached route geometry & metrics)
-- ----------------------------------------------------------------------------
create table if not exists public.trip_routes (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  provider text not null default 'osrm',
  profile text not null default 'driving',
  distance_km numeric(10,2) not null,
  duration_minutes integer not null,
  geometry_geojson jsonb,
  legs jsonb default '[]'::jsonb,
  is_alternative boolean not null default false,
  summary text,
  calculated_at timestamptz not null default now()
);

create index if not exists idx_trip_routes_trip on public.trip_routes(trip_id);

-- ----------------------------------------------------------------------------
-- 6. VEHICLES
-- ----------------------------------------------------------------------------
create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid references public.trips(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  vehicle_type text not null default 'hatchback' check (vehicle_type in ('hatchback','sedan','suv','mpv','bike','scooter','ev_car','ev_bike','van')),
  fuel_type text not null default 'petrol' check (fuel_type in ('petrol','diesel','cng','electric')),
  mileage_km_per_unit numeric(8,2) not null check (mileage_km_per_unit > 0),
  tank_capacity_litres numeric(8,2),
  registration_hint text,
  created_at timestamptz not null default now()
);

create index if not exists idx_vehicles_trip on public.vehicles(trip_id);

-- ----------------------------------------------------------------------------
-- 7. EXPENSES & PARTICIPANTS
-- ----------------------------------------------------------------------------
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  title text not null,
  category text not null default 'other' check (category in ('fuel','toll','parking','stay','food','tickets','transport','shopping','emergency','other')),
  amount numeric(12,2) not null check (amount > 0),
  currency text not null default 'INR',
  paid_by_member_id uuid not null references public.trip_members(id) on delete restrict,
  split_type text not null default 'equal' check (split_type in ('equal','custom','percentage')),
  expense_date date not null default current_date,
  notes text,
  receipt_url text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_expenses_trip on public.expenses(trip_id);

create table if not exists public.expense_participants (
  id uuid primary key default gen_random_uuid(),
  expense_id uuid not null references public.expenses(id) on delete cascade,
  member_id uuid not null references public.trip_members(id) on delete cascade,
  share_amount numeric(12,2) not null check (share_amount >= 0),
  is_settled boolean not null default false,
  unique (expense_id, member_id)
);

create index if not exists idx_expense_participants_expense on public.expense_participants(expense_id);

-- ----------------------------------------------------------------------------
-- 8. SETTLEMENTS
-- ----------------------------------------------------------------------------
create table if not exists public.settlements (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  from_member_id uuid not null references public.trip_members(id) on delete cascade,
  to_member_id uuid not null references public.trip_members(id) on delete cascade,
  amount numeric(12,2) not null check (amount > 0),
  status text not null default 'pending' check (status in ('pending','paid','confirmed')),
  payment_method text,
  settled_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_settlements_trip on public.settlements(trip_id);

-- ----------------------------------------------------------------------------
-- 9. SAVED PLACES
-- ----------------------------------------------------------------------------
create table if not exists public.saved_places (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  trip_id uuid references public.trips(id) on delete set null,
  name text not null,
  category text not null check (category in ('destination','hotel','restaurant','fuel','attraction','station')),
  lat double precision not null,
  lng double precision not null,
  address text,
  rating numeric(3,2),
  price_hint text,
  provider text default 'osm',
  is_demo boolean not null default false,
  external_url text,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_saved_places_user on public.saved_places(user_id);

-- ----------------------------------------------------------------------------
-- 10. TRIP INVITATIONS
-- ----------------------------------------------------------------------------
create table if not exists public.trip_invitations (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  invited_email text not null,
  invited_by uuid references public.profiles(id) on delete set null,
  token text unique not null default encode(gen_random_bytes(16), 'hex'),
  role text not null default 'member' check (role in ('editor','member','viewer')),
  status text not null default 'pending' check (status in ('pending','accepted','declined','expired')),
  expires_at timestamptz not null default (now() + interval '14 days'),
  created_at timestamptz not null default now()
);

create index if not exists idx_invitations_token on public.trip_invitations(token);

-- ----------------------------------------------------------------------------
-- 11. LOCATION UPDATES (opt-in real-time GPS tracking — minimal retention)
-- ----------------------------------------------------------------------------
create table if not exists public.location_updates (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  member_id uuid not null references public.trip_members(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  lat double precision not null,
  lng double precision not null,
  accuracy_meters numeric(8,2),
  speed_kmh numeric(6,2),
  heading numeric(6,2),
  status text not null default 'active' check (status in ('active','paused','stopped')),
  updated_at timestamptz not null default now()
);

create index if not exists idx_location_updates_trip on public.location_updates(trip_id, updated_at desc);

-- ----------------------------------------------------------------------------
-- 12. NOTIFICATIONS
-- ----------------------------------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  trip_id uuid references public.trips(id) on delete cascade,
  type text not null default 'info' check (type in ('invite','expense','settlement','route','gps','ai','info')),
  title text not null,
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user on public.notifications(user_id, is_read);

-- ----------------------------------------------------------------------------
-- ROW LEVEL SECURITY HELPERS
-- ----------------------------------------------------------------------------
create or replace function public.is_trip_member(p_trip_id uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.trips t
    where t.id = p_trip_id and t.owner_id = auth.uid()
  ) or exists (
    select 1 from public.trip_members tm
    where tm.trip_id = p_trip_id
      and tm.user_id = auth.uid()
      and tm.status = 'accepted'
  );
$$;

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.trips enable row level security;
alter table public.trip_members enable row level security;
alter table public.destinations enable row level security;
alter table public.trip_routes enable row level security;
alter table public.vehicles enable row level security;
alter table public.expenses enable row level security;
alter table public.expense_participants enable row level security;
alter table public.settlements enable row level security;
alter table public.saved_places enable row level security;
alter table public.trip_invitations enable row level security;
alter table public.location_updates enable row level security;
alter table public.notifications enable row level security;

-- Profiles policies
create policy "Users can view own profile" on public.profiles
  for select using (id = auth.uid());
create policy "Users can update own profile" on public.profiles
  for update using (id = auth.uid());
create policy "Users can insert own profile" on public.profiles
  for insert with check (id = auth.uid());

-- Trips policies
create policy "Members can read trips" on public.trips
  for select using (public.is_trip_member(id));
create policy "Authenticated users create own trips" on public.trips
  for insert with check (owner_id = auth.uid());
create policy "Owners can update trips" on public.trips
  for update using (owner_id = auth.uid());
create policy "Owners can delete trips" on public.trips
  for delete using (owner_id = auth.uid());

-- Trip members policies
create policy "Members can view roster" on public.trip_members
  for select using (public.is_trip_member(trip_id));
create policy "Trip members can manage roster" on public.trip_members
  for all using (public.is_trip_member(trip_id));

-- Destinations policies
create policy "Members manage destinations" on public.destinations
  for all using (public.is_trip_member(trip_id));

-- Trip routes policies
create policy "Members manage routes" on public.trip_routes
  for all using (public.is_trip_member(trip_id));

-- Vehicles policies
create policy "Owners or members read vehicles" on public.vehicles
  for select using (owner_id = auth.uid() or (trip_id is not null and public.is_trip_member(trip_id)));
create policy "Owners manage vehicles" on public.vehicles
  for all using (owner_id = auth.uid());

-- Expenses policies
create policy "Members manage expenses" on public.expenses
  for all using (public.is_trip_member(trip_id));

-- Expense participants policies
create policy "Members manage expense participants" on public.expense_participants
  for all using (
    exists (
      select 1 from public.expenses e
      where e.id = expense_id and public.is_trip_member(e.trip_id)
    )
  );

-- Settlements policies
create policy "Members manage settlements" on public.settlements
  for all using (public.is_trip_member(trip_id));

-- Saved places policies
create policy "Users manage own saved places" on public.saved_places
  for all using (user_id = auth.uid());

-- Invitations policies
create policy "Members manage invitations" on public.trip_invitations
  for all using (public.is_trip_member(trip_id));

-- Location updates policies (opt-in sharing strictly scoped to trip members)
create policy "Members view trip locations" on public.location_updates
  for select using (public.is_trip_member(trip_id));
create policy "Users publish own location" on public.location_updates
  for insert with check (user_id = auth.uid() and public.is_trip_member(trip_id));
create policy "Users update own location" on public.location_updates
  for update using (user_id = auth.uid());
create policy "Users delete own location" on public.location_updates
  for delete using (user_id = auth.uid());

-- Notifications policies
create policy "Users manage own notifications" on public.notifications
  for all using (user_id = auth.uid());

-- Auto-create profile on Supabase signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Enable Supabase Realtime on collaborative tables
alter publication supabase_realtime add table public.expenses;
alter publication supabase_realtime add table public.expense_participants;
alter publication supabase_realtime add table public.settlements;
alter publication supabase_realtime add table public.trip_members;
alter publication supabase_realtime add table public.location_updates;
alter publication supabase_realtime add table public.notifications;
