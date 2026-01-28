import Link from "next/link";
import { Button } from "../ui/button";
import { SidebarGroup } from "../ui/sidebar";
import { amplitudeLogger } from "@/lib/amplitude";
import { AE } from "@/lib/amplitude/event-type";

const PlusIcon = ({
  size = 20,
  className,
}: {
  size?: number;
  className?: string;
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Plus Icon"
    className={className}
  >
    <rect width="20" height="20" rx="10" fill="currentColor" />
    <path
      d="M10 6.5V13.5"
      stroke="white"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M6.5 10H13.5"
      stroke="white"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

function NavNewSummary() {
  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden px-0">
      <Button
        variant={"ghost"}
        className="h-[60px] w-[full] hover:bg-flin-purple-2 justify-start 
        [&_svg]:size-[20px] [&_svg]:text-[#777777] [&_svg]:hover:text-flin-purple-4"
        asChild
      >
        <Link
          href="/"
          onClick={() => {
            amplitudeLogger.logClick(AE.summary.new_summary);
          }}
        >
          <PlusIcon className="text-flin-purple-4" />
          <span>새 요약하기</span>
        </Link>
      </Button>
    </SidebarGroup>
  );
}

/* 이 방식은 SVG 내부 스타일보다 우선순위가 낮음 */
// hover:[&_svg]:text-flin-purple-4

export default NavNewSummary;
