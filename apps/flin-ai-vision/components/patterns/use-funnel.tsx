import { type ReactElement, type ReactNode, useEffect, useState } from "react";

interface FunnelStepProps {
  name: string;
  children: ReactNode;
}

export function useFunnel<T extends string>() {
  const [step, setStep] = useState<T | undefined>(undefined);

  const Step = (props: FunnelStepProps) => {
    return <>{props.children}</>;
  };

  const Funnel = ({
    children,
  }: { children: ReactElement<FunnelStepProps>[] }) => {
    // name이 현재 step 상태와 동일한 Step만 렌더링
    const targetStep = children.find(
      (childStep) => childStep.props.name === step,
    );

    if (!targetStep) return null;

    return targetStep;
  };

  Funnel.Step = Step;

  return [Funnel, setStep] as const;
}

// 가입방식 컴포넌트 정의
const 가입방식 = ({ onNext }: { onNext: () => void }) => {
  return (
    <div>
      <h1>가입방식 선택</h1>
      <button type="button" onClick={onNext}>
        다음
      </button>
    </div>
  );
};

// 주민번호 컴포넌트 정의
const 주민번호 = ({ onNext }: { onNext: () => void }) => {
  return (
    <div>
      <h1>주민번호 입력</h1>
      <button type="button" onClick={onNext}>
        다음
      </button>
    </div>
  );
};

export const Sample = () => {
  const [Funnel, setStep] = useFunnel<
    "가입방식" | "주민번호" | "집주소" | "가입성공"
  >();

  useEffect(() => {
    setStep("가입방식");
  }, [setStep]);

  return (
    <Funnel>
      <Funnel.Step name="가입방식">
        <가입방식 onNext={() => setStep("주민번호")} />
      </Funnel.Step>
      <Funnel.Step name="주민번호">
        <주민번호 onNext={() => setStep("집주소")} />
      </Funnel.Step>
    </Funnel>
  );
};
