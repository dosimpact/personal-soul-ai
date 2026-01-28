import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity("seed_data_youtube_channel")
export class SeedDataYoutubeChannel {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: "timestamptz", default: () => "CURRENT_TIMESTAMP" })
  created_at: Date;

  @UpdateDateColumn({ type: "timestamptz", default: () => "CURRENT_TIMESTAMP" })
  updated_at: Date;

  @Column({ type: "varchar", length: 255, nullable: false, unique: true })
  @Index()
  channel_url: string;

  @Column({ type: "boolean", default: true })
  is_active: boolean;

  @Column({ type: "timestamptz", nullable: true })
  last_video_collection_attempt?: Date;
}
