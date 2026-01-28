export const AE = {
  header: {
    free_trial: "header:free_trial",
  },
  summary: {
    start: "summary:start",
    core: "summary:core", // 핵심 요약 탭 클릭
    article: "summary:article", // 아티클 요약 탭 클릭
    qna: "summary:qna", // Q&A 요약 탭 클릭
    vote: "summary:vote", // 요약 투표 기능 사용
    survey_good: "summary:survey_good",
    survey_bad: "summary:survey_bad",
    new_summary: "summary:new_summary", // 새로운 요약 생성
    problem: "summary:problem", // 요약 문제 발생
    retry_request: "summary:retry_request", // 요약 재생성 요청
  },
  user: {
    send_opinion: "user:send_opinion", // 사용자 의견 전송
    logout: "user:logout", // 사용자 로그아웃
    login: "user:login", // 사용자 로그인
    login_modal_google: "user:login_modal_google", // 구글 로그인 모달 창
  },
  curation: {
    topic_view: "curation:topic_view", // 큐레이션 섹션 뷰포트 노출
    content_click: "curation:content_click", // 큐레이션 카드 클릭
    one_line_click: "curation:one_line_click", // 간편 요약 버튼 클릭
    not_interest: "curation:not_interest", // 관심없는 주제예요 클릭
  },
};

// 이벤트 속성 타입 정의
export interface NotInterestEventProperties {
  topic_id: string; // curation table id
  topic_title: string; // 주제
  topic_subtitle: string; // 서브타이틀
  video_ids: string[]; // 큐레이션 video id 배열로 입력
}
