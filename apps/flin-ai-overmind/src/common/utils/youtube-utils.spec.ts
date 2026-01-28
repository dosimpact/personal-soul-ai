import {
  getVideoIdFromUrl,
  isValidYoutubeUrl,
  normalizeYoutubeUrl,
  getCleanYoutubeUrl,
  isValidVideoId,
  extractVideoIdFromUrl,
  extractTextFromVTT,
} from "./youtube-utils";

describe("YouTube Utils", () => {
  describe("getVideoIdFromUrl", () => {
    it("should extract video ID from standard YouTube URL", () => {
      const url = "https://www.youtube.com/watch?v=yxDTbFZbmLg";
      const result = getVideoIdFromUrl(url);
      expect(result).toBe("yxDTbFZbmLg");
    });

    it("should extract video ID from youtu.be URL", () => {
      const url = "https://youtu.be/ZwWtk-l1tC8?si=RnXbTWgwqx3rBhc-";
      const result = getVideoIdFromUrl(url);
      expect(result).toBe("ZwWtk-l1tC8");
    });

    it("should extract video ID from youtu.be URL without query params", () => {
      const url = "https://youtu.be/ZwWtk-l1tC8";
      const result = getVideoIdFromUrl(url);
      expect(result).toBe("ZwWtk-l1tC8");
    });

    it("should extract video ID from YouTube embed URL", () => {
      const url = "https://www.youtube.com/embed/dQw4w9WgXcQ";
      const result = getVideoIdFromUrl(url);
      expect(result).toBe("dQw4w9WgXcQ");
    });

    it("should extract video ID from YouTube v URL", () => {
      const url = "https://www.youtube.com/v/dQw4w9WgXcQ";
      const result = getVideoIdFromUrl(url);
      expect(result).toBe("dQw4w9WgXcQ");
    });

    it("should extract video ID from YouTube shorts URL", () => {
      const url = "https://www.youtube.com/shorts/dQw4w9WgXcQ";
      const result = getVideoIdFromUrl(url);
      expect(result).toBe("dQw4w9WgXcQ");
    });

    it("should return empty string for invalid URL", () => {
      const url = "https://example.com/video";
      const result = getVideoIdFromUrl(url);
      expect(result).toBe("");
    });

    it("should return empty string for null URL", () => {
      const result = getVideoIdFromUrl(null as unknown as string);
      expect(result).toBe("");
    });

    it("should return empty string for undefined URL", () => {
      const result = getVideoIdFromUrl(undefined as unknown as string);
      expect(result).toBe("");
    });

    it("should return empty string for empty string", () => {
      const result = getVideoIdFromUrl("");
      expect(result).toBe("");
    });

    it("should return empty string for non-string input", () => {
      const result = getVideoIdFromUrl(123 as unknown as string);
      expect(result).toBe("");
    });
  });

  describe("isValidYoutubeUrl", () => {
    it("should return true for valid YouTube URL", () => {
      const url = "https://www.youtube.com/watch?v=yxDTbFZbmLg";
      const result = isValidYoutubeUrl(url);
      expect(result).toBe(true);
    });

    it("should return true for valid youtu.be URL", () => {
      const url = "https://youtu.be/ZwWtk-l1tC8?si=RnXbTWgwqx3rBhc-";
      const result = isValidYoutubeUrl(url);
      expect(result).toBe(true);
    });

    it("should return false for invalid URL", () => {
      const url = "https://example.com/video";
      const result = isValidYoutubeUrl(url);
      expect(result).toBe(false);
    });

    it("should return false for empty string", () => {
      const result = isValidYoutubeUrl("");
      expect(result).toBe(false);
    });
  });

  describe("normalizeYoutubeUrl", () => {
    it("should normalize youtu.be URL to standard format", () => {
      const url = "https://youtu.be/ZwWtk-l1tC8?si=RnXbTWgwqx3rBhc-";
      const result = normalizeYoutubeUrl(url);
      expect(result).toBe("https://www.youtube.com/watch?v=ZwWtk-l1tC8");
    });

    it("should keep standard YouTube URL unchanged", () => {
      const url = "https://www.youtube.com/watch?v=yxDTbFZbmLg";
      const result = normalizeYoutubeUrl(url);
      expect(result).toBe("https://www.youtube.com/watch?v=yxDTbFZbmLg");
    });

    it("should normalize embed URL to standard format", () => {
      const url = "https://www.youtube.com/embed/dQw4w9WgXcQ";
      const result = normalizeYoutubeUrl(url);
      expect(result).toBe("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    });

    it("should return empty string for invalid URL", () => {
      const url = "https://example.com/video";
      const result = normalizeYoutubeUrl(url);
      expect(result).toBe("");
    });
  });

  describe("getCleanYoutubeUrl", () => {
    it("should return clean URL without query parameters", () => {
      const url =
        "https://www.youtube.com/watch?v=yxDTbFZbmLg&t=30s&feature=share";
      const result = getCleanYoutubeUrl(url);
      expect(result).toBe("https://www.youtube.com/watch?v=yxDTbFZbmLg");
    });

    it("should return clean URL from youtu.be with query parameters", () => {
      const url = "https://youtu.be/ZwWtk-l1tC8?si=RnXbTWgwqx3rBhc-&t=45s";
      const result = getCleanYoutubeUrl(url);
      expect(result).toBe("https://www.youtube.com/watch?v=ZwWtk-l1tC8");
    });

    it("should return empty string for invalid URL", () => {
      const url = "https://example.com/video";
      const result = getCleanYoutubeUrl(url);
      expect(result).toBe("");
    });
  });

  describe("isValidVideoId", () => {
    it("should return true for valid 11-character video ID", () => {
      const videoId = "yxDTbFZbmLg";
      const result = isValidVideoId(videoId);
      expect(result).toBe(true);
    });

    it("should return true for video ID with hyphens and underscores", () => {
      const videoId = "abc-def_123";
      const result = isValidVideoId(videoId);
      expect(result).toBe(true);
    });

    it("should return false for invalid video ID (too short)", () => {
      const videoId = "short";
      const result = isValidVideoId(videoId);
      expect(result).toBe(false);
    });

    it("should return false for invalid video ID (too long)", () => {
      const videoId = "thisiswaytoolongforavideoid";
      const result = isValidVideoId(videoId);
      expect(result).toBe(false);
    });

    it("should return false for empty string", () => {
      const result = isValidVideoId("");
      expect(result).toBe(false);
    });

    it("should return false for null", () => {
      const result = isValidVideoId(null as unknown as string);
      expect(result).toBe(false);
    });

    it("should return false for undefined", () => {
      const result = isValidVideoId(undefined as unknown as string);
      expect(result).toBe(false);
    });
  });

  describe("extractVideoIdFromUrl", () => {
    it("should extract video ID from standard YouTube URL", () => {
      const url = "https://www.youtube.com/watch?v=yxDTbFZbmLg";
      const result = extractVideoIdFromUrl(url);
      expect(result).toBe("yxDTbFZbmLg");
    });

    it("should extract video ID from youtu.be URL", () => {
      const url = "https://youtu.be/ZwWtk-l1tC8";
      const result = extractVideoIdFromUrl(url);
      expect(result).toBe("ZwWtk-l1tC8");
    });

    it("should return null for invalid URL", () => {
      const url = "https://example.com/video";
      const result = extractVideoIdFromUrl(url);
      expect(result).toBe(null);
    });

    it("should return null for empty string", () => {
      const result = extractVideoIdFromUrl("");
      expect(result).toBe(null);
    });
  });

  describe("extractTextFromVTT", () => {
    it("should extract text from VTT file", () => {
      const vttContent = `WEBVTT

00:00:00.000 --> 00:00:02.000
Hello world

00:00:02.000 --> 00:00:04.000
This is a test`;
      const result = extractTextFromVTT(vttContent);
      expect(result).toBe("Hello world This is a test");
    });

    it("should remove HTML tags from VTT content", () => {
      const vttContent = `WEBVTT

00:00:00.000 --> 00:00:02.000
<c>Hello</c> <b>world</b>`;
      const result = extractTextFromVTT(vttContent);
      expect(result).toBe("Hello world");
    });

    it("should handle empty VTT file", () => {
      const vttContent = `WEBVTT

`;
      const result = extractTextFromVTT(vttContent);
      expect(result).toBe("");
    });

    it("should handle VTT with only timestamps", () => {
      const vttContent = `WEBVTT

00:00:00.000 --> 00:00:02.000
00:00:02.000 --> 00:00:04.000`;
      const result = extractTextFromVTT(vttContent);
      expect(result).toBe("");
    });

    it("should return empty string for null input", () => {
      const result = extractTextFromVTT(null as unknown as string);
      expect(result).toBe("");
    });

    it("should return empty string for undefined input", () => {
      const result = extractTextFromVTT(undefined as unknown as string);
      expect(result).toBe("");
    });

    it("should return empty string for empty string", () => {
      const result = extractTextFromVTT("");
      expect(result).toBe("");
    });
  });
});
