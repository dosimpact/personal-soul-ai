import type { CurationVideo } from "../elements/curation-list";

export interface CurationData {
  id: string;
  title: string;
  subtitle: string;
  videos: CurationVideo[];
}

export const mockCurationVideos: CurationVideo[] = [
  {
    id: "1",
    thumbnailUrl: "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
    thumbnailUrlFallback:
      "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
    duration: "25:59",
    title: "Every Essential AI Skill in 25 Minutes (2025)",
    creator: "Tina Huang",
    subscriberCount: "구독자 100만명",
    viewCount: "조회수 38만회",
    badge: "AI",
  },
  {
    id: "2",
    thumbnailUrl: "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
    thumbnailUrlFallback:
      "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
    duration: "26:52",
    title: "Every Essential AI Skill in 25 Minutes (2025)",
    creator: "Tina Huang",
    subscriberCount: "구독자 100만명",
    viewCount: "조회수 38만회",
  },
  {
    id: "3",
    thumbnailUrl: "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
    thumbnailUrlFallback:
      "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
    duration: "32:23",
    title: "Every Essential AI Skill in 25 Minutes (2025)",
    creator: "Tina Huang",
    subscriberCount: "구독자 100만명",
    viewCount: "조회수 38만회",
  },
];

export const mockCurationTitle = "주제에 대한 타이틀";
export const mockCurationSubtitle =
  "서브 타이틀 서브 타이틀 서브 타이틀 서브 타이틀 서브 타이틀";

export const mockCurationDataList: CurationData[] = [
  {
    id: "mock-curation-1",
    title: "AI 기술 트렌드",
    subtitle: "최신 AI 기술과 트렌드를 한눈에 확인하세요",
    videos: [
      {
        id: "1",
        thumbnailUrl:
          "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
        thumbnailUrlFallback:
          "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
        duration: "25:59",
        title: "Every Essential AI Skill in 25 Minutes (2025)",
        creator: "Tina Huang",
        subscriberCount: "구독자 100만명",
        viewCount: "조회수 38만회",
        badge: "AI",
      },
      {
        id: "2",
        thumbnailUrl:
          "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
        thumbnailUrlFallback:
          "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
        duration: "26:52",
        title: "Machine Learning Fundamentals Explained",
        creator: "3Blue1Brown",
        subscriberCount: "구독자 500만명",
        viewCount: "조회수 120만회",
      },
      {
        id: "3",
        thumbnailUrl:
          "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
        thumbnailUrlFallback:
          "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
        duration: "32:23",
        title: "Deep Learning Crash Course for Beginners",
        creator: "freeCodeCamp",
        subscriberCount: "구독자 800만명",
        viewCount: "조회수 250만회",
      },
    ],
  },
  {
    id: "mock-curation-2",
    title: "프로그래밍 기초",
    subtitle: "초보자를 위한 프로그래밍 입문 가이드",
    videos: [
      {
        id: "4",
        thumbnailUrl:
          "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
        thumbnailUrlFallback:
          "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
        duration: "18:30",
        title: "Python 기초부터 실전까지",
        creator: "코딩하는거니",
        subscriberCount: "구독자 50만명",
        viewCount: "조회수 15만회",
      },
      {
        id: "5",
        thumbnailUrl:
          "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
        thumbnailUrlFallback:
          "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
        duration: "22:15",
        title: "JavaScript 완전 정복",
        creator: "드림코딩",
        subscriberCount: "구독자 70만명",
        viewCount: "조회수 20만회",
      },
      {
        id: "6",
        thumbnailUrl:
          "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
        thumbnailUrlFallback:
          "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
        duration: "15:45",
        title: "React 시작하기",
        creator: "노마드 코더",
        subscriberCount: "구독자 200만명",
        viewCount: "조회수 45만회",
      },
    ],
  },
  {
    id: "mock-curation-3",
    title: "디자인 & UI/UX",
    subtitle: "아름다운 디자인을 만드는 노하우",
    videos: [
      {
        id: "7",
        thumbnailUrl:
          "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
        thumbnailUrlFallback:
          "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
        duration: "28:20",
        title: "Figma로 시작하는 UI 디자인",
        creator: "디자인스튜디오",
        subscriberCount: "구독자 30만명",
        viewCount: "조회수 10만회",
      },
      {
        id: "8",
        thumbnailUrl:
          "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
        thumbnailUrlFallback:
          "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
        duration: "35:10",
        title: "UX 디자인 원칙과 실전 팁",
        creator: "UX 마스터",
        subscriberCount: "구독자 40만명",
        viewCount: "조회수 12만회",
      },
      {
        id: "9",
        thumbnailUrl:
          "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
        thumbnailUrlFallback:
          "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
        duration: "20:55",
        title: "모바일 앱 디자인 가이드",
        creator: "앱디자인러버",
        subscriberCount: "구독자 25만명",
        viewCount: "조회수 8만회",
      },
    ],
  },
];
