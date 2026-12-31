-- CallHomeService Supabase schema (paste in Supabase SQL Editor, run once)
create table if not exists services (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, name text not null, phone text not null,
  tagline text, icon text, sort_order int default 0,
  visible boolean default true, number_on boolean default true,
  created_at timestamptz default now()
);
create table if not exists zip_coverage (
  zip text primary key, created_at timestamptz default now()
);
create table if not exists guides (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, title text not null, service_slug text,
  body text, image_url text, published boolean default false,
  created_at timestamptz default now(), updated_at timestamptz default now()
);
create table if not exists site_settings (
  key text primary key, value text
);
create table if not exists call_clicks (
  id uuid primary key default gen_random_uuid(),
  service_slug text, page text, created_at timestamptz default now()
);
alter table services enable row level security;
alter table zip_coverage enable row level security;
alter table guides enable row level security;
alter table site_settings enable row level security;
alter table call_clicks enable row level security;
create policy "public read services" on services for select using (true);
create policy "public read zips" on zip_coverage for select using (true);
create policy "public read published guides" on guides for select using (published = true);
create policy "public read settings" on site_settings for select using (true);
create policy "public insert clicks" on call_clicks for insert with check (true);
create policy "admin all services" on services for all using (auth.role() = 'authenticated');
create policy "admin all zips" on zip_coverage for all using (auth.role() = 'authenticated');
create policy "admin all guides" on guides for all using (auth.role() = 'authenticated');
create policy "admin all settings" on site_settings for all using (auth.role() = 'authenticated');
create policy "admin read clicks" on call_clicks for select using (auth.role() = 'authenticated');
insert into services (slug,name,phone,sort_order) values
('appliance','Appliance Repair','888-560-3029',1),('electrical','Electrical','888-925-0361',2),
('hvac','HVAC','888-391-0143',3),('plumbing','Plumbing','888-861-2884',4),
('garage-door','Garage Door','888-714-0941',5),('gutters','Gutters','888-729-0842',6),
('remodeling','Bathroom & Kitchen Remodeling','888-884-4234',7),('roofing','Roofing','888-863-0629',8),
('tree-service','Tree Service','888-835-0252',9),('windows','Windows','888-353-0358',10)
on conflict (slug) do nothing;
