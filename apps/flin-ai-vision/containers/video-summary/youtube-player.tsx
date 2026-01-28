"use client";

import { useState, useRef, useCallback, useMemo, type JSX } from "react";
import YouTube, { type YouTubeProps, type YouTubeEvent } from "react-youtube";

/**
 * YouTube Player 옵션 인터페이스
 */
export interface UseYoutubePlayerOptions {
  /** YouTube 비디오 ID */
  videoId: string;
  /** 자동 재생 여부 (기본: false) */
  autoplay?: boolean;
  /** 썸네일만 표시 (기본: false) */
  showThumbnailOnly?: boolean;
  /** 시작 시간 (초) */
  startSeconds?: number;
  /** 음소거 (autoplay 시 권장) */
  mute?: boolean;
  /** 컨트롤 표시 (기본: true) */
  controls?: boolean;
  /** 플레이어 너비 */
  width?: string | number;
  /** 플레이어 높이 */
  height?: string | number;
  /** 반복 재생 */
  loop?: boolean;
  /** YouTube 로고 최소화 */
  modestbranding?: boolean;
  /** 관련 동영상 표시 안함 */
  hideRelatedVideos?: boolean;
  /** CSS 클래스명 */
  className?: string;
  /** 컨테이너 CSS 클래스명 */
  containerClassName?: string;
  /** 썸네일 CSS 클래스명 */
  thumbnailClassName?: string;
  /** 썸네일 너비 (기본: "640px") */
  thumbnailWidth?: string | number;
  /** 썸네일 높이 (기본: "390px") */
  thumbnailHeight?: string | number;
}

/**
 * YouTube Player Hook 반환 타입
 */
export interface UseYoutubePlayerReturn {
  /** 렌더링할 플레이어 또는 썸네일 */
  player: JSX.Element;
  /** 특정 시간으로 이동 */
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  /** 플레이어 인스턴스 참조 */
  playerRef: React.RefObject<YouTubeEvent["target"] | null>;
  /** 플레이어 표시 여부 (썸네일 모드에서 사용) */
  isPlayerShown: boolean;
  /** 플레이어 표시 (썸네일에서 플레이어로 전환) */
  showPlayer: () => void;
}

/**
 * YouTube Player를 추상화한 커스텀 훅
 *
 * @example
 * ```tsx
 * const { player, seekTo, playerRef } = useYoutubePlayer({
 *   videoId: 'dQw4w9WgXcQ',
 *   autoplay: false,
 *   showThumbnailOnly: true,
 * });
 *
 * // 60초로 이동
 * seekTo(60);
 *
 * // 렌더링
 * return <>{player}</>;
 * ```
 */
export function useYoutubePlayer(
  options: UseYoutubePlayerOptions
): UseYoutubePlayerReturn {
  const {
    videoId,
    autoplay = false,
    showThumbnailOnly = false,
    startSeconds,
    mute = autoplay, // autoplay 시 기본 mute
    controls = true,
    width = "100%",
    height = "100%",
    loop = false,
    modestbranding = true,
    hideRelatedVideos = true,
    className,
  } = options;

  const [isPlayerShown, setIsPlayerShown] = useState(!showThumbnailOnly);
  const playerRef = useRef<YouTubeEvent["target"] | null>(null);

  /* 특정 시간으로 이동 */
  const seekTo = useCallback((seconds: number, allowSeekAhead = true) => {
    if (playerRef.current) {
      playerRef.current.seekTo(seconds, allowSeekAhead);
    }
  }, []);

  /* 플레이어 준비 완료 이벤트 핸들러 */
  const handleReady = useCallback((event: YouTubeEvent) => {
    playerRef.current = event.target;
  }, []);

  /* 플레이어 표시 (썸네일에서 플레이어로 전환) */
  const showPlayer = useCallback(() => {
    setIsPlayerShown(true);
  }, []);

  /* 썸네일 클릭 핸들러 */
  const handleThumbnailClick = useCallback(() => {
    setIsPlayerShown(true);
  }, []);

  /* YouTube 플레이어 옵션 */
  const opts: YouTubeProps["opts"] = useMemo(
    () => ({
      // className: "w-full",
      // iframeClassName: "w-full",

      playerVars: {
        autoplay: autoplay ? 1 : 0,
        start: startSeconds,
        mute: mute ? 1 : 0,
        controls: controls ? 1 : 0,
        loop: loop ? 1 : 0,
        modestbranding: modestbranding ? 1 : 0,
        rel: hideRelatedVideos ? 0 : 1,
        fs: 1, // 전체화면 버튼 표시
        iv_load_policy: 3, // 주석 표시 안함
        cc_load_policy: 0, // 자막 자동 로드 안함
      },
    }),
    [
      autoplay,
      startSeconds,
      mute,
      controls,
      loop,
      modestbranding,
      hideRelatedVideos,
    ]
  );

  /* 렌더링할 플레이어 또는 썸네일 */
  const player = useMemo(() => {
    return (
      <YouTube
        videoId={videoId}
        opts={opts}
        onReady={handleReady}
        className={`${className || ""}`}
        style={{
          width: "100%",
          // 요소의 너비 또는 높이 중 하나가 결정되면, 다른 쪽이 비율에 맞춰 자동 계산됩니다.
          aspectRatio: "16 / 9",
        }}
        iframeClassName="w-full h-full rounded-[8px]"
      />
    );
  }, [className, handleReady, opts, videoId]);

  return {
    player,
    seekTo,
    playerRef,
    isPlayerShown,
    showPlayer,
  };
}
