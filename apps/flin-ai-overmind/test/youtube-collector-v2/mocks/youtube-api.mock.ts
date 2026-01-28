export const mockYouTubeApiResponses = {
  // 채널 정보 응답
  channelInfo: {
    kind: "youtube#channel",
    etag: '"etag123"',
    id: "UC123456789",
    snippet: {
      title: "Test Channel",
      description: "Test Channel Description",
      customUrl: "@testchannel",
      publishedAt: "2020-01-01T00:00:00Z",
      thumbnails: {
        default: {
          url: "https://i.ytimg.com/vi/default/default.jpg",
          width: 88,
          height: 88,
        },
        medium: {
          url: "https://i.ytimg.com/vi/medium/medium.jpg",
          width: 240,
          height: 240,
        },
        high: {
          url: "https://i.ytimg.com/vi/high/high.jpg",
          width: 800,
          height: 800,
        },
      },
      country: "KR",
      defaultLanguage: "ko",
      topicCategories: ["Entertainment"],
      privacyStatus: "public",
      keywords: ["test", "channel"],
      unsubscribedTrailer: "video123",
      madeForKids: false,
      selfDeclaredMadeForKids: false,
    },
    statistics: {
      viewCount: "100000",
      subscriberCount: "1000",
      hiddenSubscriberCount: false,
      videoCount: "50",
    },
    brandingSettings: {
      channel: {
        title: "Test Channel",
        description: "Test Channel Description",
        keywords: "test,channel",
        defaultTab: "featured",
        trackingAnalyticsAccountId: "UA-123456789-1",
        moderateComments: false,
        showRelatedChannels: true,
        showBrowseView: true,
        featuredChannelsTitle: "Featured Channels",
        featuredChannelsUrls: ["https://www.youtube.com/channel/UC123456789"],
        unsubscribedTrailer: "video123",
        profileColor: "#FF0000",
        defaultLanguage: "ko",
        country: "KR",
      },
      image: {
        bannerExternalUrl: "https://example.com/banner.jpg",
      },
    },
  },

  // 비디오 목록 응답
  videoList: {
    kind: "youtube#searchListResponse",
    etag: '"etag123"',
    nextPageToken: "nextPageToken123",
    regionCode: "KR",
    pageInfo: {
      totalResults: 100,
      resultsPerPage: 50,
    },
    items: [
      {
        kind: "youtube#searchResult",
        etag: '"etag123"',
        id: {
          kind: "youtube#video",
          videoId: "video1",
        },
        snippet: {
          publishedAt: "2023-01-01T00:00:00Z",
          channelId: "UC123456789",
          title: "Test Video 1",
          description: "Test Video 1 Description",
          thumbnails: {
            default: {
              url: "https://i.ytimg.com/vi/video1/default.jpg",
              width: 120,
              height: 90,
            },
            medium: {
              url: "https://i.ytimg.com/vi/video1/medium.jpg",
              width: 320,
              height: 180,
            },
            high: {
              url: "https://i.ytimg.com/vi/video1/high.jpg",
              width: 480,
              height: 360,
            },
          },
          channelTitle: "Test Channel",
          liveBroadcastContent: "none",
          publishTime: "2023-01-01T00:00:00Z",
        },
      },
      {
        kind: "youtube#searchResult",
        etag: '"etag123"',
        id: {
          kind: "youtube#video",
          videoId: "video2",
        },
        snippet: {
          publishedAt: "2023-01-02T00:00:00Z",
          channelId: "UC123456789",
          title: "Test Video 2",
          description: "Test Video 2 Description",
          thumbnails: {
            default: {
              url: "https://i.ytimg.com/vi/video2/default.jpg",
              width: 120,
              height: 90,
            },
            medium: {
              url: "https://i.ytimg.com/vi/video2/medium.jpg",
              width: 320,
              height: 180,
            },
            high: {
              url: "https://i.ytimg.com/vi/video2/high.jpg",
              width: 480,
              height: 360,
            },
          },
          channelTitle: "Test Channel",
          liveBroadcastContent: "none",
          publishTime: "2023-01-02T00:00:00Z",
        },
      },
    ],
  },

  // 비디오 상세 정보 응답
  videoInfo: {
    kind: "youtube#videoListResponse",
    etag: '"etag123"',
    items: [
      {
        kind: "youtube#video",
        etag: '"etag123"',
        id: "test123",
        snippet: {
          publishedAt: "2023-01-01T00:00:00Z",
          channelId: "UC123456789",
          title: "Test Video",
          description: "Test Video Description",
          thumbnails: {
            default: {
              url: "https://i.ytimg.com/vi/test123/default.jpg",
              width: 120,
              height: 90,
            },
            medium: {
              url: "https://i.ytimg.com/vi/test123/medium.jpg",
              width: 320,
              height: 180,
            },
            high: {
              url: "https://i.ytimg.com/vi/test123/high.jpg",
              width: 480,
              height: 360,
            },
            standard: {
              url: "https://i.ytimg.com/vi/test123/standard.jpg",
              width: 640,
              height: 480,
            },
            maxres: {
              url: "https://i.ytimg.com/vi/test123/maxres.jpg",
              width: 1280,
              height: 720,
            },
          },
          channelTitle: "Test Channel",
          tags: ["test", "video"],
          categoryId: "22",
          liveBroadcastContent: "none",
          defaultLanguage: "ko",
          defaultAudioLanguage: "ko",
          duration: "PT10M30S",
          dimension: {
            width: "1920",
            height: "1080",
          },
          definition: "hd",
          caption: "true",
          licensedContent: true,
          projection: "rectangular",
          hasCustomThumbnail: false,
        },
        contentDetails: {
          duration: "PT10M30S",
          dimension: {
            width: "1920",
            height: "1080",
          },
          definition: "hd",
          caption: "true",
          licensedContent: true,
          projection: "rectangular",
          hasCustomThumbnail: false,
        },
        status: {
          uploadStatus: "processed",
          privacyStatus: "public",
          license: "youtube",
          embeddable: true,
          publicStatsViewable: true,
          madeForKids: false,
          selfDeclaredMadeForKids: false,
        },
        statistics: {
          viewCount: "1000",
          likeCount: "100",
          favoriteCount: "0",
          commentCount: "50",
        },
        player: {
          embedHtml:
            '<iframe width="480" height="270" src="https://www.youtube.com/embed/test123" frameborder="0" allowfullscreen></iframe>',
          embedHeight: 270,
          embedWidth: 480,
        },
      },
    ],
  },

  // 검색 결과 응답
  searchResults: {
    kind: "youtube#searchListResponse",
    etag: '"etag123"',
    nextPageToken: "nextPageToken123",
    regionCode: "KR",
    pageInfo: {
      totalResults: 50,
      resultsPerPage: 25,
    },
    items: [
      {
        kind: "youtube#searchResult",
        etag: '"etag123"',
        id: {
          kind: "youtube#video",
          videoId: "searchVideo1",
        },
        snippet: {
          publishedAt: "2023-01-01T00:00:00Z",
          channelId: "UC123456789",
          title: "Search Test Video 1",
          description: "Search Test Video 1 Description",
          thumbnails: {
            default: {
              url: "https://i.ytimg.com/vi/searchVideo1/default.jpg",
              width: 120,
              height: 90,
            },
            medium: {
              url: "https://i.ytimg.com/vi/searchVideo1/medium.jpg",
              width: 320,
              height: 180,
            },
            high: {
              url: "https://i.ytimg.com/vi/searchVideo1/high.jpg",
              width: 480,
              height: 360,
            },
          },
          channelTitle: "Test Channel",
          liveBroadcastContent: "none",
          publishTime: "2023-01-01T00:00:00Z",
        },
      },
    ],
  },

  // API 키 검증 응답
  apiKeyValidation: {
    valid: true,
    quota: {
      daily: 10000,
      used: 5000,
      remaining: 5000,
      resetTime: "2023-12-20T00:00:00Z",
    },
    channelInfo: {
      id: "UC123456789",
      title: "Test Channel",
    },
  },

  // 에러 응답들
  errors: {
    invalidApiKey: {
      error: {
        code: 400,
        message: "Bad Request",
        errors: [
          {
            message: "API key not valid. Please pass a valid API key.",
            domain: "global",
            reason: "badRequest",
          },
        ],
      },
    },
    quotaExceeded: {
      error: {
        code: 403,
        message: "Daily Limit Exceeded",
        errors: [
          {
            message:
              "Daily Limit Exceeded. The quota will be reset at midnight Pacific Time (PT).",
            domain: "usageLimits",
            reason: "dailyLimitExceeded",
          },
        ],
      },
    },
    channelNotFound: {
      error: {
        code: 404,
        message: "Not Found",
        errors: [
          {
            message: "Channel not found.",
            domain: "youtube.channel",
            reason: "channelNotFound",
          },
        ],
      },
    },
    videoNotFound: {
      error: {
        code: 404,
        message: "Not Found",
        errors: [
          {
            message: "Video not found.",
            domain: "youtube.video",
            reason: "videoNotFound",
          },
        ],
      },
    },
  },
};

export const mockYouTubeApiService = {
  validateApiKey: jest.fn(),
  getChannelInfo: jest.fn(),
  getChannelVideos: jest.fn(),
  getVideoInfo: jest.fn(),
  searchVideos: jest.fn(),
  getChannelStatistics: jest.fn(),
  getVideoStatistics: jest.fn(),
};

// 모킹 함수 설정
export const setupYouTubeApiMocks = () => {
  mockYouTubeApiService.validateApiKey.mockResolvedValue(
    mockYouTubeApiResponses.apiKeyValidation,
  );
  mockYouTubeApiService.getChannelInfo.mockResolvedValue(
    mockYouTubeApiResponses.channelInfo,
  );
  mockYouTubeApiService.getChannelVideos.mockResolvedValue(
    mockYouTubeApiResponses.videoList,
  );
  mockYouTubeApiService.getVideoInfo.mockResolvedValue(
    mockYouTubeApiResponses.videoInfo,
  );
  mockYouTubeApiService.searchVideos.mockResolvedValue(
    mockYouTubeApiResponses.searchResults,
  );
  mockYouTubeApiService.getChannelStatistics.mockResolvedValue(
    mockYouTubeApiResponses.channelInfo.statistics,
  );
  mockYouTubeApiService.getVideoStatistics.mockResolvedValue(
    mockYouTubeApiResponses.videoInfo.items[0].statistics,
  );
};

// 에러 모킹 설정
export const setupYouTubeApiErrorMocks = () => {
  mockYouTubeApiService.validateApiKey.mockRejectedValue(
    new Error("Invalid API key"),
  );
  mockYouTubeApiService.getChannelInfo.mockRejectedValue(
    new Error("Channel not found"),
  );
  mockYouTubeApiService.getChannelVideos.mockRejectedValue(
    new Error("API quota exceeded"),
  );
  mockYouTubeApiService.getVideoInfo.mockRejectedValue(
    new Error("Video not found"),
  );
  mockYouTubeApiService.searchVideos.mockRejectedValue(
    new Error("Search failed"),
  );
  mockYouTubeApiService.getChannelStatistics.mockRejectedValue(
    new Error("Statistics not available"),
  );
  mockYouTubeApiService.getVideoStatistics.mockRejectedValue(
    new Error("Video statistics not available"),
  );
};

// 모킹 초기화
export const resetYouTubeApiMocks = () => {
  jest.clearAllMocks();
};
