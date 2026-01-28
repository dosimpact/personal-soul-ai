export type CollectAndSaveResponse = {
  id: number;
  updated_at: string;
  version: number;
  created_at: string;

  title: string;
  title_ko_kr?: string | null;
  channel: string;
  channel_url: string;
  description: string;
  duration: number;
  upload_date: string;
  url: string;
  video_id: string;
  view_count: number;
  channel_follower_count: number;

  text_only_en: string;
  text_only_ko: string;

  vtt_en: string;
  vtt_ko: string;
};
