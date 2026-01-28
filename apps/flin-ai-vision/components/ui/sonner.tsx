"use client";

import { useTheme } from "next-themes";
import { Toaster as Sonner } from "@/components/sonnar";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      position="bottom-center"
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast: `group toast 
          group-[.toaster]:bg-neutral-800 
          group-[.toaster]:text-white 
          group-[.toaster]:border-border 
          group-[.toaster]:shadow-lg
          !rounded-full !py-2 !px-6
          `,
          description: "group-[.toast]:text-muted-foreground",
          actionButton:
            "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton:
            "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
