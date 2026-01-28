import type { ReactNode, JSX } from "react";

interface TransProps {
  children: string;
  className?: string;
}

/**
 * HTML 태그를 파싱하여 렌더링하는 컴포넌트
 *
 * @example
 * ```tsx
 * <Trans>안녕하세요 <strong>강조된</strong> 텍스트입니다.</Trans>
 * <Trans>줄바꿈이<br/>있는 텍스트</Trans>
 * <Trans>여러 <em>스타일</em>과 <u>밑줄</u>이 있는 텍스트</Trans>
 * ```
 */
export const Trans = ({ children, className }: TransProps) => {
  const parseHTML = (htmlString: string): ReactNode[] => {
    // 모든 HTML 태그를 한 번에 찾아서 처리
    const tagRegex = /<(\/?)([a-zA-Z0-9]+)([^>]*)>/g;
    const parts: ReactNode[] = [];
    let keyCounter = 0;

    // 모든 태그 매치를 먼저 찾기
    const matches: Array<{
      fullMatch: string;
      isClosing: boolean;
      tagName: string;
      startIndex: number;
      endIndex: number;
      content?: string;
    }> = [];

    let match: RegExpExecArray | null;
    match = tagRegex.exec(htmlString);
    while (match !== null) {
      const [fullMatch, isClosing, tagName] = match;
      const startIndex = match.index;

      if (!isClosing) {
        // 닫는 태그 찾기
        const closingTag = `</${tagName}>`;
        const closingIndex = htmlString.indexOf(
          closingTag,
          startIndex + fullMatch.length,
        );

        if (closingIndex !== -1) {
          const contentStart = startIndex + fullMatch.length;
          const content = htmlString.slice(contentStart, closingIndex);
          matches.push({
            fullMatch,
            isClosing: false,
            tagName: tagName.toLowerCase(),
            startIndex,
            endIndex: closingIndex + closingTag.length,
            content,
          });
        } else if (tagName.toLowerCase() === "br") {
          // br 태그는 자체 닫힘
          matches.push({
            fullMatch,
            isClosing: false,
            tagName: "br",
            startIndex,
            endIndex: startIndex + fullMatch.length,
          });
        }
      }

      // 다음 매치 찾기
      match = tagRegex.exec(htmlString);
    }

    // 매치를 시작 위치로 정렬
    matches.sort((a, b) => a.startIndex - b.startIndex);

    // 텍스트와 태그를 순서대로 처리
    let currentIndex = 0;
    for (const match of matches) {
      // 태그 이전의 텍스트 추가
      if (match.startIndex > currentIndex) {
        const text = htmlString.slice(currentIndex, match.startIndex);
        if (text) {
          parts.push(text);
        }
      }

      // 태그 처리
      if (match.tagName === "br") {
        parts.push(<br key={`br-${keyCounter++}`} />);
      } else {
        const TagComponent = match.tagName as keyof JSX.IntrinsicElements;
        if (TagComponent && match.content !== undefined) {
          parts.push(
            <TagComponent key={`${match.tagName}-${keyCounter++}`}>
              {parseHTML(match.content)}
            </TagComponent>,
          );
        }
      }

      currentIndex = match.endIndex;
    }

    // 마지막 텍스트 추가
    if (currentIndex < htmlString.length) {
      const remainingText = htmlString.slice(currentIndex);
      if (remainingText) {
        parts.push(remainingText);
      }
    }

    return parts;
  };

  return <span className={className}>{parseHTML(children)}</span>;
};

export default Trans;
