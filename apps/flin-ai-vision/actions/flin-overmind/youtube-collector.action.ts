"use server";

import "server-only";
import type { CollectAndSaveResponse } from "@/lib/flin-overmind/collector.entity";
import { flinOvermindClient } from "@/lib/flin-overmind/endpoint";

export async function collectAndSave(videoId: string) {
  try {
    const response = await flinOvermindClient.get(
      "/youtube-script/collect-and-save",
      {
        params: { videoId, skipWhenCollected: 1 },
      }
    );

    const data = response.data as CollectAndSaveResponse;
    return data;
  } catch (error) {
    console.error("collectAndSave error", error);
    throw error;
  }
}

// Check if the video is collected
export async function isCollectedVideoScript(
  videoId: string
): Promise<boolean> {
  try {
    const response = await flinOvermindClient.get(
      "/youtube-script/collect-and-save",
      {
        params: { videoId, skipWhenCollected: 1 },
      }
    );
    const data = response.data as CollectAndSaveResponse;

    // 스크립트가 수집되었는지 확인 (text_only_ko 또는 text_only_en이 존재하고 비어있지 않음)
    const hasKoreanScript = Boolean(
      data.text_only_ko && data.text_only_ko.trim().length > 0
    );
    const hasEnglishScript = Boolean(
      data.text_only_en && data.text_only_en.trim().length > 0
    );

    return hasKoreanScript || hasEnglishScript;
  } catch (error) {
    console.error("isCollectedVideoScript error", error);
    return false;
  }
}
