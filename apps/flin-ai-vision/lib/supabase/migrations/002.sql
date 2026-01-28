CREATE TABLE IF NOT EXISTS public."chat" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    deleted_at timestamp with time zone NULL,
    messages json NOT NULL,
    user_id uuid NOT NULL
);

DO $$ BEGIN
    ALTER TABLE public.chat
    ADD CONSTRAINT "chat_user_id_profiles_id_fk"
    FOREIGN KEY ("user_id") REFERENCES public.profiles(id) ON DELETE NO ACTION ON UPDATE NO ACTION;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$; 

alter table public."chat" enable row level security; 

create policy "Enable users to view their own data only" on public.chat as PERMISSIVE
  for select using ((select auth.uid()) = user_id);

create policy "Users can insert their own chat." on public.chat as PERMISSIVE
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Users can update own chat." on public.chat as PERMISSIVE
  for update using ((select auth.uid()) = user_id);

-- message table

CREATE TABLE IF NOT EXISTS public."message" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    chat_id uuid NOT NULL,
    role varchar NOT NULL,
    content json NULL,
    parts json NOT NULL,
    annotations json NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

alter table public."message" enable row level security; 

create policy "Enable select for authenticated users only" on public.message as PERMISSIVE
  for select to authenticated using (true);

create policy "Enable insert for authenticated users only" on public.message as PERMISSIVE
  for insert to authenticated with check (true);

create policy "Enable update for authenticated users only" on public.message as PERMISSIVE
  for update to authenticated with check (true);

-- vote table

CREATE TABLE IF NOT EXISTS public."vote" (
    chat_id uuid NOT NULL,
    message_id uuid NOT NULL,
    is_upvoted boolean NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL, 
    CONSTRAINT "vote_chat_id_message_id_pk" PRIMARY KEY(chat_id, message_id)
);

alter table public."vote" enable row level security; 

create policy "Enable select for authenticated users only" on public.vote as PERMISSIVE
  for select to authenticated using (true);

create policy "Enable insert for authenticated users only" on public.vote as PERMISSIVE
  for insert to authenticated with check (true);

create policy "Enable update for authenticated users only" on public.vote as PERMISSIVE
  for update to authenticated with check (true);

-- 

ALTER TABLE public."chat" ADD COLUMN title text NOT NULL;

DO $$ BEGIN
    ALTER TABLE public."message" ADD CONSTRAINT "message_chat_id_chat_id_fk" 
    FOREIGN KEY ("chat_id") REFERENCES public."chat"("id") 
    ON DELETE no action ON UPDATE no action;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public."vote" ADD CONSTRAINT "vote_chat_id_chat_id_fk" 
    FOREIGN KEY ("chat_id") REFERENCES public."chat"("id") 
    ON DELETE no action ON UPDATE no action;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE public."vote" ADD CONSTRAINT "vote_message_id_message_id_fk" 
    FOREIGN KEY ("message_id") REFERENCES public."message"("id") 
    ON DELETE no action ON UPDATE no action;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;


ALTER TABLE public."chat" DROP COLUMN IF EXISTS "messages"; 