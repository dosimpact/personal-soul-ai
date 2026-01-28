import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  BeforeUpdate,
  VersionColumn,
} from "typeorm";
import {
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  IsDateString,
} from "class-validator";

@Entity("summary_youtube_video_script_v2")
export class SummaryYoutubeVideoScriptV2 {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: "timestamptz", default: () => "CURRENT_TIMESTAMP" })
  created_at: Date;

  @UpdateDateColumn({ type: "timestamptz", default: () => "CURRENT_TIMESTAMP" })
  updated_at: Date;

  @VersionColumn()
  @IsNumber()
  version: number;

  @Column({ type: "varchar", length: 20, nullable: false })
  @Index()
  @IsString()
  video_id: string;

  @Column({ type: "text", nullable: true })
  @IsOptional()
  @IsString()
  title: string;

  @Column({ type: "text", nullable: true })
  @IsOptional()
  @IsUrl()
  url: string;

  @Column({ type: "text", nullable: true })
  @IsOptional()
  @IsString()
  description: string;

  @Column({ type: "text", nullable: true })
  @IsOptional()
  @IsUrl()
  channel_url: string;

  @Column({ type: "timestamptz", nullable: true })
  @IsOptional()
  @IsDateString()
  upload_date: Date;

  @Column({ type: "int", nullable: true })
  @IsOptional()
  @IsNumber()
  duration: number;

  @Column({ type: "bigint", nullable: true })
  @IsOptional()
  @IsNumber()
  view_count: number;

  @Column({ type: "varchar", length: 50, nullable: false })
  @IsString()
  prompt_type: string;

  @Column({ type: "varchar", length: 5, nullable: false })
  @IsString()
  language_code: string;

  @Column({ type: "text", nullable: true })
  @IsOptional()
  @IsString()
  summary: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  @IsOptional()
  @IsString()
  prompt_version: string;

  @Column({ type: "varchar", length: 32, nullable: true })
  @IsOptional()
  @IsString()
  model: string;

  @BeforeUpdate()
  updateVersion() {
    this.version += 1;
  }
}
