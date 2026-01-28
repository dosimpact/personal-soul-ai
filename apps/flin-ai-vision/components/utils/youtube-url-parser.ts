/**
 * YouTube URL에서 videoId를 추출하는 유틸 함수
 * 다양한 YouTube URL 형태를 지원합니다.
 */

export interface YouTubeUrlParseResult {
  videoId: string | null;
  isValid: boolean;
  error?: string;
}

/**
 * YouTube URL에서 videoId를 추출합니다.
 *
 * 지원하는 URL 형태:
 * - https://www.youtube.com/watch?v=VIDEO_ID
 * - https://youtube.com/watch?v=VIDEO_ID
 * - https://youtu.be/VIDEO_ID
 * - https://m.youtube.com/watch?v=VIDEO_ID
 * - https://youtube.com/shorts/VIDEO_ID
 * - https://www.youtube.com/shorts/VIDEO_ID
 * - https://youtube.com/embed/VIDEO_ID
 * - https://www.youtube.com/embed/VIDEO_ID
 * - https://youtube.com/live/VIDEO_ID
 * - https://www.youtube.com/live/VIDEO_ID
 * - si= 파라미터가 포함된 URL (YouTube Shorts 공유 링크)
 *
 * @param url - YouTube URL 또는 videoId
 * @returns YouTubeUrlParseResult 객체
 */
export function parseYouTubeUrl(url: string): YouTubeUrlParseResult {
  if (!url || typeof url !== "string") {
    return {
      videoId: null,
      isValid: false,
      error: "URL이 제공되지 않았습니다.",
    };
  }

  // 이미 videoId 형태인지 확인 (11자리 영숫자)
  const videoIdPattern = /^[a-zA-Z0-9_-]{11}$/;
  if (videoIdPattern.test(url.trim())) {
    return {
      videoId: url.trim(),
      isValid: true,
    };
  }

  try {
    // URL 파싱을 위해 프로토콜이 없으면 추가
    let urlToParse = url.trim();
    if (
      !urlToParse.startsWith("http://") &&
      !urlToParse.startsWith("https://")
    ) {
      urlToParse = `https://${urlToParse}`;
    }

    const urlObj = new URL(urlToParse);
    const hostname = urlObj.hostname.toLowerCase();

    // YouTube 도메인 확인
    const isYouTubeDomain =
      hostname.includes("youtube.com") || hostname.includes("youtu.be");

    if (!isYouTubeDomain) {
      return {
        videoId: null,
        isValid: false,
        error: "YouTube URL이 아닙니다.",
      };
    }

    // 1. youtu.be/VIDEO_ID 형태
    if (hostname === "youtu.be") {
      const videoId = urlObj.pathname.slice(1); // 첫 번째 '/' 제거
      if (videoIdPattern.test(videoId)) {
        return {
          videoId,
          isValid: true,
        };
      }
    }

    // 2. /shorts/VIDEO_ID 형태
    if (urlObj.pathname.includes("/shorts/")) {
      const videoId = urlObj.pathname.split("/shorts/")[1];
      if (videoIdPattern.test(videoId)) {
        return {
          videoId,
          isValid: true,
        };
      }
    }

    // 3. /embed/VIDEO_ID 형태
    if (urlObj.pathname.includes("/embed/")) {
      const videoId = urlObj.pathname.split("/embed/")[1];
      if (videoIdPattern.test(videoId)) {
        return {
          videoId,
          isValid: true,
        };
      }
    }

    // 4. /live/VIDEO_ID 형태
    if (urlObj.pathname.includes("/live/")) {
      const videoId = urlObj.pathname.split("/live/")[1];
      if (videoIdPattern.test(videoId)) {
        return {
          videoId,
          isValid: true,
        };
      }
    }

    // 5. v= 파라미터 (일반적인 YouTube URL)
    const vParam = urlObj.searchParams.get("v");
    if (vParam && videoIdPattern.test(vParam)) {
      return {
        videoId: vParam,
        isValid: true,
      };
    }

    // 6. si= 파라미터 (YouTube Shorts 공유 링크)
    const siParam = urlObj.searchParams.get("si");
    if (siParam && videoIdPattern.test(siParam)) {
      return {
        videoId: siParam,
        isValid: true,
      };
    }

    return {
      videoId: null,
      isValid: false,
      error: "유효한 YouTube videoId를 찾을 수 없습니다.",
    };
  } catch (error) {
    return {
      videoId: null,
      isValid: false,
      error: `URL 파싱 중 오류가 발생했습니다: ${error instanceof Error ? error.message : "알 수 없는 오류"}`,
    };
  }
}

/**
 * YouTube URL이 유효한지 간단히 확인합니다.
 * @param url - YouTube URL 또는 videoId
 * @returns boolean
 */
export function isValidYouTubeUrl(url: string): boolean {
  return parseYouTubeUrl(url).isValid;
}

/**
 * YouTube URL에서 videoId만 추출합니다.
 * @param url - YouTube URL 또는 videoId
 * @returns videoId 또는 null
 */
export function extractVideoId(url: string): string | null {
  return parseYouTubeUrl(url).videoId;
}

export function makeYouTubeUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${videoId}`;
}
