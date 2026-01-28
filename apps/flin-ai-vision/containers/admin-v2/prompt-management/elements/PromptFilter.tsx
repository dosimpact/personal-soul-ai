import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PromptFilterProps {
  filterVersion: string;
  onFilterChange: (value: string) => void;
  onFilterReset: () => void;
}

export function PromptFilter({ filterVersion, onFilterChange, onFilterReset }: PromptFilterProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>필터</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center space-x-4">
          <Label htmlFor="filter-version">프롬프트 버전</Label>
          <Input
            id="filter-version"
            value={filterVersion}
            onChange={(e) => onFilterChange(e.target.value)}
            placeholder="버전으로 필터링 (예: 0.2)"
            className="w-64"
          />
          <Button variant="outline" onClick={onFilterReset}>
            필터 초기화
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
