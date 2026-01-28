import type { LandingData } from "@/containers/landing/types";
import { FlinLogo } from "@/components/icons/flin";

const hrefMap = {
  landingPage: "#",
  heroSection: "#hero-section",
  featuresSection: "#features-section",
  testimonialsSection: "#testimonials-section",
  ctaSection: "#cta-section",
};

export const useLandingData = (): LandingData => {
  const koData: LandingData = {
    headerData: {
      logo: {
        text: "Flin AI ",
        icon: <FlinLogo size={21} />,
        href: hrefMap.landingPage,
      },
      navigation: [
        { label: "사전예약", href: hrefMap.heroSection },
        { label: "주요 기능", href: hrefMap.featuresSection },
        { label: "추천 사용자", href: hrefMap.testimonialsSection },
      ],
      actions: {
        login: "로그인",
        getStarted: "시작하기",
      },
    },
    // ·•●☉
    heroData: {
      badge: "사전 예약",
      title:
        "쏟아지는 트렌드를 3분만에 이해하게 해주는 <br/> 맞춤형 추천·요약 서비스 <strong>플린 AI</strong>",
      title_mo:
        "쏟아지는 트렌드를 <br/>3분만에 이해하게 해주는 <br/> 맞춤형 추천·요약 서비스 <strong>플린 AI</strong>",
      description: "트렌드와 핵심을 모두 놓치지 않고 빠르게 성장하세요!",
      primaryCTA: "무료로 시작하기",
      primaryCTAhref: "/summary/alpha", // TODO duplicated 후 다른 url
      secondaryCTA: "기능 보기",
      secondaryCTAhref: hrefMap.featuresSection,
      features: ["핵심 트렌드 제안", "일괄 요약 & 인사이트", "전문 요약"],
      dashboardImageUrl:
        "https://inicpwdcpxuxfhglrcyy.supabase.co/storage/v1/object/public/landing//landing-flin-summary-b-hero-1.gif",
      dashboardImageAlt: "YouTube 콘텐츠 요약 대시보드",
    },
    features: {
      titleBadge: "주요 기능",
      title: "플린 AI는 다음과 같은 편의성을 제공해요!",
      featureList: [
        {
          title: "1시간짜리 영상 3개, <br/>한 번으로 요약으로 끝내기",
          description:
            "여러 개의 트렌드 영상을 하나로 정리해달라고 요청해 보세요. 봐야 했던 많은 정보를 핵심만 빠르게 파악할 수 있도록 돕습니다.",
          image:
            "https://inicpwdcpxuxfhglrcyy.supabase.co/storage/v1/object/public/landing//landing-flin-summary-feature1.png",
          imageAlt: "한 번으로 요약으로 끝내기",
        },
        {
          title: "내 업무와 관심사에<br/>딱! 맞는 트렌드 제안",
          description:
            "직무와 관심 분야를 알려주시면 정보를 기반으로 탐색하지 않아도 지금 당신에게 필요한 콘텐츠를 제안합니다.",
          image:
            "https://inicpwdcpxuxfhglrcyy.supabase.co/storage/v1/object/public/landing//landing-flin-summary-feature2.png",
          imageAlt: "내 업무와 관심사에 딱! 맞는 트렌드 제안.",
        },
        {
          title: "궁금증을 가장 먼저<br/>해소해 주는 QnA",
          description:
            "영상에서 꼭 알아야 할 주요 포인트를 기반으로 떠오르는 궁금함을 질문과 답변 형태로 정리해 드립니다.",
          image:
            "https://inicpwdcpxuxfhglrcyy.supabase.co/storage/v1/object/public/landing//landing-flin-summary-feature3.png",
          imageAlt: "내 업무와 관심사에 딱! 맞는 트렌드 제안.",
        },
      ],
    },
    testimonials: {
      badge: "이런 분들께 필요합니다",
      title: "직무별 맞춤형 인사이트로",
      titleHighlight: "업무 효율을 극대화하세요",
      description: "각 직무의 특성에 맞는 트렌드와 인사이트를 제공하여",
      descriptionHighlight: "업무 생산성과 경쟁력을 한 단계 높여드립니다",
      bottomCTA: {
        description: "당신의 직무에 맞는 맞춤형 인사이트를 경험해보세요",
        buttonText: "무료 체험 시작하기 →",
      },
      testimonialsCardImgs: [
        {
          src: "/static/landing/flin-landing-persona-1.png",
          alt: "testimonials-1",
        },
        {
          src: "/static/landing/flin-landing-persona-2.png",
          alt: "testimonials-2",
        },
        {
          src: "/static/landing/flin-landing-persona-3.png",
          alt: "testimonials-3",
        },
        {
          src: "/static/landing/flin-landing-persona-4.png",
          alt: "testimonials-4",
        },
      ],
      testimonials: [
        {
          quote:
            "AI 인사이트 요약으로 지식을 한단계 업그레이드 하고 싶은 성장에 목 마른 개발자",
          question:
            "다른 회사들은 어떤 AI 기술을 쓰지? 기술 컨퍼런스 언제 다 챙겨보지?",
          targets: [
            "구글 I/O, Naver Deview 등 주요 기업의 기술 컨퍼런스 인사이트 요약.",
            "업무 생산성을 높여줄 기술 사용법 요약",
          ],
          author: "김지영",
          role: "개발자",
          rating: 5,
        },
        {
          quote: "최신 디자인 트렌드를 민감하게 팔로업 하고싶은 디자이너",
          question:
            "매일 들려오는 론칭 소식, 사람들은 어떤 디자인에 반응하고 좋아하지?",
          targets: [
            "새로운 서비스의 UX 패턴 분석 인사이트 ",
            "빅테크 기업의  디자인 컨퍼런스 소식 요약",
          ],
          author: "박민수",
          role: "디자이너",
          rating: 5,
        },
        {
          quote:
            "늘 시간이 부족한 PM을 위해 정보 소싱 시간 최소화하고 전략적 판단을 위한 인사이트를 확보세요! ",
          question:
            "시장 동향, 사용자 트렌드, 경쟁사 벤치마킹 다 언제 챙겨보지?",
          targets: [
            "AI SaaS 제품 전략 등 주요 업계 트렌드 한눈에 보기",
            "해외/국내 주요 컨퍼런스 세션 요약 ",
          ],
          author: "박서연",
          role: "PM",
          rating: 5,
        },
        {
          quote:
            "SNS, 광고, 콘텐츠 마케팅 등 실무에 바로 적용 가능한 정보를 원하는 마케터  ",
          question:
            "급변하는 플랫폼 변화에 민첩하게 대응할 수 있는 마케팅 전략은 뭘까?",
          targets: [
            "실무에 바로 적용 가능한 정보 ",
            "트렌드 분석과 소비자 인사이트 확보",
          ],
          author: "이영희",
          role: "마케터",
          rating: 5,
        },
      ],
    },
    ctaData: {
      title:
        "정보는 넘치고, 시간은 부족할 때 <br/> 플린 AI 가 당신만을 위한 인사이트를 골라드립니다.",
      description: "AI로 한단계 생산성과 성장을 업그레이드 하세요.",
      primaryCTA: "무료로 시작하기",
      primaryCTAhref: "/summary/alpha",
      secondaryCTA: "기능 보기",
      secondaryCTAhref: hrefMap.featuresSection,
      disclaimer: "플린 AI의 기능을 사전 예약으로 미리 만나보세요.",
    },
  };

  return koData;
};
