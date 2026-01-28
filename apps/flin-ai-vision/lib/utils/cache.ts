/**
 * 간단한 메모리 캐시 유틸리티
 */

interface CacheItem<T> {
  data: T;
  timestamp: number;
  ttl: number; // Time to live in milliseconds
}

class MemoryCache {
  private cache = new Map<string, CacheItem<unknown>>();

  /**
   * 캐시에 데이터 저장
   */
  set<T>(key: string, data: T, ttl: number = 5 * 60 * 1000): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  }

  /**
   * 캐시에서 데이터 조회
   */
  get<T>(key: string): T | null {
    const item = this.cache.get(key);

    if (!item) {
      return null;
    }

    // TTL 확인
    if (Date.now() - item.timestamp > item.ttl) {
      this.cache.delete(key);
      return null;
    }

    return item.data as T;
  }

  /**
   * 캐시에서 데이터 삭제
   */
  delete(key: string): boolean {
    return this.cache.delete(key);
  }

  /**
   * 캐시 전체 삭제
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * 캐시 크기 조회
   */
  size(): number {
    return this.cache.size;
  }

  /**
   * 만료된 항목 정리
   */
  cleanup(): void {
    const now = Date.now();
    for (const [key, item] of this.cache.entries()) {
      if (now - item.timestamp > item.ttl) {
        this.cache.delete(key);
      }
    }
  }
}

// 전역 캐시 인스턴스
const memoryCache = new MemoryCache();

/**
 * 캐시 키 생성 헬퍼
 */
const createCacheKey = (prefix: string, ...params: string[]): string => {
  return `${prefix}:${params.join(":")}`;
};

/**
 * 비디오 요약 캐시 키 생성
 */
const createVideoSummaryCacheKey = (videoId: string, lang = "ko"): string => {
  return createCacheKey("video-summary", videoId, lang);
};

/**
 * 스크립트 캐시 키 생성
 */
const createScriptCacheKey = (videoId: string, langs = "ko,en"): string => {
  return createCacheKey("script", videoId, langs);
};
