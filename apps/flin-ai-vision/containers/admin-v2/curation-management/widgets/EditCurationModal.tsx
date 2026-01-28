"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PriorityInput } from "../elements/PriorityInput";
import { DatePicker } from "../elements/DatePicker";
import type { EditCurationModalProps } from "../types";
import {
  curationFormSchema,
  type CurationFormSchema,
} from "../schemas/curation.schema";
import { formatDate } from "@/components/utils/formatter";

export function EditCurationModal({
  isOpen,
  onClose,
  curation,
  onSuccess,
}: EditCurationModalProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<CurationFormSchema>({
    resolver: zodResolver(curationFormSchema),
    defaultValues: curation
      ? {
          title: curation.title,
          subtitle: curation.subtitle || "",
          priority: curation.priority,
          start_date:
            curation.start_date && curation.start_date !== null
              ? formatDate(curation.start_date)
              : null,
          end_date:
            curation.end_date && curation.end_date !== null
              ? formatDate(curation.end_date)
              : null,
        }
      : {
          title: "",
          subtitle: "",
          priority: 0,
          start_date: null,
          end_date: null,
        },
  });

  const onSubmit = async (data: CurationFormSchema) => {
    try {
      await onSuccess(data);
      handleClose();
    } catch (error) {
      console.error(error);
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const priorityValue = watch("priority");

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>주제 수정</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
          {/* 주제 타이틀 */}
          <div className="space-y-2">
            <label htmlFor="edit-title" className="text-sm font-medium">
              주제 타이틀 <span className="text-destructive">*</span>
            </label>
            <Input
              id="edit-title"
              {...register("title")}
              placeholder="주제 타이틀을 입력해주세요 (최대 100자)"
              maxLength={100}
            />
            {errors.title && (
              <p className="text-sm text-destructive">{errors.title.message}</p>
            )}
          </div>

          {/* 서브 타이틀 */}
          <div className="space-y-2">
            <label htmlFor="edit-subtitle" className="text-sm font-medium">
              서브 타이틀 <span className="text-destructive">*</span>
            </label>
            <Input
              id="edit-subtitle"
              {...register("subtitle")}
              placeholder="서브 타이틀을 입력해주세요 (최대 300자)"
              maxLength={300}
            />
            {errors.subtitle && (
              <p className="text-sm text-destructive">
                {errors.subtitle.message}
              </p>
            )}
          </div>

          {/* 노출 순서 */}
          <PriorityInput
            value={priorityValue}
            onChange={(priority) => setValue("priority", priority)}
            error={errors.priority?.message}
          />

          {/* 시작일 */}
          <DatePicker
            id="edit-start-date"
            label="시작일 (선택)"
            value={watch("start_date")}
            onChange={(value) =>
              setValue("start_date", value, {
                shouldValidate: true,
              })
            }
            placeholder="시작일을 선택하세요"
            error={errors.start_date?.message}
          />

          {/* 종료일 */}
          <DatePicker
            id="edit-end-date"
            label="종료일 (선택)"
            value={watch("end_date")}
            onChange={(value) =>
              setValue("end_date", value, {
                shouldValidate: true,
              })
            }
            placeholder="종료일을 선택하세요"
            error={errors.end_date?.message}
          />

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              취소
            </Button>
            <Button type="submit">저장</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
