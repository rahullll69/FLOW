-- FLOW Database Schema (Supabase Postgres + pgvector + Storage + RLS)
-- Run this in Supabase Dashboard -> SQL Editor

create extension if not exists vector;

-- 1. Student Profiles
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  name text not null,
  branch text not null default 'B.Tech CSE',
  semester text not null default 'Sem 5',
  section text not null default 'CSE-5-A',
  xp integer not null default 0,
  streak integer not null default 0,
  readiness_score integer not null default 75,
  badge text not null default 'Rising Star',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are readable by everyone"
  on public.profiles for select using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);

-- 2. PYQs & Notes Library
create table if not exists public.library_items (
  id uuid default gen_random_uuid() primary key,
  slug text unique,
  kind text check (kind in ('pyq', 'note')) not null,
  code text not null,
  subject text not null,
  unit text not null,
  title text not null,
  years text[] default '{}',
  marks text,
  probability text,
  author text,
  pages integer not null default 1,
  verified boolean not null default false,
  excerpt text not null default '',
  key_points text[] default '{}',
  citation text not null default '',
  file_url text,
  uploaded_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

alter table public.library_items enable row level security;

create policy "Verified library items are readable by everyone"
  on public.library_items for select using (verified = true or auth.uid() = uploaded_by);

create policy "Authenticated users can upload notes/PYQs"
  on public.library_items for insert with check (auth.role() = 'authenticated');

-- 3. RAG Document Chunks (pgvector)
create table if not exists public.document_chunks (
  id bigserial primary key,
  library_item_id uuid references public.library_items(id) on delete cascade,
  subject text not null,
  unit text not null,
  content text not null,
  citation text not null,
  embedding vector(768),
  created_at timestamptz not null default now()
);

alter table public.document_chunks enable row level security;

create policy "Document chunks are readable by authenticated users"
  on public.document_chunks for select using (true);

-- Vector similarity search RPC for RAG Tutor
create or replace function public.match_document_chunks (
  query_embedding vector(768),
  match_count int default 5,
  filter_subject text default null
)
returns table (
  id bigint,
  content text,
  citation text,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    dc.id,
    dc.content,
    dc.citation,
    1 - (dc.embedding <=> query_embedding) as similarity
  from public.document_chunks dc
  where (filter_subject is null or dc.subject = filter_subject)
  order by dc.embedding <=> query_embedding
  limit match_count;
end;
$$;

-- 4. Quiz Attempts & Integrity Tracking
create table if not exists public.quiz_attempts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  difficulty text not null,
  score integer not null,
  total_questions integer not null,
  xp_earned integer not null,
  tab_switches integer not null default 0,
  flagged boolean generated always as (tab_switches >= 5) stored,
  created_at timestamptz not null default now()
);

alter table public.quiz_attempts enable row level security;

create policy "Users can view their own quiz attempts"
  on public.quiz_attempts for select using (auth.uid() = user_id);

create policy "Users can insert their own quiz attempts"
  on public.quiz_attempts for insert with check (auth.uid() = user_id);

-- 5. Community Posts (Realtime)
create table if not exists public.community_posts (
  id uuid default gen_random_uuid() primary key,
  channel text check (channel in ('general', 'doubts', 'notes', 'announcements')) not null,
  author_id uuid references public.profiles(id) on delete set null,
  author_name text not null,
  section text not null,
  content text not null,
  tags text[] default '{}',
  attachment text,
  is_ai_response boolean not null default false,
  is_pinned boolean not null default false,
  likes integer not null default 0,
  replies integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.community_posts enable row level security;

create policy "Community posts are readable by everyone"
  on public.community_posts for select using (true);

create policy "Authenticated users can create community posts"
  on public.community_posts for insert with check (auth.role() = 'authenticated');

-- 6. Storage Bucket for Raw PDFs / Handwritten Notes
insert into storage.buckets (id, name, public)
values ('study-materials', 'study-materials', true)
on conflict (id) do nothing;
