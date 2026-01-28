"use client";

import { useMemo } from "react";
import { CurationCard } from "../elements/CurationCard";
import type { Curation } from "../types";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";

interface CurationListWidgetProps {
  curations: Curation[];
  isLoading: boolean;
  onToggleActive: (id: string, currentActive: boolean) => void;
  onManageContent: (curation: Curation) => void;
  onEdit: (curation: Curation) => void;
  onDelete: (id: string) => void;
  onPriorityChange?: (curations: Curation[]) => void | Promise<void>;
}

interface SortableCurationCardProps {
  curation: Curation;
  onToggleActive: (id: string, currentActive: boolean) => void;
  onManageContent: (curation: Curation) => void;
  onEdit: (curation: Curation) => void;
  onDelete: (id: string) => void;
}

function SortableCurationCard({
  curation,
  onToggleActive,
  onManageContent,
  onEdit,
  onDelete,
}: SortableCurationCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: curation.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="relative">
      <div
        {...attributes}
        {...listeners}
        className="absolute left-0 top-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing p-2 text-muted-foreground hover:text-foreground"
      >
        <GripVertical className="h-5 w-5" />
      </div>
      <div className="pl-10">
        <CurationCard
          curation={curation}
          onToggleActive={onToggleActive}
          onManageContent={onManageContent}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </div>
    </div>
  );
}

export function CurationListWidget({
  curations,
  isLoading,
  onToggleActive,
  onManageContent,
  onEdit,
  onDelete,
  onPriorityChange,
}: CurationListWidgetProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const activeCurations = curations.filter((c) => c.active);
  const inactiveCurations = curations.filter((c) => !c.active);

  const skeletonKeys = useMemo(
    () => Array.from({ length: 3 }, (_, i) => `skeleton-${Date.now()}-${i}`),
    []
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = activeCurations.findIndex((c) => c.id === active.id);
      const newIndex = activeCurations.findIndex((c) => c.id === over.id);

      const newActiveCurations = arrayMove(activeCurations, oldIndex, newIndex);

      // priority 업데이트
      const updatedCurations = newActiveCurations.map((curation, index) => ({
        ...curation,
        priority: index + 1,
      }));

      if (onPriorityChange) {
        await onPriorityChange([...updatedCurations, ...inactiveCurations]);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {skeletonKeys.map((key) => (
          <div key={key} className="h-24 bg-muted animate-pulse rounded-lg" />
        ))}
      </div>
    );
  }

  if (curations.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        등록된 큐레이션이 없습니다.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 노출 중인 큐레이션 */}
      {activeCurations.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-semibold">노출 중</h2>
            <span className="text-sm text-muted-foreground">
              ({activeCurations.length})
            </span>
          </div>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={activeCurations.map((c) => c.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-4">
                {activeCurations.map((curation) => (
                  <SortableCurationCard
                    key={curation.id}
                    curation={curation}
                    onToggleActive={onToggleActive}
                    onManageContent={onManageContent}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>
      )}

      {/* 미노출 큐레이션 */}
      {inactiveCurations.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-semibold">미노출</h2>
            <span className="text-sm text-muted-foreground">
              ({inactiveCurations.length})
            </span>
          </div>
          <div className="space-y-4">
            {inactiveCurations.map((curation) => (
              <CurationCard
                key={curation.id}
                curation={curation}
                onToggleActive={onToggleActive}
                onManageContent={onManageContent}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
