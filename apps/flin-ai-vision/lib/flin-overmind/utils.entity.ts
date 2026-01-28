import type { CollectAndSaveResponse } from "./collector.entity";

export const isTooLongVideo = (scriptData: CollectAndSaveResponse) => {
  if (!scriptData) {
    return false;
  }

  const duration = scriptData.duration;
  return duration > 60 * 60 * 1; // 1시간 이상
};
