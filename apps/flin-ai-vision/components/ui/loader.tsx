"use client";
import { cn } from "@/lib/utils";
import { BeatLoader } from "react-spinners";

const Loader = ({
  size = 16,
  className,
  color = "#7333e0",
}: {
  size?: number;
  className?: string;
  color?: string;
}) => {
  return (
    <div className={cn("w-full flex justify-center", className)}>
      <BeatLoader color={color} size={size} />
    </div>
  );
};

export default Loader;

export const LoaderFullScreen = () => {
  return (
    <div className="flex min-h-[300px] items-center justify-center">
      <Loader />
    </div>
  );
};
