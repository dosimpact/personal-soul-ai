"use client";

import React, { Suspense } from "react";
import { useMarketingSettings } from "@/containers/profile/hooks/use-marketing";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

/**
 * 마케팅 설정 페이지
 */
function MarketingPageContent() {
  const {
    marketing,
    loading,
    error,
    hasChanges,
    updateMarketing,
    saveMarketing,
    cancelChanges,
    isSaving,
  } = useMarketingSettings();

  const handleSave = async () => {
    const result = await saveMarketing();
    if (result.success) {
      alert("마케팅 설정이 저장되었습니다.");
    } else {
      alert(`저장 중 오류가 발생했습니다: ${result.message}`);
    }
  };

  const handleCancel = () => {
    cancelChanges();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            마케팅 설정을 불러올 수 없습니다
          </h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* 헤더 */}
        <div className="flex items-center mb-8">
          <Link href="/profile">
            <Button variant="ghost" size="sm" className="mr-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              프로필로 돌아가기
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">
            마케팅 정보 수신 설정
          </h1>
        </div>

        {/* 마케팅 설정 폼 */}
        <div className="space-y-6">
          <div className="bg-gray-50 p-6 rounded-lg">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              알림 수신 설정
            </h2>

            <div className="space-y-4">
              {/* 이메일 마케팅 */}
              <div className="flex items-center justify-between p-4 bg-white rounded-lg border">
                <div>
                  <h3 className="font-medium text-gray-900">이메일 마케팅</h3>
                  <p className="text-sm text-gray-600">
                    새로운 기능, 이벤트, 업데이트 소식을 이메일로 받아보세요
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={marketing.email_marketing}
                    onChange={(e) =>
                      updateMarketing({ email_marketing: e.target.checked })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600" />
                </label>
              </div>

              {/* SMS 마케팅 */}
              <div className="flex items-center justify-between p-4 bg-white rounded-lg border">
                <div>
                  <h3 className="font-medium text-gray-900">SMS 마케팅</h3>
                  <p className="text-sm text-gray-600">
                    중요한 공지사항과 프로모션 정보를 SMS로 받아보세요
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={marketing.sms_marketing}
                    onChange={(e) =>
                      updateMarketing({ sms_marketing: e.target.checked })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600" />
                </label>
              </div>
            </div>
          </div>

          {/* 약관 정보 */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-medium text-blue-900 mb-2">
              개인정보 처리 방침
            </h3>
            <p className="text-sm text-blue-700 mb-3">
              마케팅 정보 수신 동의와 관련된 개인정보 처리 방침을 확인하실 수
              있습니다.
            </p>
            <Button variant="link" className="text-blue-600 p-0 h-auto">
              약관 보기
            </Button>
          </div>

          {/* 액션 버튼 */}
          {hasChanges && (
            <div className="flex justify-end space-x-3 pt-6 border-t">
              <Button
                variant="outline"
                onClick={handleCancel}
                disabled={isSaving}
              >
                취소
              </Button>
              <Button
                onClick={handleSave}
                disabled={isSaving}
                className="bg-purple-600 hover:bg-purple-700"
              >
                {isSaving ? "저장 중..." : "변경"}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MarketingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      }
    >
      <MarketingPageContent />
    </Suspense>
  );
}
