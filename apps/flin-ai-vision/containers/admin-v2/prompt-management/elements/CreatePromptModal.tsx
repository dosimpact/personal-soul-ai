import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { PromptUpsertRequest } from "../types";
import { PROMPT_TYPES } from "../types";

interface CreatePromptModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  createForm: PromptUpsertRequest;
  onFormChange: (field: keyof PromptUpsertRequest, value: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

export function CreatePromptModal({
  isOpen,
  onOpenChange,
  createForm,
  onFormChange,
  onSubmit,
  onCancel,
}: CreatePromptModalProps) {
  const [isSystemPromptExpanded, setIsSystemPromptExpanded] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button>새 프롬프트 생성</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>새 프롬프트 생성</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="prompt_version">프롬프트 버전</Label>
            <Input
              id="prompt_version"
              value={createForm.prompt_version}
              onChange={(e) => onFormChange("prompt_version", e.target.value)}
              placeholder="예: 0.0.1"
            />
          </div>
          <div>
            <Label htmlFor="prompt_type">프롬프트 타입</Label>
            <Select
              value={createForm.prompt_type}
              onValueChange={(value) => onFormChange("prompt_type", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="프롬프트 타입을 선택하세요" />
              </SelectTrigger>
              <SelectContent>
                {PROMPT_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label htmlFor="system_prompt">시스템 프롬프트</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() =>
                  setIsSystemPromptExpanded(!isSystemPromptExpanded)
                }
                className="h-6 px-2"
              >
                {isSystemPromptExpanded ? (
                  <>
                    <ChevronUp className="h-4 w-4 mr-1" />
                    접기
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4 mr-1" />
                    펼치기
                  </>
                )}
              </Button>
            </div>
            <Textarea
              id="system_prompt"
              value={createForm.system_prompt}
              onChange={(e) => onFormChange("system_prompt", e.target.value)}
              placeholder="시스템 프롬프트를 입력하세요"
              rows={isSystemPromptExpanded ? 8 : 3}
            />
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onCancel}>
              취소
            </Button>
            <Button onClick={onSubmit}>생성</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
