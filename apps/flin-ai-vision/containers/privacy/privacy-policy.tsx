"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold mb-2">
              개인정보처리방침
            </CardTitle>
            <p className="text-muted-foreground">
              Flin AI 이용자의 자유와 권리 보호에 따른 서비스 제공을 위해
              이용자에게 개인정보의 처리와 보호에 관한 절차 및 기준을
              안내합니다.
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              시행일자: 2025년 07월 11일
            </p>
          </CardHeader>
          <CardContent className="space-y-8">
            <section>
              <h2 className="text-xl font-semibold mb-4">
                개인정보 수집・처리 안내
              </h2>
              <div className="space-y-4">
                <h3 className="text-lg font-semibold mb-3">
                  서비스 이용 시 수집정보
                </h3>
                <p className="text-sm text-muted-foreground">
                  이용자가 서비스 이용 시 수집되는 개인정보는 아래와 같으며
                  사용자 동의 후 처리하고 있습니다.
                </p>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-gray-300 text-sm">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="border border-gray-300 p-2 text-left">
                          수집 및 이용 목적
                        </th>
                        <th className="border border-gray-300 p-2 text-left">
                          수집 항목
                        </th>
                        <th className="border border-gray-300 p-2 text-left">
                          보유 및 이용기간
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-gray-300 p-2">
                          서비스 이용을 위한 회원가입 및 이용자 식별
                        </td>
                        <td className="border border-gray-300 p-2">
                          • 회원가입 방법: Google
                          <br />
                          [필수] 구글 닉네임, 프로필 사진, 이메일 주소,
                          직군/관심사/유입경로 정보
                        </td>
                        <td className="border border-gray-300 p-2">
                          회원 탈퇴 시 또는 서비스 종료 시 까지
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-gray-300 p-2">
                          서비스 이용자 문의
                        </td>
                        <td className="border border-gray-300 p-2">
                          [필수] 이메일 주소
                        </td>
                        <td className="border border-gray-300 p-2">
                          회원 탈퇴 시 또는 법정의무 보유기간(3년) 까지 보관
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-gray-300 p-2">
                          부정 이용 방지
                        </td>
                        <td className="border border-gray-300 p-2">
                          [필수] 이메일 주소
                        </td>
                        <td className="border border-gray-300 p-2">
                          회원 탈퇴 후 30일까지
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-gray-300 p-2">
                          프로필 관리
                        </td>
                        <td className="border border-gray-300 p-2">
                          [필수] 닉네임, 프로필 사진, 이메일 주소, 직군/관심사
                          정보
                        </td>
                        <td className="border border-gray-300 p-2">
                          회원 탈퇴 시 까지
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-gray-300 p-2">
                          마케팅 동의
                        </td>
                        <td className="border border-gray-300 p-2">
                          [선택] 이메일 주소
                        </td>
                        <td className="border border-gray-300 p-2">
                          동의한 날부터 회원 탈퇴 또는 마케팅 수신 동의 철회 시
                          까지
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <ul className="list-disc list-inside space-y-1 ml-4 text-sm text-muted-foreground">
                  <li>
                    회원가입 및 로그인 시 위 정보 이외의 다른 개인정보는
                    저장하지 않습니다.
                  </li>
                  <li>
                    서비스 이용 과정에서 서비스 개선을 위한 정보가 자동으로
                    생성되어 수집될 수 있습니다.
                    <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                      <li>
                        IP주소, 쿠키, 디바이스 및 브라우저 정보, 조회된 도메인,
                        방문 웹페이지, 이용통신사 구분, 이용기록, 불량 이용기록
                        등의 서비스 이용 기록
                      </li>
                    </ul>
                  </li>
                </ul>
              </div>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold mb-4">
                개인정보의 수집 방법
              </h2>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  회원 관리, 서비스 제공・개선 등을 위해 다음의 방식으로
                  개인정보를 수집합니다.
                </p>
                <ol className="list-decimal list-inside space-y-1 ml-4 text-sm text-muted-foreground">
                  <li>
                    회사는 이용자가 서비스 이용 과정에서 입력하는 방식(예:
                    이용자 문의)
                  </li>
                  <li>SNS 연동 회원가입과 같은 연계 서비스로부터 전달</li>
                  <li>
                    서비스 개선과 사용자 반응 파악을 위한 이용통계 수집툴에서
                    수집
                  </li>
                  <li>
                    서비스를 이용하는 과정에 쿠키, 접속로그 등 자동으로 생성 및
                    수집
                  </li>
                </ol>
                <p className="text-sm text-muted-foreground">
                  회사는 위의 개인정보 목적 외에 개인정보의 추가적인
                  이용・제공을 하지 않습니다.
                </p>
              </div>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold mb-4">
                개인정보의 처리 및 보유기간
              </h2>
              <div className="space-y-3">
                <ul className="list-disc list-inside space-y-2 ml-4 text-sm text-muted-foreground">
                  <li>
                    회사는 법령에 따른 개인정보 보유 및 이용기간 또는
                    이용자로부터 개인정보를 수집 시에 동의 받은 개인정보 보유 및
                    이용기간 내에서 개인정보를 처리 및 보유합니다.
                    <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                      <li>
                        원칙적으로 이용자의 서비스 해지(회원 탈퇴) 시 보유하는
                        개인정보를 지체 없이 파기합니다.
                      </li>
                      <li>
                        단, 계정 도용 등으로 인한 피해 발생 시 복구와 피해자
                        보호 등을 위하여 회원탈퇴 일로부터 14일간 개인정보를
                        임시로 보유한 후 파기할 수 있습니다.
                      </li>
                      <li>
                        이용자에게 개인정보 보관기간에 대해 별도의 동의를 얻은
                        경우 또는 법령에서 일정 기간 정보보관 의무를 부과하는
                        경우에는 해당 기간 동안 개인정보를 안전하게 보관합니다.
                      </li>
                    </ul>
                  </li>
                  <li>
                    회사가 수집한 개인정보는 이용자로부터 개인정보 수집 시에
                    동의 받은 개인정보 보유・이용기간 내 또는 관련법령에 따른
                    개인정보 보유・이용기간 내 처리하고 해당 목적이 달성 및 보유
                    이용기간이 경과할 시에는 지체없이 해당 개인 정보를
                    파기합니다.
                    <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                      <li>
                        이용자로부터 동의 받은 개인정보 보유기간이 경과하거나
                        처리목적이 달성되었음에도 불구하고 다른 법령에 따라
                        개인정보를 계속 보존하여야 하는 경우에는, 해당
                        개인정보를 별도의 데이터베이스(DB)로 또는 테이블로
                        옮기거나 보관장소를 달리하여 보존합니다.
                      </li>
                    </ul>
                  </li>
                </ul>
              </div>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold mb-4">
                개인정보 처리 위탁 및 제공
              </h2>
              <div className="space-y-4">
                <h3 className="text-lg font-semibold mb-3">
                  개인정보의 제3자 제공
                </h3>
                <p className="text-sm text-muted-foreground">
                  이용자의 개인정보를 &apos;개인정보의 수집 및 이용에 관한
                  안내&apos;에서 명시한 범위 내에서만 처리하며, 이용자의 동의,
                  법률의 특별한 규정 등 개인정보 보호법에 해당하는 경우에만
                  개인정보를 제3자에게 제공합니다.
                </p>

                <h3 className="text-lg font-semibold mb-3">
                  개인정보의 처리 위탁
                </h3>
                <p className="text-sm text-muted-foreground">
                  회사는 원활한 개인정보 업무처리를 위하여 다음과 같이 개인정보
                  처리업무를 위탁하고 있습니다.
                </p>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-gray-300 text-sm">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="border border-gray-300 p-2 text-left">
                          수탁 업체
                        </th>
                        <th className="border border-gray-300 p-2 text-left">
                          위탁업무
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-gray-300 p-2">Tally</td>
                        <td className="border border-gray-300 p-2">
                          폼 활용 데이터 수집
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-gray-300 p-2">
                          Supabase Auth
                        </td>
                        <td className="border border-gray-300 p-2">
                          서비스 제공을 위한 회원가입 및 이용자 식별
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-gray-300 p-2">
                          Amplitude
                        </td>
                        <td className="border border-gray-300 p-2">
                          서비스 사용성 분석 및 개선
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <ul className="list-disc list-inside space-y-1 ml-4 text-sm text-muted-foreground">
                  <li>
                    위탁계약 체결 시 관련법령에 따라 수탁자가 개인정보를
                    안전하게 처리하는지를 감독하고 있습니다.
                  </li>
                  <li>
                    위탁업무의 내용이나 수탁자가 추가, 변경될 경우에는 변경
                    사항을 확인하실 수 있도록 지체없이 변경 및 본 개인정보
                    처리방침을 통하여 공개하도록 하겠습니다.
                  </li>
                </ul>

                <h3 className="text-lg font-semibold mb-3">
                  개인정보의 국외 이전
                </h3>
                <p className="text-sm text-muted-foreground">
                  회사는 개인정보를 국외의 다른 사업자에게 제공하지 않습니다.
                  다만, 정보통신서비스의 제공에 관한 계약 이행 및 이용자 편의
                  증진 등을 위하여 다음과 같이 개인정보 처리 업무를 국외에
                  전송하고 있습니다.
                </p>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-gray-300 text-sm">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="border border-gray-300 p-2 text-left">
                          제공 목적
                        </th>
                        <th className="border border-gray-300 p-2 text-left">
                          제공 항목
                        </th>
                        <th className="border border-gray-300 p-2 text-left">
                          일시 및 방법
                        </th>
                        <th className="border border-gray-300 p-2 text-left">
                          보유기간
                        </th>
                        <th className="border border-gray-300 p-2 text-left">
                          업체 및 국가
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-gray-300 p-2">
                          폼 활용 데이터 수집
                        </td>
                        <td className="border border-gray-300 p-2">
                          이름, 휴대폰 번호, 이메일
                        </td>
                        <td className="border border-gray-300 p-2">
                          서비스 제공시 암호화된 네트워크를 통해 전송
                        </td>
                        <td className="border border-gray-300 p-2">
                          계약 종료 중 먼저 도달한 날 또는 회원탈퇴 까지 또는
                          관련 법령에 따라 3년 까지
                        </td>
                        <td className="border border-gray-300 p-2">
                          Tally / 벨기에
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-gray-300 p-2">
                          사용자 피드백 수집
                        </td>
                        <td className="border border-gray-300 p-2">이메일</td>
                        <td className="border border-gray-300 p-2">
                          서비스 제공시 암호화된 네트워크를 통해 전송
                        </td>
                        <td className="border border-gray-300 p-2">
                          계약 종료 중 먼저 도달한 날 또는 수집일부터 5년 까지
                        </td>
                        <td className="border border-gray-300 p-2">
                          Canny / 미국
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-gray-300 p-2">
                          웹 사용성 분석 및 개선
                        </td>
                        <td className="border border-gray-300 p-2">
                          방문일시, 서비스 이용기록, Cookie ID
                        </td>
                        <td className="border border-gray-300 p-2">
                          서비스 제공시 암호화된 네트워크를 통해 전송
                        </td>
                        <td className="border border-gray-300 p-2">
                          계약 종료 중 먼저 도달한 날 또는 수집일부터 5년 까지
                        </td>
                        <td className="border border-gray-300 p-2">
                          Mixpanel / 미국
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-gray-300 p-2">
                          웹 사용성 분석 및 개선 및 서비스 제공을 위한 회원가입
                          및 이용자 식별
                        </td>
                        <td className="border border-gray-300 p-2">
                          방문일시, 서비스 이용기록, Cookie ID
                        </td>
                        <td className="border border-gray-300 p-2">
                          서비스 제공시 암호화된 네트워크를 통해 전송
                        </td>
                        <td className="border border-gray-300 p-2">
                          계약 종료 중 먼저 도달한 날 또는 수집일부터 5년 까지
                        </td>
                        <td className="border border-gray-300 p-2">
                          Google / 미국
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold mb-4">
                이용자 및 법정대리인의 권리・의무 행사방법
              </h2>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  이용자는 자신의 개인정보 처리에 관하여 아래와 같은 권리를 가질
                  수 있습니다.
                </p>
                <ul className="list-disc list-inside space-y-1 ml-4 text-sm text-muted-foreground">
                  <li>개인정보 열람(조회)을 요구할 권리</li>
                  <li>개인정보 정정을 요구할 권리</li>
                  <li>개인정보 처리정지를 요구할 권리</li>
                  <li>개인정보 삭제요구 및 동의철회/탈퇴를 요구할 권리</li>
                </ul>
                <p className="text-sm text-muted-foreground">
                  회사는 이용자의 요청을 받은 경우 이를 지체없이 처리하겠습니다.
                </p>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-gray-300 text-sm">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="border border-gray-300 p-2 text-left">
                          구분
                        </th>
                        <th className="border border-gray-300 p-2 text-left">
                          방법
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-gray-300 p-2">
                          개인정보 열람
                        </td>
                        <td className="border border-gray-300 p-2">
                          우측 상단의 프로필 이미지 선택
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-gray-300 p-2">
                          개인정보 삭제 (회원탈퇴 등)
                        </td>
                        <td className="border border-gray-300 p-2">
                          우측 상단의 프로필 이미지 선택 &gt; 하단의 회원탈퇴
                          선택 &gt; 회원탈퇴
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-gray-300 p-2">
                          SNS 연동 해제
                        </td>
                        <td className="border border-gray-300 p-2">
                          <strong>[Google]</strong> Google 계정 관리 &gt; 데이터
                          및 개인정보 보호 &gt; 사용 중인 앱 및 서비스의 데이터
                          &gt; 내 계정에 액세스할 수 있는 서드 파티 앱 &gt;
                          Google 계정을 통한 로그인 &gt; 연동을 해제할 앱 선택
                          &gt; 액세스 권한 삭제
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <p className="text-sm text-muted-foreground">
                  만 14세 이상의 이용자를 대상으로 서비스를 제공하며, 만 14세
                  미만의 사용자의 개인정보가 수집된 사실을 인지하는 경우 해당
                  정보를 지체 없이 삭제하겠습니다.
                </p>

                <ul className="list-disc list-inside space-y-1 ml-4 text-sm text-muted-foreground">
                  <li>
                    이용자의 법정대리인이나 위임을 받은 자 등 대리인이 이용자의
                    권리(열람, 정정, 처리정지, 삭제)를 행사하는 경우
                    개인정보보호법 시행규칙 별지 제11호 서식에 따른 위임장을
                    제출해야 합니다.
                  </li>
                  <li>
                    회사는 이용자 권리에 따른 열람의 요구, 정정・삭제의 요구,
                    처리정지의 요구 시 열람 등 요구를 한 자가 정당한
                    대리인인지를 확인합니다.
                  </li>
                </ul>
              </div>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold mb-4">
                개인정보 자동 수집 장치의 설치・운영 및 거부에 관한 사항
              </h2>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  회사는 이용자에게 개별적인 서비스와 편의를 제공하기 위해
                  이용자로 부터 아래와 같은 정보들이 자동 생성・수집되어 다음
                  목적으로 이용할 수 있습니다.
                </p>
                <ul className="list-disc list-inside space-y-1 ml-4 text-sm text-muted-foreground">
                  <li>
                    회사는 관련법규의 준수를 위해 이용자의 접속기록(로그인)을
                    보관할 의무가 있습니다.
                  </li>
                  <li>
                    웹 사용성 분석 및 개선을 위해 방문일시, 서비스 이용기록,
                    Cookie ID 항목을 수집하며 수집일부터 5년 까지 보유이용되며
                    기간 경과후 즉시 삭제됩니다.
                  </li>
                  <li>
                    이용자는 브라우저 옵션 설정을 통해 쿠키 저장 거부, 삭제 할
                    수 있으나 이 경우 맞춤형 서비스 이용에 어려움이 발생할 수
                    있습니다.
                  </li>
                </ul>

                <h3 className="text-lg font-semibold mb-3">
                  개인정보 자동수집안내 및 거부방법
                </h3>
                <ol className="list-decimal list-inside space-y-2 ml-4 text-sm text-muted-foreground">
                  <li>
                    아래의 분석도구를 활용하여 이용자의 주요행동(행태정보)를
                    수집 및 분석합니다. 수집된 정보로 개인을 알아볼 가능성은
                    낮습니다.
                    <div className="overflow-x-auto mt-2">
                      <table className="w-full border-collapse border border-gray-300 text-sm">
                        <thead>
                          <tr className="bg-gray-50">
                            <th className="border border-gray-300 p-2 text-left">
                              수탁사명
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="border border-gray-300 p-2">
                              Amplitude
                            </td>
                          </tr>
                          <tr>
                            <td className="border border-gray-300 p-2">
                              Google LLC
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </li>
                  <li>
                    개인정보 자동수집장치(쿠키 등)의 설치운영 및 거부 방법: 아래
                    방법을 통해 쿠키 등의 저장을 거부하거나 삭제할 수 있습니다.
                    <ol className="list-decimal list-inside space-y-2 ml-4 mt-2">
                      <li>
                        웹 브라우저에서 쿠키 허용/차단 방법
                        <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                          <li>
                            크롬: 웹브라우저 오른쪽 상단 &apos;⋮&apos; 표시 선택
                            &gt; 새 시크릿 창
                          </li>
                          <li>
                            엣지: 웹 브라우저 오른쪽 상단 &apos;…&apos; 표시
                            선택 &gt; 새 InPrivate 창
                          </li>
                        </ul>
                      </li>
                      <li>
                        모바일 브라우저에서 쿠키 허용/차단 방법
                        <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                          <li>
                            크롬: 모바일 브라우저 오른쪽 상단 &apos;⋮&apos; 표시
                            선택 &gt; 새 시크릿 탭
                          </li>
                          <li>
                            사파리: 모바일 기기 설정 &gt; 사파리(Safari) &gt;
                            고급 &gt; 모든 쿠키 차단
                          </li>
                          <li>
                            삼성 인터넷: 모바일 브라우저 아래쪽 &apos;탭&apos;
                            아이콘 선택 &gt; 비밀 모드 켜기 &gt; 시작
                          </li>
                        </ul>
                      </li>
                    </ol>
                  </li>
                </ol>
              </div>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold mb-4">
                개인정보 보호책임자
              </h2>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  회사는 개인정보 처리에 관한 업무를 총괄해서 책임지고, 개인정보
                  처리와 관련한 이용자의 불만처리 및 피해구제 등을 위하여 아래와
                  같이 개인정보 보호책임자를 지정하고 있습니다.
                </p>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-gray-300 text-sm">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="border border-gray-300 p-2 text-left">
                          이름
                        </th>
                        <th className="border border-gray-300 p-2 text-left">
                          소속
                        </th>
                        <th className="border border-gray-300 p-2 text-left">
                          직위
                        </th>
                        <th className="border border-gray-300 p-2 text-left">
                          연락처
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-gray-300 p-2">-</td>
                        <td className="border border-gray-300 p-2">-</td>
                        <td className="border border-gray-300 p-2">-</td>
                        <td className="border border-gray-300 p-2">
                          <a
                            href="mailto:sn_service_privacy@snowcorp.com"
                            className="text-blue-600 hover:underline"
                          >
                            문의하기
                          </a>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold mb-4">
                개인정보처리방침 변경
              </h2>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  본 개인정보처리방침은 더 나은 서비스 제공을 위해 내용 추가,
                  삭제 및 수정이 있을 수 있습니다.
                </p>
                <p className="text-sm text-muted-foreground">
                  다만, 수집하는 개인정보의 항목, 이용목적의 변경 등과 같이
                  이용자 권리의 중요한 변경이 발생할 때에는 개정 전 이용자에게
                  개정 내용을 공지하며 필요 시 이용자 동의를 다시 받을 수도
                  있습니다.
                </p>
                <div className="text-sm text-muted-foreground">
                  <p>공고일자: 2025년 07월 04일</p>
                  <p>시행일자: 2025년 07월 11일</p>
                </div>
              </div>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
