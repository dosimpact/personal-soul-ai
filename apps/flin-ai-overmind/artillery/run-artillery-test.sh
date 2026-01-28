#!/bin/bash

# =============================================================================
# Artillery 부하 테스트 실행 스크립트
# =============================================================================
# 
# 사용법:
#   ./run-artillery-test.sh                    # 기본 테스트 실행
#   ./run-artillery-test.sh ramp                # 점진적 부하 증가 테스트
#   ./run-artillery-test.sh burst               # 동시 요청 폭주 테스트
#   ./run-artillery-test.sh video-search        # 비디오 검색 API 스트레스 테스트
# 
# =============================================================================

TEST_TYPE="${1:-default}"  # 기본값: default
REPORT_OUTPUT="${2:-}"     # 리포트 출력 파일 (선택사항)

case "$TEST_TYPE" in
  ramp)
    TEST_FILE="artillery-test-ramp.yml"
    TEST_NAME="점진적 부하 증가 테스트"
    ;;
  burst)
    TEST_FILE="artillery-test-burst.yml"
    TEST_NAME="동시 요청 폭주 테스트"
    ;;
  video-search|search)
    TEST_FILE="artillery-test-video-search.yml"
    TEST_NAME="비디오 검색 API 스트레스 테스트 (10명 동시 접속)"
    ;;
  default|*)
    TEST_FILE="artillery-test.yml"
    TEST_NAME="기본 부하 테스트"
    ;;
esac

echo "🚀 Artillery 부하 테스트 시작: $TEST_NAME"
echo "📄 테스트 파일: $TEST_FILE"
echo ""

# 환경변수 확인
if [ -z "$STAGE_URL" ]; then
  echo "❌ STAGE_URL 환경변수가 설정되지 않았습니다."
  echo "예시: export STAGE_URL=http://localhost:4000"
  exit 1
fi

if [ -z "$FLIN_AUTH_TOKEN" ]; then
  echo "⚠️  FLIN_AUTH_TOKEN 환경변수가 설정되지 않았습니다."
  echo "인증 토큰을 생성합니다..."
  
  # .env.local 파일에서 FLIN_SECRET_KEY 읽기 (상위 디렉토리에서 찾기)
  if [ -f "../.env.local" ]; then
    source ../.env.local
  elif [ -f ".env.local" ]; then
    source .env.local
    if [ -n "$FLIN_SECRET_KEY" ]; then
      # 해시 토큰 생성
      FLIN_AUTH_TOKEN=$(echo -n "flin-auth-token" | openssl dgst -sha256 -hmac "$FLIN_SECRET_KEY" | awk '{print $2}')
      export FLIN_AUTH_TOKEN
      echo "✅ 인증 토큰 생성 완료"
    else
      echo "❌ .env.local 파일에 FLIN_SECRET_KEY가 없습니다."
      echo "💡 pnpm auth:token 명령어로 토큰을 확인하거나 수동으로 설정하세요."
      exit 1
    fi
  else
    echo "❌ .env.local 파일을 찾을 수 없습니다."
    echo "💡 pnpm auth:token 명령어로 토큰을 확인하거나 수동으로 설정하세요."
    exit 1
  fi
fi

echo "📊 테스트 설정:"
echo "   Target URL: $STAGE_URL"
echo "   Auth Token: ${FLIN_AUTH_TOKEN:0:20}..."
echo ""

# 리포트 디렉토리 생성
mkdir -p reports

# Artillery 실행
if [ -n "$REPORT_OUTPUT" ]; then
  echo "📊 리포트 생성 모드: $REPORT_OUTPUT"
  pnpm exec artillery run "$TEST_FILE" --output "$REPORT_OUTPUT"
  
  # JSON 리포트가 생성된 경우 HTML 리포트도 생성
  if [[ "$REPORT_OUTPUT" == *.json ]]; then
    HTML_REPORT="${REPORT_OUTPUT%.json}.html"
    echo "📄 HTML 리포트 생성 중: $HTML_REPORT"
    pnpm exec artillery report "$REPORT_OUTPUT" --output "$HTML_REPORT"
    echo "✅ HTML 리포트 생성 완료: $HTML_REPORT"
  fi
else
  pnpm exec artillery run "$TEST_FILE"
fi

echo ""
echo "✅ 테스트 완료!"
echo ""
echo "📊 결과 분석:"
echo "   - 응답 시간 (평균, p95, p99) 확인"
echo "   - 성공률 및 에러율 확인"
echo "   - 초당 처리량 (RPS) 확인"
echo "   - 502 에러 발생 여부 확인 (연결 풀 고갈 지표)"

if [ "$TEST_TYPE" == "video-search" ] || [ "$TEST_TYPE" == "search" ]; then
  echo ""
  echo "📈 비디오 검색 API 스트레스 테스트 결과:"
  echo "   - 10명의 동시 사용자 처리 능력 확인"
  echo "   - 서버의 최대 처리 한계 확인"
  echo ""
  echo "💡 리포트 생성 방법:"
  echo "   ./run-artillery-test.sh video-search reports/video-search-stress-test.json"
fi
