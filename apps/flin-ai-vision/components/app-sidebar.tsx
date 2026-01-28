"use client";

import * as React from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import Spacing from "./ui/spacing";
import { NavOpinion } from "./nav/nav-opinion";
import NavNewSummary from "./nav/nav-new-summary";
import { HistoryLoader } from "./nav/index";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props} className="relative h-full min-h-0">
      <SidebarHeader>
        <SidebarTrigger />
        <NavNewSummary />
      </SidebarHeader>

      <SidebarContent>
        <HistoryLoader />
      </SidebarContent>

      <SidebarFooter>
        <NavOpinion />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
