import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getDefaultAvatarUrl } from "../utils/profile.utils";
import { cn } from "@/lib/utils";

interface ProfileAvatarProps {
  avatarUrl?: string | null;
  fullName?: string | null;
  username?: string | null;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  onClick?: () => void;
}

const sizeClasses = {
  sm: "h-8 w-8",
  md: "h-12 w-12",
  lg: "h-16 w-16",
  xl: "h-24 w-24",
};

/**
 * 첫 글자에 따라 배경 색상을 반환하는 함수
 */
function getAvatarColor(initial: string): string {
  const charCode = initial.charCodeAt(0);
  const colorPalette = [
    "bg-blue-500",
    "bg-purple-500",
    "bg-pink-500",
    "bg-red-500",
    "bg-orange-500",
    "bg-yellow-500",
    "bg-green-500",
    "bg-teal-500",
    "bg-cyan-500",
    "bg-indigo-500",
    "bg-violet-500",
    "bg-fuchsia-500",
    "bg-rose-500",
    "bg-amber-500",
    "bg-emerald-500",
    "bg-sky-500",
  ];
  
  // 문자 코드를 사용하여 일관된 색상 선택
  const index = charCode % colorPalette.length;
  return colorPalette[index];
}

export function ProfileAvatar({
  avatarUrl,
  fullName,
  username,
  size = "lg",
  className,
  onClick,
}: ProfileAvatarProps) {
  // 이름이나 닉네임에서 첫 글자 추출
  const getInitials = () => {
    if (fullName) {
      return fullName.charAt(0).toUpperCase();
    }
    if (username) {
      return username.charAt(0).toUpperCase();
    }
    return "U";
  };

  const initial = getInitials();
  const backgroundColorClass = getAvatarColor(initial);
  
  // avatarUrl이 있을 때만 이미지 표시, 없으면 기본값 사용하지 않고 fallback만 표시
  const displayAvatarUrl = avatarUrl || undefined;

  return (
    <div className={cn("flex justify-center", className)}>
      <Avatar
        className={cn(
          sizeClasses[size],
          onClick && "cursor-pointer hover:opacity-80 transition-opacity"
        )}
        onClick={onClick}
      >
        {displayAvatarUrl && (
          <AvatarImage
            src={displayAvatarUrl}
            alt={fullName || username || "프로필 이미지"}
            className="object-cover"
          />
        )}
        <AvatarFallback className={cn(backgroundColorClass, "text-white font-semibold")}>
          {initial}
        </AvatarFallback>
      </Avatar>
    </div>
  );
}
