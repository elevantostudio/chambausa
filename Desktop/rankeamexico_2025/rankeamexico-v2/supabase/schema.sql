-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Categories Table (State x Topic Matrix)
create table public.categories (
  id uuid not null default uuid_generate_v4(),
  name text not null,
  slug text not null,
  type text not null check (type in ('state', 'topic')), -- 'state' or 'topic'
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  constraint categories_pkey primary key (id),
  constraint categories_slug_key unique (slug),
  constraint categories_name_type_key unique (name, type)
);

-- 2. Posts Table
create table public.posts (
  id uuid not null default uuid_generate_v4(),
  original_id integer, -- ID from WordPress
  title text not null,
  slug text not null,
  old_slug text, -- For reference
  content text, -- HTML content
  excerpt text,
  featured_image text,
  status text default 'published' check (status in ('published', 'draft', 'archived')),
  published_at timestamp with time zone default timezone('utc'::text, now()),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  constraint posts_pkey primary key (id),
  constraint posts_slug_key unique (slug)
);

-- 3. Post Categories (Many-to-Many)
create table public.post_categories (
  post_id uuid not null references public.posts(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  primary key (post_id, category_id)
);

-- 4. Redirects Table (SEO Preservation)
create table public.redirects (
  id uuid not null default uuid_generate_v4(),
  source_path text not null,
  target_path text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  constraint redirects_pkey primary key (id),
  constraint redirects_source_key unique (source_path)
);

-- RLS Policies (Security)
alter table public.categories enable row level security;
alter table public.posts enable row level security;
alter table public.post_categories enable row level security;
alter table public.redirects enable row level security;

-- Public Read Access
create policy "Public categories are viewable by everyone." on public.categories for select using (true);
create policy "Public posts are viewable by everyone." on public.posts for select using (status = 'published');
create policy "Public post_categories are viewable by everyone." on public.post_categories for select using (true);
create policy "Public redirects are viewable by everyone." on public.redirects for select using (true);

-- Service Role Write Access (Implicit, but good to document)
-- The service_role key will bypass RLS, so we don't strictly need insert policies for the migration script if we use that key.
