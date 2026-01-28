CREATE TABLE IF NOT EXISTS public."ai_agent" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    name VARCHAR(20) NOT NULL,
    gender VARCHAR(20) NOT NULL,
    intro TEXT, -- Visible to other users
    opening TEXT, -- Opening message
    image_url VARCHAR(255),
    persona_prompt TEXT,
    persona_purpose JSON,
    persona_main_topic_list JSON,
    persona_subtopic_list JSON,
    personality_sentence_patterns JSON,
    personality_gender VARCHAR(20),
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    deleted_at timestamp with time zone NULL
);

alter table public."ai_agent" enable row level security; 

create policy "Enable read access for all users" on public."ai_agent" as PERMISSIVE
  for select to public using (true);

create policy "Enable insert for authenticated users only" on public."ai_agent" as PERMISSIVE
  for insert to authenticated with check (true);

create policy "Enable update for authenticated users only" on public."ai_agent" as PERMISSIVE
  for update to authenticated with check (true);



DO $$ BEGIN
    ALTER TABLE public."ai_agent" ADD CONSTRAINT "ai_agent_user_id_profiles_id_fk" 
    FOREIGN KEY ("user_id") REFERENCES public.profiles(id) ON DELETE NO ACTION ON UPDATE NO ACTION;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$; 


ALTER TABLE public."chat" ADD COLUMN ai_agent_id uuid NULL; 

DO $$ BEGIN
    ALTER TABLE public."chat" ADD CONSTRAINT "chat_ai_agent_id_ai_agent_id_fk" 
    FOREIGN KEY ("ai_agent_id") REFERENCES public.ai_agent(id) ON DELETE NO ACTION ON UPDATE NO ACTION;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$; 

CREATE INDEX idx_chat_ai_agent_id ON public."chat" (ai_agent_id);
