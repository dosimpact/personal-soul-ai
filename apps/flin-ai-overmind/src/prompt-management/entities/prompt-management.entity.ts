import { BaseEntity } from "src/common/entity/base-entity";
import { Entity, Column } from "typeorm";

export enum PromptType {
  summary3line = "summary3line",
  summaryArticle = "summaryArticle",
  summaryQnA = "summaryQnA",
  summaryVideoTagRoles = "summaryVideoTagRoles",
  summaryVideoTagCategories = "summaryVideoTagCategories",
}

@Entity("prompt_management")
export class PromptManagement extends BaseEntity {
  @Column({ type: "varchar", length: 50, nullable: false })
  prompt_version: string;

  @Column({ type: "varchar", length: 64, nullable: true })
  prompt_type:
    | "summary3line"
    | "summaryArticle"
    | "summaryQnA"
    | "summaryVideoTagRoles"
    | "summaryVideoTagCategories"
    | (string & {});

  @Column({ type: "text", nullable: true })
  system_prompt: string;

  // TODO 아래 모두 지워야 한다.
  summary_3line_system_prompt?: string;
  summary_general_system_prompt?: string;
  summary_article_system_prompt?: string;
  summary_qna_system_prompt?: string;
}
