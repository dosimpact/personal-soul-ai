import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity("raw_data_youtube_video_script")
export class RawDataYoutubeVideoScript {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: "timestamptz", default: () => "CURRENT_TIMESTAMP" })
  created_at: Date;

  @UpdateDateColumn({ type: "timestamptz", default: () => "CURRENT_TIMESTAMP" })
  updated_at: Date;

  @Column({ type: "int", default: 1 })
  version: number;

  @Column({ type: "text", nullable: true })
  text_only_ko: string;

  @Column({ type: "text", nullable: true })
  text_only_en: string;

  @Column({ type: "text", nullable: true })
  vtt_ko: string;

  @Column({ type: "text", nullable: true })
  vtt_en: string;

  @Column({ type: "varchar", length: 20, nullable: false })
  @Index()
  video_id: string;

  @Column({ type: "text", nullable: false })
  title: string;

  @Column({ type: "text", nullable: false })
  url: string;

  @Column({ type: "text", nullable: true })
  description: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  upload_date: string;

  @Column({ type: "int", nullable: true })
  duration: number;

  @Column({ type: "int", nullable: true })
  view_count: number;

  @Column({ type: "varchar", length: 255, nullable: false })
  channel_url: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  channel: string | null;

  @Column({ type: "varchar", length: 100, nullable: true })
  channel_id: string | null;

  @Column({ type: "int", nullable: true })
  channel_follower_count: number | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  uploader_url: string | null;
}
