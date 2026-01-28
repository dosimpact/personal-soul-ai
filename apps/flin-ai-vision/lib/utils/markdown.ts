/**
 * 마크다운 텍스트를 HTML로 변환
 * 보안상 제한된 태그와 클래스만 허용
 */
export function parseMarkdownToHtml(content: string): string {
  let html = content
    // 헤더 변환
    .replace(
      /^### (.*$)/gim,
      '<h3 class="text-lg font-semibold mb-3 mt-6 first:mt-0">$1</h3>',
    )
    .replace(
      /^## (.*$)/gim,
      '<h2 class="text-xl font-semibold mb-4 mt-8 first:mt-0">$1</h2>',
    )
    .replace(
      /^# (.*$)/gim,
      '<h1 class="text-2xl font-bold mb-4 mt-8 first:mt-0">$1</h1>',
    )

    // 텍스트 스타일링
    .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold">$1</strong>')
    .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')

    // 인라인 코드
    .replace(
      /`(.*?)`/g,
      '<code class="bg-muted px-1.5 py-0.5 rounded text-sm font-mono">$1</code>',
    )

    // 링크 (보안: target="_blank" 및 rel 속성 추가)
    .replace(
      /\[([^\]]+)\]\(([^)]+)\)/g,
      '<a href="$2" class="text-primary hover:underline" target="_blank" rel="noopener noreferrer">$1</a>',
    )

    // 블록 인용
    .replace(
      /^> (.*$)/gim,
      '<blockquote class="border-l-4 border-muted pl-4 italic text-muted-foreground my-4">$1</blockquote>',
    )

    // 구분선
    .replace(/^---$/gim, '<hr class="border-border my-6">')

    // 리스트 아이템
    .replace(
      /^- (.*$)/gim,
      '<li class="ml-4 mb-1 list-disc list-inside">$1</li>',
    )
    .replace(
      /^\d+\. (.*$)/gim,
      '<li class="ml-4 mb-1 list-decimal list-inside">$1</li>',
    )

    // 단락 처리
    .replace(/\n\n/g, '</p><p class="mb-4">')
    .replace(/\n/g, "<br>");

  // 리스트 요소들을 ul 태그로 감싸기
  html = html.replace(
    /((<li[^>]*>.*?<\/li>\s*)+)/g,
    '<ul class="mb-4">$1</ul>',
  );

  // 첫 번째 요소가 헤더나 리스트가 아닌 경우 p 태그로 감싸기
  if (
    !html.startsWith("<h") &&
    !html.startsWith("<ul") &&
    !html.startsWith("<blockquote")
  ) {
    html = `<p class="mb-4">${html}</p>`;
  }

  return html;
}

/**
 * HTML에서 잠재적으로 위험한 요소들을 제거하는 간단한 새니타이저
 * 실제 프로덕션에서는 DOMPurify 같은 라이브러리 사용 권장
 */
export function sanitizeHtml(html: string): string {
  return (
    html
      // script 태그 제거
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
      // iframe 태그 제거
      .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "")
      // 이벤트 핸들러 제거
      .replace(/\s*on\w+\s*=\s*["'][^"']*["']/gi, "")
      // javascript: 프로토콜 제거
      .replace(/javascript:/gi, "")
  );
}
