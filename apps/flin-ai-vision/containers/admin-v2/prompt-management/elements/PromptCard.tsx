import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { PromptManagement } from "../types";
import { PROMPT_TYPES } from "../types";

interface PromptCardProps {
  prompt: PromptManagement;
  editingPrompt: PromptManagement | null;
  onEditToggle: (prompt: PromptManagement) => void;
  onUpdate: (prompt: PromptManagement) => void;
  onEditingChange: (field: keyof PromptManagement, value: string) => void;
}

export function PromptCard({
  prompt,
  editingPrompt,
  onEditToggle,
  onUpdate,
  onEditingChange,
}: PromptCardProps) {
  const isEditing = editingPrompt?.id === prompt.id;
  const [isSystemPromptExpanded, setIsSystemPromptExpanded] = useState(false);

  // 날짜 포맷팅
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("ko-KR");
  };

  // 프롬프트 타입 표시 텍스트
  const getPromptTypeDisplay = (type: string | null) => {
    if (!type) return "N/A";
    return type;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <CardTitle className="text-lg">
                {getPromptTypeDisplay(prompt.prompt_type)}
              </CardTitle>
              <Badge variant="secondary" className="bg-yellow-300">
                Version: {prompt.prompt_version}
              </Badge>
              <Badge variant="outline">ID: {prompt.id}</Badge>
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-500">
              <span>생성: {formatDate(prompt.created_at)}</span>
              <span>수정: {formatDate(prompt.updated_at)}</span>
              <span>수정 횟수: {prompt.version}</span>
            </div>
          </div>
          <Button variant="outline" onClick={() => onEditToggle(prompt)}>
            {isEditing ? "취소" : "수정"}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {isEditing && (
            <div>
              <Label className="text-sm font-medium">프롬프트 타입</Label>
              <Select
                value={editingPrompt.prompt_type || ""}
                onValueChange={(value) => onEditingChange("prompt_type", value)}
              >
                <SelectTrigger className="mt-2">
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
          )}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="text-sm font-medium">시스템 프롬프트</Label>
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
            {isEditing ? (
              <div className="space-y-2">
                <Textarea
                  value={editingPrompt.system_prompt || ""}
                  onChange={(e) =>
                    onEditingChange("system_prompt", e.target.value)
                  }
                  rows={isSystemPromptExpanded ? 8 : 3}
                  className="mt-2"
                />
                <div className="flex justify-end space-x-2">
                  <Button onClick={() => onUpdate(editingPrompt)} size="sm">
                    저장
                  </Button>
                </div>
              </div>
            ) : (
              <div className="mt-2 p-3 bg-gray-50 rounded-md">
                <pre
                  className={`whitespace-pre-wrap text-sm overflow-hidden transition-all ${
                    !isSystemPromptExpanded ? "max-h-[4.5rem]" : "max-h-none"
                  }`}
                >
                  {prompt.system_prompt || "내용 없음"}
                </pre>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
