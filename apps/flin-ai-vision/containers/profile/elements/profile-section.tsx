import type React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

interface ProfileSectionProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
  showSeparator?: boolean;
}

export function ProfileSection({
  title,
  children,
  className,
  showSeparator = true,
}: ProfileSectionProps) {
  return (
    <div className={cn("w-full", className)}>
      <Card className="border-0 shadow-none bg-transparent">
        {title && (
          <CardHeader className="pb-4 px-0">
            <h3 className="text-lg font-medium text-gray-900">{title}</h3>
          </CardHeader>
        )}
        <CardContent className="px-0">{children}</CardContent>
      </Card>
      {showSeparator && <Separator className="my-6" />}
    </div>
  );
}
