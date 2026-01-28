-- rating table

CREATE TABLE IF NOT EXISTS public."rating" (
    chat_id uuid NOT NULL,
    user_id uuid NOT NULL,
    rating_score integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL, 
    CONSTRAINT "rating_chat_id_user_id_pk" PRIMARY KEY(chat_id, user_id)
);

DO $$ BEGIN
    ALTER TABLE public."rating"
    ADD CONSTRAINT "rating_user_id_profiles_id_fk"
    FOREIGN KEY ("user_id") REFERENCES public.profiles(id) ON DELETE NO ACTION ON UPDATE NO ACTION;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$; 


DO $$ BEGIN
    ALTER TABLE public."rating" ADD CONSTRAINT "rating_chat_id_chat_id_fk" 
    FOREIGN KEY ("chat_id") REFERENCES public."chat"("id") 
    ON DELETE no action ON UPDATE no action;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;


alter table public."rating" enable row level security; 

create policy "Enable select for authenticated users only" on public.rating as PERMISSIVE
  for select to authenticated using (true);

create policy "Enable insert for authenticated users only" on public.rating as PERMISSIVE
  for insert to authenticated with check (true);

create policy "Enable update for authenticated users only" on public.rating as PERMISSIVE
  for update to authenticated with check (true);