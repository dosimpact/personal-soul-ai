"use client";

import { Input } from "@/components/ui/input";

interface PriorityInputProps {
  value: number;
  onChange: (value: number) => void;
  error?: string;
}

export function PriorityInput({ value, onChange, error }: PriorityInputProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === "") {
      onChange(0);
    } else {
      const num = Number.parseInt(val, 10);
      if (!Number.isNaN(num)) {
        onChange(num);
      }
    }
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">
        노출 순서 <span className="text-destructive">*</span>
      </label>
      <Input
        type="number"
        value={value || ""}
        onChange={handleChange}
        placeholder="숫자를 입력해주세요"
        min={1}
      />
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
