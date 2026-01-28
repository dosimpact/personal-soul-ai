import { BadRequestException, Injectable } from "@nestjs/common";
import { Client } from "@notionhq/client";
import { CreatePageDto } from "./dto/create-page.dto";
import {
  NotionPageProperties,
  NotionPageResponse,
} from "./interfaces/notion-page.interface";
import { markdownToNotionConverter } from "./utils/markdown-to-notion";

// Notion API 타입 정의
interface NotionDatabase {
  id: string;
  title?: Array<{ plain_text: string }>;
  url: string;
}

interface NotionSearchResponse {
  results: NotionDatabase[];
}

interface NotionPage {
  id: string;
  url: string;
  created_time: string;
  last_edited_time: string;
  properties: NotionPageProperties;
}

@Injectable()
export class NotionPublisherService {
  async getDatabaseList({ notionApiKey }: { notionApiKey: string }) {
    try {
      const notion = new (Client as any)({
        auth: notionApiKey,
      });

      const response = (await (notion.search as any)({
        filter: {
          property: "object",
          value: "database",
        },
      })) as NotionSearchResponse;

      return response.results.map((database: NotionDatabase) => ({
        id: database.id,
        title: database.title?.[0]?.plain_text || "Untitled",
        url: database.url,
      }));
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      throw new BadRequestException(
        `Notion 데이터베이스 목록 조회 실패: ${errorMessage}`,
      );
    }
  }

  async createPage(createPageDto: CreatePageDto): Promise<NotionPageResponse> {
    try {
      const notion = new (Client as any)({
        auth: createPageDto.notionApiKey,
      });

      // 마크다운을 Notion 블록으로 변환
      const blocks = markdownToNotionConverter(createPageDto.content);

      // 페이지 속성 구성
      const properties: NotionPageProperties = {
        title: {
          type: "title",
          title: [
            {
              type: "text",
              text: {
                content: createPageDto.title,
              },
            },
          ],
        },
        ...createPageDto.properties,
      };

      // 페이지 생성
      const response = (await (notion.pages.create as any)({
        parent: {
          database_id: createPageDto.databaseId,
        },
        properties,
        icon: createPageDto.icon
          ? {
              type: "emoji",
              emoji: createPageDto.icon,
            }
          : undefined,
        cover: createPageDto.coverImage
          ? {
              type: "external",
              external: {
                url: createPageDto.coverImage,
              },
            }
          : undefined,
      })) as NotionPage;

      // 블록 추가 (페이지 생성 후 별도로 추가)
      if (blocks.length > 0) {
        await (notion.blocks.children.append as any)({
          block_id: response.id,
          children: blocks,
        });
      }

      return {
        id: response.id,
        url: response.url,
        created_time: response.created_time,
        last_edited_time: response.last_edited_time,
        properties: response.properties,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      throw new BadRequestException(`Notion 페이지 생성 실패: ${errorMessage}`);
    }
  }
}
