import {
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

export class BaseEntity {
  // ID auto increment
  @PrimaryGeneratedColumn()
  id: number;

  // DB Version Column
  @Column({ type: "int", default: 1 })
  version: number;

  // Created At
  @CreateDateColumn({ type: "timestamptz", default: () => "CURRENT_TIMESTAMP" })
  created_at: Date;

  // Updated At
  @UpdateDateColumn({ type: "timestamptz", default: () => "CURRENT_TIMESTAMP" })
  updated_at: Date;

  // Deleted At
}
