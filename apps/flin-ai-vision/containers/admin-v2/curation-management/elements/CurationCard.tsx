"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import type { Curation } from "../types";

interface CurationCardProps {
  curation: Curation;
  onToggleActive: (id: string, currentActive: boolean) => void;
  onManageContent: (curation: Curation) => void;
  onEdit: (curation: Curation) => void;
  onDelete: (id: string) => void;
}

export function CurationCard({
  curation,
  onToggleActive,
  onManageContent,
  onEdit,
  onDelete,
}: CurationCardProps) {
  const videoIds = Array.isArray(curation.video_ids) ? curation.video_ids : [];

  return (
    <Card className="p-4">
      <div className="flex items-center gap-4">
        {/* 노출 순서 */}
        <div className="flex-shrink-0 w-20">
          <div className="text-sm text-muted-foreground">노출순서</div>
          <div className="text-lg font-semibold">
            {curation.active ? curation.priority : "-"}
          </div>
        </div>

        {/* 주제 타이틀 */}
        <div className="flex-1 min-w-0">
          <div className="text-sm text-muted-foreground">큐레이션 제목</div>
          <div className="font-medium truncate">{curation.title}</div>
        </div>

        {/* 노출 상태 */}
        <div className="flex-shrink-0">
          <div className="text-sm text-muted-foreground mb-2">노출상태</div>
          <div className="flex items-center gap-2">
            <Switch
              checked={curation.active}
              onCheckedChange={() =>
                onToggleActive(curation.id, curation.active)
              }
            />
            <span className="text-sm font-medium">
              {curation.active ? "노출" : "미노출"}
            </span>
          </div>
        </div>

        {/* 콘텐츠 수 */}
        <div className="flex-shrink-0">
          <div className="text-sm text-muted-foreground">콘텐츠</div>
          <div className="text-sm font-medium">{videoIds.length}/3</div>
        </div>

        {/* 액션 버튼 */}
        <div className="flex gap-2 flex-shrink-0">
          <Button variant="outline" size="sm" onClick={() => onEdit(curation)}>
            수정
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onManageContent(curation)}
          >
            콘텐츠 추가/변경
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => onDelete(curation.id)}
          >
            삭제
          </Button>
        </div>
      </div>
    </Card>
  );
}
