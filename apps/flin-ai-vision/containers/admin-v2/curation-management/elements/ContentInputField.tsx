"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";

interface ContentInputFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function ContentInputField({
  label,
  value,
  onChange,
  disabled = false,
}: ContentInputFieldProps) {
  const [isEditing, setIsEditing] = useState(!value);
  const [inputValue, setInputValue] = useState(value);

  const handleRegister = () => {
    if (!inputValue.trim()) {
      return;
    }
    onChange(inputValue);
    setIsEditing(false);
  };

  const handleChange = () => {
    setIsEditing(true);
    setInputValue("");
    onChange("");
  };

  if (!isEditing && value) {
    return (
      <div className="space-y-2">
        <label className="text-sm font-medium">{label}</label>
        <div className="flex gap-2">
          <Input value={value} disabled className="flex-1" />
          <Button variant="outline" onClick={handleChange} disabled={disabled}>
            변경하기
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">{label}</label>
      <div className="flex gap-2">
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="유튜브 영상 링크를 입력해주세요"
          disabled={disabled}
          className="flex-1"
        />
        <Button
          variant="default"
          onClick={handleRegister}
          disabled={disabled || !inputValue.trim()}
        >
          등록하기
        </Button>
      </div>
    </div>
  );
}
