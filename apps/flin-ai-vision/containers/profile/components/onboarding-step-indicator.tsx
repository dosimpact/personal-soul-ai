import React from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { OnboardingStep } from "../hooks/use-profile-onboarding-process";

interface OnboardingStepIndicatorProps {
  currentStep: OnboardingStep;
  className?: string;
}

interface StepConfig {
  number: number;
  label: string;
  step: OnboardingStep;
}

const STEPS: StepConfig[] = [
  { number: 1, label: "직무선택", step: "job" },
  { number: 2, label: "관심사 선택", step: "interests" },
  { number: 3, label: "유입경로", step: "inflow" },
];

/**
 * 온보딩 단계 표시 컴포넌트
 * 현재 진행 중인 단계를 시각적으로 표시
 */
export function OnboardingStepIndicator({
  currentStep,
  className,
}: OnboardingStepIndicatorProps) {
  const getStepIndex = (step: OnboardingStep): number => {
    switch (step) {
      case "job":
        return 0;
      case "interests":
        return 1;
      case "inflow":
        return 2;
      case "complete":
        return 3;
      default:
        return 0;
    }
  };

  const currentStepIndex = getStepIndex(currentStep);

  return (
    <div
      className={cn(
        "flex items-center justify-center gap-[22px] py-5 pr-[10px]",
        className
      )}
    >
      {STEPS.map((step, index) => {
        const isActive = index === currentStepIndex;
        const isCompleted = index < currentStepIndex;

        return (
          <React.Fragment key={step.step}>
            {/* 단계 아이템 */}
            <div className="flex flex-col justify-center items-center gap-[6px] md:flex-row ">
              {/* 원형 번호 아이콘 */}
              <div
                className={cn(
                  "flex items-center justify-center w-5 h-5 rounded-full",
                  isActive
                    ? "bg-flin-purple-4"
                    : isCompleted
                      ? "bg-flin-purple-4"
                      : "bg-[#DFDFDF]"
                )}
              >
                <span
                  className={cn(
                    "text-xs md:text-[12px] md:leading-[17px] font-bold text-white"
                  )}
                >
                  {step.number}
                </span>
              </div>

              {/* 단계 텍스트 */}
              <span
                className={cn(
                  "text-xs md:text-[20px] md:leading-[30px]",
                  isActive
                    ? "text-flin-purple-4 font-bold"
                    : isCompleted
                      ? "text-flin-purple-4 font-medium"
                      : "text-[#999999] font-medium"
                )}
              >
                {step.label}
              </span>
            </div>

            {/* 화살표 구분자 (마지막 단계가 아닐 때만 표시) */}
            {index < STEPS.length - 1 && (
              <div className="w-6 h-6 flex items-center justify-center">
                <ChevronRight
                  className="w-6 h-6 text-[#B7B7B7]"
                  strokeWidth={1.5}
                />
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
