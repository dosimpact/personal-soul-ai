import { PromptCard } from "../elements/PromptCard";
import type { PromptManagement } from "../types";

interface PromptListProps {
  prompts: PromptManagement[];
  isLoading: boolean;
  editingPrompt: PromptManagement | null;
  onEditToggle: (prompt: PromptManagement) => void;
  onUpdate: (prompt: PromptManagement) => void;
  onEditingChange: (field: keyof PromptManagement, value: string) => void;
}

export function PromptList({
  prompts,
  isLoading,
  editingPrompt,
  onEditToggle,
  onUpdate,
  onEditingChange
}: PromptListProps) {
  if (isLoading) {
    return <div className="text-center py-8">로딩 중...</div>;
  }

  if (prompts.length === 0) {
    return <div className="text-center py-8 text-gray-500">프롬프트가 없습니다.</div>;
  }

  return (
    <div className="space-y-4">
      {prompts.map((prompt) => (
        <PromptCard
          key={prompt.id}
          prompt={prompt}
          editingPrompt={editingPrompt}
          onEditToggle={onEditToggle}
          onUpdate={onUpdate}
          onEditingChange={onEditingChange}
        />
      ))}
    </div>
  );
}
