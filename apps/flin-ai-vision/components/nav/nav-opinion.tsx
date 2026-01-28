import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { SidebarGroup } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { amplitudeLogger } from "@/lib/amplitude";
import { AE } from "@/lib/amplitude/event-type";
import { Mail } from "lucide-react";
import { SUPPORT_LINK } from "../constants";

export function NavOpinion() {
  return (
    <QueryErrorResetBoundary>
      <SidebarGroup className="group-data-[collapsible=icon]:hidden">
        <Button
          asChild
          variant="ghost"
          className="text-left w-full justify-start"
        >
          <a
            href={SUPPORT_LINK}
            target="_blank"
            rel="noreferrer"
            onClick={() => {
              amplitudeLogger.logClick(AE.user.send_opinion);
            }}
            className="flex items-center gap-2"
          >
            <Mail className="h-4 w-4" />
            Flin에 의견보내기
          </a>
        </Button>
      </SidebarGroup>
    </QueryErrorResetBoundary>
  );
}
