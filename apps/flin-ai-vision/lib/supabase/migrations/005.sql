-- topic table

CREATE TABLE IF NOT EXISTS public."topic" (
    id SERIAL NOT NULL,
    topic_content JSON NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    deleted_at timestamp with time zone NULL,
    CONSTRAINT "topic_pk" PRIMARY KEY(id)
);



alter table public."topic" enable row level security; 

create policy "Enable select for authenticated users only" on public.topic as PERMISSIVE
  for select to authenticated using (true);

create policy "Enable insert for authenticated users only" on public.topic as PERMISSIVE
  for insert to authenticated with check (true);

create policy "Enable update for authenticated users only" on public.topic as PERMISSIVE
  for update to authenticated with check (true);