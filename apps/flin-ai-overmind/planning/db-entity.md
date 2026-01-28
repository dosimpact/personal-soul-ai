


-- public.seed_data_youtube_channel definition

-- Drop table

-- DROP TABLE public.seed_data_youtube_channel;

CREATE TABLE public.seed_data_youtube_channel (
	id serial4 NOT NULL,
	channel_url varchar(255) NOT NULL,
	is_active bool DEFAULT true NULL,
	created_at timestamptz DEFAULT CURRENT_TIMESTAMP NULL,
	updated_at timestamptz DEFAULT CURRENT_TIMESTAMP NULL,
	CONSTRAINT seed_data_youtube_channel_pkey PRIMARY KEY (id),
	CONSTRAINT unique_channel_url UNIQUE (channel_url)
);
CREATE INDEX idx_seed_data_youtube_channel_url ON public.seed_data_youtube_channel USING btree (channel_url);

-- Table Triggers

create trigger update_seed_data_youtube_channel_timestamp before
update
    on
    public.seed_data_youtube_channel for each row execute function update_modified_column();








-- public.seed_data_youtube_channel definition

-- Drop table

-- DROP TABLE public.seed_data_youtube_channel;

CREATE TABLE public.seed_data_youtube_channel (
	id serial4 NOT NULL,
	channel_url varchar(255) NOT NULL,
	is_active bool DEFAULT true NULL,
	created_at timestamptz DEFAULT CURRENT_TIMESTAMP NULL,
	updated_at timestamptz DEFAULT CURRENT_TIMESTAMP NULL,
	CONSTRAINT seed_data_youtube_channel_pkey PRIMARY KEY (id),
	CONSTRAINT unique_channel_url UNIQUE (channel_url)
);
CREATE INDEX idx_seed_data_youtube_channel_url ON public.seed_data_youtube_channel USING btree (channel_url);

-- Table Triggers

create trigger update_seed_data_youtube_channel_timestamp before
update
    on
    public.seed_data_youtube_channel for each row execute function update_modified_column();