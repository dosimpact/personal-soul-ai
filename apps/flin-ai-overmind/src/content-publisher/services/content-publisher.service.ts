import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { NotionPublisherService } from "../../publisher/notion-publisher/notion-publisher.service";
import { GhostPublisherService } from "../../publisher/ghost-publisher/ghost-publisher.service";
import { SummaryYoutubeVideoScriptV2Repository } from "../../youtube-summarizer-v2/repositories";
import { SummaryYoutubeVideoScriptV2 } from "../../youtube-summarizer-v2/entities";
import { PublishSummaryContentDto } from "../dto/publish-content.dto";
import { PublishedContentResponse } from "../interfaces/published-content.interface";
import { getRandomEmoji } from "src/common/utils/getRandomeEmoji";

type SummaryItem =
  | {
      type: "summary_3line";
      text: string;
    }
  | {
      type: "summary_title";
      text: string;
    }
  | {
      type: "heading";
      text: string;
    }
  | {
      type: "paragraph";
      text: string;
      timestamp?: string;
    }
  | {
      type: "question";
      text: string;
    }
  | {
      type: "answer";
      text: string;
    }
  | {
      type: "tag";
      level1: string;
      level2: string | null;
    };

type SummaryOutput = SummaryItem[];

@Injectable()
export class ContentPublisherService {
  constructor(
    private readonly notionPublisherService: NotionPublisherService,
    private readonly ghostPublisherService: GhostPublisherService,
    private readonly summaryV2Repository: SummaryYoutubeVideoScriptV2Repository
  ) {}

  async publishSummaryContent(
    publishSummaryContentDto: PublishSummaryContentDto
  ): Promise<PublishedContentResponse> {
    const {
      usingPropertyVideoId = false,
      usingPropertyPromptVersion = false,
      usingPropertyChannelUrl = false,
      usingPropertyDuration = false,
      usingPropertyViewCount = false,
      usingPropertyCategory = false,
      usingPropertyRoleTags = true, // 주요 대상 카테고리
      usingPropertyCategoryTags = true, // 영상 주제 카테고리
    } = publishSummaryContentDto;

    // parse
    publishSummaryContentDto.promptVersionCode = String(
      publishSummaryContentDto.promptVersionCode
    ).trim();

    try {
      // 1. V2에서 요약 데이터 조회 (promptVersionCode 포함)
      // V2에서는 prompt_type별로 여러 레코드가 있을 수 있으므로 모든 레코드를 조회
      const summaryRecords = await this.summaryV2Repository.findByVideoId(
        publishSummaryContentDto.videoId
      );

      // prompt_version으로 필터링
      const filteredRecords = summaryRecords.filter(
        (record) =>
          record.prompt_version === publishSummaryContentDto.promptVersionCode
      );

      if (!filteredRecords || filteredRecords.length === 0) {
        throw new NotFoundException(
          `해당 video_id(${publishSummaryContentDto.videoId})와 prompt_version_code(${publishSummaryContentDto.promptVersionCode})의 요약 데이터를 찾을 수 없습니다.`
        );
      }

      // 첫 번째 레코드를 기본 데이터로 사용 (title, channel_url 등은 모든 레코드에서 동일)
      const baseRecord = filteredRecords[0];

      // 2. 요약 데이터를 마크다운으로 변환
      let content = "";

      content = this.generateSummaryMarkdownVersionMVP(
        filteredRecords,
        publishSummaryContentDto?.summaryTypes
      );

      // 3. Notion 페이지 생성
      const notionResponse = await this.notionPublisherService.createPage({
        notionApiKey: publishSummaryContentDto.notionApiKey,
        databaseId: publishSummaryContentDto.databaseId,
        title:
          baseRecord.title ||
          `YouTube Video: ${publishSummaryContentDto.videoId}`,
        content: content,
        icon: publishSummaryContentDto?.icon ?? getRandomEmoji("all"),
        properties: {
          ...(usingPropertyCategory
            ? {
                분류: {
                  multi_select: publishSummaryContentDto.tags?.map((tag) => ({
                    name: tag,
                  })) || [{ name: "YouTube" }],
                },
              }
            : {}),
          ...(usingPropertyVideoId
            ? {
                "Video ID": {
                  rich_text: [
                    {
                      text: {
                        content: publishSummaryContentDto.videoId,
                      },
                    },
                  ],
                },
              }
            : {}),
          ...(usingPropertyPromptVersion
            ? {
                "Prompt Version": {
                  rich_text: [
                    {
                      text: {
                        content: publishSummaryContentDto.promptVersionCode,
                      },
                    },
                  ],
                },
              }
            : {}),
          ...(usingPropertyChannelUrl && baseRecord.channel_url
            ? {
                "Channel URL": {
                  url: baseRecord.channel_url,
                },
              }
            : {}),
          ...(usingPropertyDuration && baseRecord.duration
            ? {
                Duration: {
                  number: baseRecord.duration,
                },
              }
            : {}),
          ...(usingPropertyViewCount && baseRecord.view_count
            ? {
                "View Count": {
                  number: baseRecord.view_count,
                },
              }
            : {}),
          // V2 구조에서는 태그 정보가 summary 필드 내부에 JSON으로 저장될 수 있음
          // 필요시 추가 파싱 로직 구현 가능
        },
      });

      return {
        success: true,
        videoId: publishSummaryContentDto.videoId,
        notionPageId: notionResponse.id,
        notionPageUrl: notionResponse.url,
        title:
          baseRecord.title ||
          `YouTube Video: ${publishSummaryContentDto.videoId}`,
        message: "요약 콘텐츠가 성공적으로 Notion에 퍼블리싱되었습니다.",
      };
    } catch (error) {
      throw new BadRequestException(
        `요약 콘텐츠 퍼블리싱 실패: ${(error as Error).message}`
      );
    }
  }

  /**
   * V2 구조에 맞게 요약 데이터를 마크다운으로 변환
   * @param summaryRecords V2 요약 레코드 배열 (prompt_type별로 분리됨)
   * @param summaryTypes 선택적으로 포함할 요약 타입 배열
   */
  private generateSummaryMarkdownVersionMVP(
    summaryRecords: SummaryYoutubeVideoScriptV2[],
    summaryTypes?: string[]
  ): string {
    let content = "";

    if (summaryRecords.length === 0) {
      return content;
    }

    // 1. YouTube 비디오 임베드 추가
    const videoUrl = `https://www.youtube.com/watch?v=${summaryRecords[0].video_id}`;
    content += `[youtube](${videoUrl})\n\n`;

    // summaryTypes가 없거나 빈 배열인 경우 모든 요약 정보를 퍼블리싱
    const shouldIncludeAll = !summaryTypes || summaryTypes.length === 0;

    // 2. prompt_type별로 요약 데이터 처리
    const summaryMap = new Map<string, SummaryYoutubeVideoScriptV2>();
    summaryRecords.forEach((record) => {
      if (record.prompt_type && record.summary) {
        summaryMap.set(record.prompt_type, record);
      }
    });

    // 3. 3줄 요약 (summary_3line_ko)
    const summary3Line = summaryMap.get("summary_3line_ko");
    if (
      summary3Line &&
      (shouldIncludeAll || summaryTypes?.includes("summary_3line_ko"))
    ) {
      content += `## [💬 핵심 요약]\n\n${this.parseSummaryContent(summary3Line.summary, "summary_3line")}\n\n`;
    }

    // 4. QnA (summary_qna_ko)
    const summaryQna = summaryMap.get("summary_qna_ko");
    if (
      summaryQna &&
      (shouldIncludeAll || summaryTypes?.includes("summary_qna_ko"))
    ) {
      if (content && !content.endsWith("---\n\n")) {
        content += "---\n\n";
      }
      content += `## [👓 사고의 확장을 위한 Q&A]\n\n${this.parseSummaryContent(summaryQna.summary, "summary_qna")}\n\n`;
    }

    // 5. 아티클 요약 (summary_article_ko)
    const summaryArticle = summaryMap.get("summary_article_ko");
    if (
      summaryArticle &&
      (shouldIncludeAll || summaryTypes?.includes("summary_article_ko"))
    ) {
      if (content && !content.endsWith("---\n\n")) {
        content += "---\n\n";
      }
      content += `${this.parseSummaryContent(summaryArticle.summary, "summary_article")}\n\n`;
    }

    return content;
  }

  private parseSummaryContent(content: string, type: string): string {
    try {
      // JSON 파싱 시도
      const jsonData = JSON.parse(content) as SummaryOutput;

      switch (type) {
        case "summary_3line":
          return this.parseSummary3Line(jsonData);
        case "summary_qna":
          return this.parseSummaryQnA(jsonData);
        case "summary_article":
          return this.parseSummaryArticle(jsonData);
        case "summary_role_tags":
          return this.parseSummaryRoleTags(jsonData);
        case "summary_tags":
          return this.parseSummaryTags(jsonData);
        default:
          return content;
      }
    } catch (error) {
      // JSON 파싱 실패 시 원본 반환
      console.warn("JSON 파싱 실패, 원본 텍스트 사용:", error);
      return content;
    }
  }

  private parseSummary3Line(jsonData: SummaryOutput): string {
    try {
      if (Array.isArray(jsonData)) {
        let markdownContent = "";
        for (const item of jsonData) {
          if (item.type === "summary_3line" && item.text) {
            markdownContent += `[callout:🔥]${item.text}\n\n[/callout]\n\n`;
          }
        }

        return markdownContent.trim();
      }
      return JSON.stringify(jsonData);
    } catch (error) {
      console.warn("3줄 요약 파싱 실패:", error);
      return JSON.stringify(jsonData);
    }
  }

  private parseSummaryQnA(jsonData: SummaryOutput): string {
    try {
      if (Array.isArray(jsonData)) {
        let markdownContent = "";
        let questionCount = 0;

        for (const item of jsonData) {
          if (item.type === "question") {
            questionCount++;
            markdownContent += `### Q${questionCount}. ${item.text}\n\n`;
          } else if (item.type === "answer") {
            markdownContent += `A${questionCount}. ${item.text}\n\n`;
          }
        }

        return markdownContent.trim();
      }
      return JSON.stringify(jsonData);
    } catch (error) {
      console.warn("QnA 파싱 실패:", error);
      return JSON.stringify(jsonData);
    }
  }

  private parseSummaryArticle(jsonData: SummaryOutput): string {
    try {
      if (Array.isArray(jsonData)) {
        let markdownContent = "";

        for (const item of jsonData) {
          switch (item.type) {
            case "summary_title":
              markdownContent += `## [📄 아티클]${item.text}\n\n`;
              break;
            case "heading":
              markdownContent += `### ${item.text}\n\n`;
              break;
            case "paragraph":
              // bold 표시를 형광펜으로 변경 (**text** → ==text==)
              const formattedText = item.text.replace(
                /\*\*(.*?)\*\*/g,
                "==$1=="
              );

              markdownContent += `${formattedText}`;
              if (item.timestamp) {
                markdownContent += `(⏰ ${item.timestamp})`;
              }
              markdownContent += "\n\n";
              break;
          }
        }

        return markdownContent.trim();
      }
      return JSON.stringify(jsonData);
    } catch (error) {
      console.warn("아티클 요약 파싱 실패:", error);
      return JSON.stringify(jsonData);
    }
  }

  private parseSummaryRoleTags(jsonData: SummaryOutput): string {
    try {
      if (Array.isArray(jsonData)) {
        let markdownContent = "";
        for (const item of jsonData) {
          if (item.type === "tag") {
            // level1과 level2를 붉은 색상으로 표시
            const level1Tag = `[color:red]${item.level1}[/color]`;
            const level2Tag = item.level2
              ? ` [color:red]${item.level2}[/color]`
              : "";
            markdownContent += `${level1Tag} ${level2Tag} `;
          }
        }

        markdownContent += "\n\n";

        return markdownContent.trim();
      }
      return JSON.stringify(jsonData);
    } catch (error) {
      console.warn("역할 태그 파싱 실패:", error);
      return JSON.stringify(jsonData);
    }
  }

  private parseSummaryTags(jsonData: SummaryOutput): string {
    try {
      if (Array.isArray(jsonData)) {
        let markdownContent = "";
        for (const item of jsonData) {
          if (item.type === "tag") {
            // level1과 level2를 붉은 색상으로 표시
            const level1Tag = `[color:red]${item.level1}[/color]`;
            const level2Tag = item.level2
              ? ` [color:red]${item.level2}[/color]`
              : "";
            markdownContent += `${level1Tag} ${level2Tag} `;
          }
        }

        markdownContent += "\n\n";

        return markdownContent.trim();
      }
      return JSON.stringify(jsonData);
    } catch (error) {
      console.warn("태그 파싱 실패:", error);
      return JSON.stringify(jsonData);
    }
  }

  // 태그 데이터를 Notion multi_select 형식으로 변환하는 함수
  private parseTagsForNotionMultiSelect(
    tagsJsonString: string
  ): Array<{ name: string }> {
    try {
      const tagsData = JSON.parse(tagsJsonString) as SummaryOutput;
      const multiSelectTags: Array<{ name: string }> = [];

      if (Array.isArray(tagsData)) {
        for (const item of tagsData) {
          if (item.type === "tag") {
            // level1 추가
            multiSelectTags.push({ name: item.level1 });

            // level2가 있으면 추가
            if (item.level2) {
              multiSelectTags.push({ name: item.level2 });
            }
          }
        }
      }

      return multiSelectTags;
    } catch (error) {
      console.warn("태그 multi_select 파싱 실패:", error);
      return [];
    }
  }
}
