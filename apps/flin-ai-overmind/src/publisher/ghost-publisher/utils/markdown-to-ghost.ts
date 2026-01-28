export function markdownToGhostHtml(markdown: string): string {
  // 간단한 마크다운을 HTML로 변환
  let html = markdown;

  // 제목 변환
  html = html.replace(/^### (.*$)/gim, "<h3>$1</h3>");
  html = html.replace(/^## (.*$)/gim, "<h2>$1</h2>");
  html = html.replace(/^# (.*$)/gim, "<h1>$1</h1>");

  // 굵은 텍스트
  html = html.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/__(.*?)__/g, "<strong>$1</strong>");

  // 기울임 텍스트
  html = html.replace(/\*(.*?)\*/g, "<em>$1</em>");
  html = html.replace(/_(.*?)_/g, "<em>$1</em>");

  // 코드 블록
  html = html.replace(
    /```(\w+)?\n([\s\S]*?)```/g,
    '<pre><code class="language-$1">$2</code></pre>',
  );
  html = html.replace(/```([\s\S]*?)```/g, "<pre><code>$1</code></pre>");

  // 인라인 코드
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");

  // 링크
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

  // 순서 없는 리스트
  html = html.replace(/^[\s]*[-*+] (.*$)/gim, "<li>$1</li>");
  html = html.replace(/(<li>.*<\/li>)/s, "<ul>$1</ul>");

  // 순서 있는 리스트
  html = html.replace(/^[\s]*\d+\. (.*$)/gim, "<li>$1</li>");
  html = html.replace(/(<li>.*<\/li>)/s, "<ol>$1</ol>");

  // 인용구
  html = html.replace(/^> (.*$)/gim, "<blockquote><p>$1</p></blockquote>");

  // 구분선
  html = html.replace(/^[-*_]{3,}$/gim, "<hr>");

  // 줄바꿈을 <br>로 변환
  html = html.replace(/\n\n/g, "</p><p>");
  html = html.replace(/\n/g, "<br>");

  // 단락 태그로 감싸기
  if (
    !html.startsWith("<h") &&
    !html.startsWith("<ul") &&
    !html.startsWith("<ol") &&
    !html.startsWith("<blockquote") &&
    !html.startsWith("<pre")
  ) {
    html = `<p>${html}</p>`;
  }

  // 빈 단락 제거
  html = html.replace(/<p><\/p>/g, "");
  html = html.replace(/<p><br><\/p>/g, "");

  return html;
}
