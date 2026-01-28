"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function MarketingTerms() {
  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold mb-2">
              마케팅 정보 수집 및 이용동의
            </CardTitle>
            <p className="text-muted-foreground">
              마케팅 정보 제공을 위하여 아래와 같이 개인정보를 수집·이용합니다.
            </p>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-yellow-800">
                마케팅 정보 수집 동의를 거부하실 수 있으며, 동의하지 않을 경우 서비스
                이용은 가능하나 각종 이벤트, 할인, 맞춤형 상품 추천 등의 서비스 제공이
                제한될 수 있습니다.
              </p>
            </div>

            <section>
              <h2 className="text-xl font-semibold mb-4">
                마케팅 정보 수집동의
              </h2>
              <div className="space-y-4">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-gray-300 text-sm">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="border border-gray-300 p-2 text-left">
                          수집 및 이용 목적
                        </th>
                        <th className="border border-gray-300 p-2 text-left">
                          내용
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-gray-300 p-2 font-semibold">
                          수집 및 이용 목적
                        </td>
                        <td className="border border-gray-300 p-2">
                          Flin AI가 제공하는 혜택, 소식, 개인 맞춤형 서비스 등의
                          광고성 정보 제공 (이메일 발송 등)
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-gray-300 p-2 font-semibold">
                          수집 항목
                        </td>
                        <td className="border border-gray-300 p-2">
                          구글 닉네임, 이메일 주소
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-gray-300 p-2 font-semibold">
                          보유 및 이용기간
                        </td>
                        <td className="border border-gray-300 p-2">
                          <strong>
                            동의한 날부터 회원 탈퇴 또는 마케팅 수신 동의 철회 시 까지
                          </strong>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

