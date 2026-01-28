// Admin V2 공통 유틸리티 함수들

import type { AdminV2MenuItem } from "../types/admin-v2.types";

/**
 * 메뉴 아이템을 활성화 상태로 설정
 */
export function setActiveMenuItem(
  menuItems: AdminV2MenuItem[],
  currentPath: string
): AdminV2MenuItem[] {
  return menuItems.map((item) => ({
    ...item,
    active: item.href === currentPath,
    children: item.children
      ? setActiveMenuItem(item.children, currentPath)
      : undefined,
  }));
}

/**
 * 경로에서 breadcrumb 생성
 */
export function generateBreadcrumbs(
  pathname: string
): Array<{ label: string; href: string }> {
  const segments = pathname.split("/").filter(Boolean);
  const breadcrumbs: Array<{ label: string; href: string }> = [];

  let currentPath = "";

  segments.forEach((segment, index) => {
    currentPath += `/${segment}`;

    // URL 파라미터 제거
    const cleanSegment = segment.replace(/\[.*?\]/, "");

    breadcrumbs.push({
      label: formatSegmentLabel(cleanSegment),
      href: currentPath,
    });
  });

  return breadcrumbs;
}

/**
 * 세그먼트 라벨 포맷팅
 */
function formatSegmentLabel(segment: string): string {
  const labelMap: Record<string, string> = {
    "admin-v2": "Admin V2",
    "ai-service": "AI 서비스",
    "prompt-management": "프롬프트 관리",
    "youtube-management": "YouTube 관리",
    "summary-management": "요약 관리",
    "vector-database": "벡터 DB",
    "generation-queue": "생성 큐",
    "content-publishing": "콘텐츠 발행",
    notion: "Notion",
    ghost: "Ghost",
    thread: "Thread",
    script: "스크립트",
    frame: "프레임",
    video: "비디오",
    channel: "채널",
    api: "API",
    workflow: "워크플로우",
    categories: "카테고리",
    vectors: "벡터",
    embedding: "임베딩",
    status: "상태",
    health: "헬스체크",
    create: "생성",
    edit: "편집",
    search: "검색",
    statistics: "통계",
    download: "다운로드",
    collect: "수집",
    capture: "캡처",
    thumbnail: "썸네일",
    storage: "저장소",
    usage: "사용량",
    cleanup: "정리",
    info: "정보",
    posts: "포스트",
    databases: "데이터베이스",
    "create-page": "페이지 생성",
    "create-post": "포스트 생성",
    "create-thread": "스레드 생성",
    "user-threads": "사용자 스레드",
    batch: "배치",
    progress: "진행 상황",
    submit: "제출",
    "queue-management": "큐 관리",
    "service-status": "서비스 상태",
    "validate-key": "API 키 검증",
    "extract-channel-id": "채널 ID 추출",
    quota: "할당량",
    "seed-data": "시드 데이터",
    channels: "채널",
    url: "URL",
    level: "레벨",
    hierarchy: "계층 구조",
    check: "확인",
    convert: "변환",
    languages: "언어",
    upsert: "업서트",
    clean: "정리",
  };

  return (
    labelMap[segment] || segment.charAt(0).toUpperCase() + segment.slice(1)
  );
}

/**
 * 파일 크기 포맷팅
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${Number.parseFloat((bytes / k ** i).toFixed(2))} ${sizes[i]}`;
}

/**
 * 날짜 포맷팅
 */
export function formatDate(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * 상대 시간 포맷팅
 */
export function formatRelativeTime(date: string | Date): string {
  const now = new Date();
  const target = new Date(date);
  const diffInSeconds = Math.floor((now.getTime() - target.getTime()) / 1000);

  if (diffInSeconds < 60) return "방금 전";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}분 전`;
  if (diffInSeconds < 86400)
    return `${Math.floor(diffInSeconds / 3600)}시간 전`;
  if (diffInSeconds < 2592000)
    return `${Math.floor(diffInSeconds / 86400)}일 전`;
  if (diffInSeconds < 31536000)
    return `${Math.floor(diffInSeconds / 2592000)}개월 전`;

  return `${Math.floor(diffInSeconds / 31536000)}년 전`;
}

/**
 * 진행률 포맷팅
 */
export function formatProgress(progress: number): string {
  return `${Math.round(progress * 100)}%`;
}

/**
 * 상태에 따른 색상 클래스 반환
 */
export function getStatusColorClass(status: string): string {
  const statusColors: Record<string, string> = {
    success: "text-green-600 bg-green-100",
    error: "text-red-600 bg-red-100",
    warning: "text-yellow-600 bg-yellow-100",
    info: "text-blue-600 bg-blue-100",
    pending: "text-gray-600 bg-gray-100",
    running: "text-blue-600 bg-blue-100",
    completed: "text-green-600 bg-green-100",
    failed: "text-red-600 bg-red-100",
    cancelled: "text-gray-600 bg-gray-100",
    connected: "text-green-600 bg-green-100",
    disconnected: "text-red-600 bg-red-100",
    healthy: "text-green-600 bg-green-100",
    unhealthy: "text-red-600 bg-red-100",
  };

  return statusColors[status] || "text-gray-600 bg-gray-100";
}

/**
 * 상태에 따른 아이콘 반환
 */
export function getStatusIcon(status: string): string {
  const statusIcons: Record<string, string> = {
    success: "✓",
    error: "✗",
    warning: "⚠",
    info: "ℹ",
    pending: "⏳",
    running: "🔄",
    completed: "✓",
    failed: "✗",
    cancelled: "⊘",
    connected: "🔗",
    disconnected: "🔌",
    healthy: "💚",
    unhealthy: "💔",
  };

  return statusIcons[status] || "?";
}

/**
 * 숫자 포맷팅 (천 단위 구분자)
 */
export function formatNumber(num: number): string {
  return num.toLocaleString("ko-KR");
}

/**
 * 퍼센트 포맷팅
 */
export function formatPercentage(value: number, total: number): string {
  if (total === 0) return "0%";
  return `${Math.round((value / total) * 100)}%`;
}

/**
 * URL 유효성 검사
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * YouTube URL에서 비디오 ID 추출
 */
export function extractYouTubeVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/v\/([^&\n?#]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }

  return null;
}

/**
 * YouTube URL에서 채널 ID 추출
 */
export function extractYouTubeChannelId(url: string): string | null {
  const patterns = [
    /youtube\.com\/channel\/([^&\n?#]+)/,
    /youtube\.com\/c\/([^&\n?#]+)/,
    /youtube\.com\/@([^&\n?#]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }

  return null;
}
