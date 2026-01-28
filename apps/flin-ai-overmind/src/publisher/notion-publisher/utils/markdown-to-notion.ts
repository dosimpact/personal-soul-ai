import { NotionBlock } from "../interfaces/notion-page.interface";

// 인라인 포맷팅을 처리하는 함수
function parseInlineFormatting(text: string): Array<{
  type: "text";
  text: { content: string; link?: { url: string } };
  annotations?: {
    bold?: boolean;
    italic?: boolean;
    strikethrough?: boolean;
    underline?: boolean;
    code?: boolean;
    color?: string;
  };
}> {
  if (!text) {
    return [{ type: "text", text: { content: " " } }];
  }

  const richTextArray: Array<{
    type: "text";
    text: { content: string; link?: { url: string } };
    annotations?: {
      bold?: boolean;
      italic?: boolean;
      strikethrough?: boolean;
      underline?: boolean;
      code?: boolean;
      color?: string;
    };
  }> = [];

  // 모든 포맷팅 패턴을 찾아서 정렬
  const patterns: Array<{
    type: string;
    match: RegExpExecArray;
    priority: number;
  }> = [];

  // 색상 태그 처리 ([color:red]텍스트[/color])
  const colorRegex = /\[color:(\w+)\](.*?)\[\/color\]/g;
  let colorMatch: RegExpExecArray | null;
  while (true) {
    colorMatch = colorRegex.exec(text);
    if (colorMatch === null) break;
    patterns.push({
      type: "color",
      match: colorMatch,
      priority: 1,
    });
  }

  // 하이라이트 처리 (==text==)
  const highlightRegex = /==(.*?)==/g;
  let highlightMatch: RegExpExecArray | null;
  while (true) {
    highlightMatch = highlightRegex.exec(text);
    if (highlightMatch === null) break;
    patterns.push({
      type: "highlight",
      match: highlightMatch,
      priority: 2,
    });
  }

  // 굵은 텍스트 처리 (**text** 또는 __text__)
  const boldRegex = /\*\*([^*]+)\*\*|__([^_]+)__/g;
  let boldMatch: RegExpExecArray | null;
  while (true) {
    boldMatch = boldRegex.exec(text);
    if (boldMatch === null) break;
    patterns.push({
      type: "bold",
      match: boldMatch,
      priority: 3,
    });
  }

  // 기울임 텍스트 처리 (*text* 또는 _text_)
  const italicRegex = /\*(.*?)\*|_(.*?)_/g;
  let italicMatch: RegExpExecArray | null;
  while (true) {
    italicMatch = italicRegex.exec(text);
    if (italicMatch === null) break;
    patterns.push({
      type: "italic",
      match: italicMatch,
      priority: 4,
    });
  }

  // 취소선 처리 (~~text~~)
  const strikethroughRegex = /~~(.*?)~~/g;
  let strikethroughMatch: RegExpExecArray | null;
  while (true) {
    strikethroughMatch = strikethroughRegex.exec(text);
    if (strikethroughMatch === null) break;
    patterns.push({
      type: "strikethrough",
      match: strikethroughMatch,
      priority: 5,
    });
  }

  // 인라인 코드 처리 (`code`)
  const codeRegex = /`([^`]+)`/g;
  let codeMatch: RegExpExecArray | null;
  while (true) {
    codeMatch = codeRegex.exec(text);
    if (codeMatch === null) break;
    patterns.push({
      type: "code",
      match: codeMatch,
      priority: 6,
    });
  }

  // 시작 위치로 정렬
  patterns.sort((a, b) => a.match.index - b.match.index);

  let lastIndex = 0;

  for (const pattern of patterns) {
    const { type, match } = pattern;
    const startIndex = match.index;
    const endIndex = startIndex + match[0].length;

    // 겹치는 패턴이 있으면 건너뛰기
    if (startIndex < lastIndex) {
      continue;
    }

    // 패턴 앞의 일반 텍스트
    if (startIndex > lastIndex) {
      const plainText = text.slice(lastIndex, startIndex);
      if (plainText) {
        richTextArray.push({
          type: "text",
          text: { content: plainText },
        });
      }
    }

    // 패턴에 따른 처리
    let content: string;
    const annotations: {
      bold?: boolean;
      italic?: boolean;
      strikethrough?: boolean;
      underline?: boolean;
      code?: boolean;
      color?: string;
    } = {};

    switch (type) {
      case "color":
        content = match[2];
        annotations.color = match[1] === "red" ? "red" : match[1];
        break;
      case "highlight":
        content = match[1];
        annotations.color = "orange_background";
        break;
      case "bold":
        content = match[1] || match[2];
        annotations.bold = true;
        break;
      case "italic":
        content = match[1] || match[2];
        annotations.italic = true;
        break;
      case "strikethrough":
        content = match[1];
        annotations.strikethrough = true;
        break;
      case "code":
        content = match[1];
        annotations.code = true;
        break;
      default:
        content = match[0];
    }

    // 중첩된 포맷팅이 있는 경우 재귀 처리
    if (type === "color" || type === "highlight") {
      const nestedFormatting = parseInlineFormatting(content);
      for (const item of nestedFormatting) {
        if (item.annotations) {
          Object.assign(item.annotations, annotations);
        } else {
          item.annotations = { ...annotations };
        }
      }
      richTextArray.push(...nestedFormatting);
    } else {
      richTextArray.push({
        type: "text",
        text: { content },
        annotations: { ...annotations },
      });
    }

    lastIndex = endIndex;
  }

  // 남은 텍스트 처리
  if (lastIndex < text.length) {
    const remainingText = text.slice(lastIndex);
    if (remainingText) {
      richTextArray.push({
        type: "text",
        text: { content: remainingText },
      });
    }
  }

  // 결과가 없으면 원본 텍스트 반환
  if (richTextArray.length === 0) {
    return [{ type: "text", text: { content: text } }];
  }

  return richTextArray;
}

export function markdownToNotionConverter(markdown: string): NotionBlock[] {
  const blocks: NotionBlock[] = [];

  // rich_text 배열을 정리하는 함수
  const cleanRichText = (
    richTextArray: Array<{
      type: "text";
      text: { content: string; link?: { url: string } };
      annotations?: {
        bold?: boolean;
        italic?: boolean;
        strikethrough?: boolean;
        underline?: boolean;
        code?: boolean;
        color?: string;
      };
    }>,
  ) => {
    const filtered = richTextArray.filter(
      (item) =>
        item &&
        item.type === "text" &&
        item.text &&
        item.text.content &&
        item.text.content.trim() !== "",
    );

    // 빈 배열인 경우 기본 텍스트 반환
    if (filtered.length === 0) {
      return [{ type: "text", text: { content: " " } }];
    }

    return filtered;
  };

  const lines = markdown.split("\n");

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (!line) {
      continue;
    }

    // Callout 블록 처리 ([callout:icon]내용[/callout] 형식)
    const calloutMatch = line.match(/^\[callout:([^\]]+)\](.*?)\[\/callout\]$/);
    if (calloutMatch) {
      const [, icon, content] = calloutMatch;
      // 제목 형식(##, ###) 제거하고 순수 텍스트만 추출
      const cleanContent = content.trim().replace(/^#+\s*/, "");
      const richText = cleanRichText(parseInlineFormatting(cleanContent));
      blocks.push({
        object: "block",
        type: "callout",
        callout: {
          rich_text: richText,
          icon: {
            type: "emoji",
            emoji: icon,
          },
        },
      });
      continue;
    }

    // 여러 줄 callout 블록 처리
    if (line.startsWith("[callout:")) {
      const calloutStartMatch = line.match(/^\[callout:([^\]]+)\](.*)$/);
      if (calloutStartMatch) {
        const [, icon, startContent] = calloutStartMatch;
        let fullContent = startContent;

        // 다음 라인들을 확인하여 callout 블록의 끝을 찾음
        i++;
        while (i < lines.length) {
          const nextLine = lines[i];
          if (nextLine.includes("[/callout]")) {
            const endMatch = nextLine.match(/^(.*?)\[\/callout\](.*)$/);
            if (endMatch) {
              fullContent += `\n${endMatch[1]}`;
              // callout 블록 이후의 텍스트가 있으면 별도로 처리
              if (endMatch[2].trim()) {
                // 남은 텍스트를 다시 처리하기 위해 현재 라인을 수정
                lines[i] = endMatch[2];
                i--; // 현재 라인을 다시 처리하도록 인덱스 조정
              }
              break;
            }
          } else {
            fullContent += `\n${nextLine}`;
          }
          i++;
        }

        // 제목 형식(##, ###) 제거하고 순수 텍스트만 추출
        const cleanContent = fullContent.trim().replace(/^#+\s*/, "");
        const richText = cleanRichText(parseInlineFormatting(cleanContent));
        blocks.push({
          object: "block",
          type: "callout",
          callout: {
            rich_text: richText,
            icon: {
              type: "emoji",
              emoji: icon,
            },
          },
        });
        continue;
      }
    }

    // 제목 처리
    if (line.startsWith("#")) {
      const level = line.match(/^#+/)?.[0].length || 1;
      const text = line.replace(/^#+\s*/, "");
      const richText = cleanRichText(parseInlineFormatting(text));

      if (level === 1) {
        blocks.push({
          object: "block",
          type: "heading_1",
          heading_1: {
            rich_text: richText,
          },
        });
      } else if (level === 2) {
        blocks.push({
          object: "block",
          type: "heading_2",
          heading_2: {
            rich_text: richText,
          },
        });
      } else {
        blocks.push({
          object: "block",
          type: "heading_3",
          heading_3: {
            rich_text: richText,
          },
        });
      }
      continue;
    }

    // 리스트 처리
    if (line.match(/^[-*]\s/)) {
      const text = line.replace(/^[-*]\s/, "");
      const richText = cleanRichText(parseInlineFormatting(text));
      blocks.push({
        object: "block",
        type: "bulleted_list_item",
        bulleted_list_item: {
          rich_text: richText,
        },
      });
      continue;
    }

    if (line.match(/^\d+\.\s/)) {
      const text = line.replace(/^\d+\.\s/, "");
      const richText = cleanRichText(parseInlineFormatting(text));
      blocks.push({
        object: "block",
        type: "numbered_list_item",
        numbered_list_item: {
          rich_text: richText,
        },
      });
      continue;
    }

    // 코드 블록 처리
    if (line.startsWith("```")) {
      const language = line.replace("```", "").trim();
      let codeContent = "";
      i++;

      while (i < lines.length && !lines[i].startsWith("```")) {
        codeContent += `${lines[i]}\n`;
        i++;
      }

      blocks.push({
        object: "block",
        type: "code",
        code: {
          rich_text: [{ type: "text", text: { content: codeContent.trim() } }],
          language: language || "plain text",
        },
      });
      continue;
    }

    // 인용구 처리
    if (line.startsWith(">")) {
      const text = line.replace(/^>\s*/, "");
      const richText = cleanRichText(parseInlineFormatting(text));
      blocks.push({
        object: "block",
        type: "quote",
        quote: {
          rich_text: richText,
        },
      });
      continue;
    }

    // YouTube 임베드 처리 ([youtube](url) 형식)
    const youtubeEmbedMatch = line.match(/^\[youtube\]\(([^)]+)\)$/);
    if (youtubeEmbedMatch) {
      const [, url] = youtubeEmbedMatch;
      blocks.push({
        object: "block",
        type: "video",
        video: {
          type: "external",
          external: {
            url: url,
          },
        },
      });
      continue;
    }

    // 링크 처리 ([text](url) 형식)
    const linkMatch = line.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, , url] = linkMatch;
      blocks.push({
        object: "block",
        type: "bookmark",
        bookmark: {
          url: url,
        },
      });
      continue;
    }

    // 구분선 처리
    if (line.match(/^[-*_]{3,}$/)) {
      blocks.push({
        object: "block",
        type: "divider",
        divider: {},
      });
      continue;
    }

    // 일반 텍스트 처리
    const richText = cleanRichText(parseInlineFormatting(line));
    blocks.push({
      object: "block",
      type: "paragraph",
      paragraph: {
        rich_text: richText,
      },
    });
  }

  return blocks;
}
