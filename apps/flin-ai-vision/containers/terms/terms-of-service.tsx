"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold mb-2">
              서비스 이용약관
            </CardTitle>
            <p className="text-muted-foreground">
              Flin AI 서비스를 이용해 주셔서 감사합니다.
            </p>
          </CardHeader>
          <CardContent className="space-y-8">
            <section>
              <h2 className="text-xl font-semibold mb-4">
                이용자 여러분 반갑습니다.
              </h2>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Flin AI 서비스(이하 &apos;Flin AI&apos;, &apos;플린AI&apos; 또는
                  &apos;서비스&apos;)를 이용해 주셔서 감사합니다. 본 약관은 서비스를
                  제공하는 회사(이하 &apos;회사&apos;)와 이를 이용하는 서비스 회원(이하
                  &apos;회원&apos; 또는 &apos;여러분&apos;) 또는 비회원과의 관계를
                  설명하고, 이용자가 서비스를 이용함에 있어 필요한 권리, 의무 및
                  책임사항, 그리고 기타 필요한 사항을 포함하고 있습니다.
                </p>
                <p className="text-sm text-muted-foreground">
                  서비스를 이용하시거나 서비스 회원으로 가입하실 경우 여러분은 본
                  약관 및 관련 운영 정책을 확인하고 동의하게 되므로, 본 약관을 주의
                  깊게 읽어보시기 바랍니다.
                </p>
              </div>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold mb-4">
                회원으로 가입하시면 서비스를 보다 편하게 이용하실 수 있습니다.
              </h2>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  여러분은 본 약관을 읽고 동의하신 후 회원 가입을 신청하실 수 있으며,
                  회사는 이에 대한 승낙을 통해 회원 가입 절차를 완료하고 여러분께
                  서비스 이용 계정(이하 &apos;계정&apos;)을 부여합니다. 계정이란 회원이
                  서비스에 로그인한 이후 이용하는 각종 서비스 이용 이력을 회원 별로
                  관리하기 위해 설정한 회원 식별 단위를 말합니다.
                </p>
              </div>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold mb-4">
                안정적 서비스 제공을 위해 노력합니다.
              </h2>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  회사는 Flin AI 및 기타 회사가 추가 개발하거나 다른 회사와의
                  제휴계약 등을 통해 일체의 서비스를 제공합니다. 서비스는 연중무휴,
                  1일 24시간 제공을 원칙으로 하지만, 사전 공지 하에 서비스를 일정범위로
                  분할하여 각 범위 별로 이용가능시간을 별도로 지정하거나 서비스의 전부
                  또는 일부를 본인확인 여부, 등록정보 유무, 기타 회사에서 정한 조건에
                  따라 차등적으로 제공할 수 있습니다.
                </p>
                <p className="text-sm text-muted-foreground">
                  또한 회사는 컴퓨터 등 정보통신설비의 보수점검, 교체 및 고장,
                  통신두절 또는 운영상 상당한 이유가 있는 경우 서비스의 제공을
                  일시적으로 중단할 수 있습니다. 이 경우 회사는 통지 방법으로 정해진
                  방식을 통해 여러분께 통지합니다. 다만, 회사가 사전에 통지할 수 없는
                  부득이한 사유가 있는 경우 사후에 통지할 수 있습니다. 그 밖에도
                  회사는 서비스 제공에 필요한 경우 정기점검을 실시할 수 있으며,
                  정기점검시간은 서비스 제공화면에 공지한 바에 따릅니다.
                </p>
              </div>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold mb-4">
                서비스 이용과 관련하여 주의 사항이 있습니다.
              </h2>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Flin AI는 YouTube 동영상을 요약하는 서비스를 제공합니다. 서비스를
                  이용하여 정보통신망법 등 관련법령을 위반하는 위법행위를 해서는
                  안됩니다. 또한 서비스를 이용하여 저작권 등 제3자의 권리 혹은 명예를
                  침해하는 행위를 해서는 안됩니다. 그 밖에도 여러분은 서비스를
                  리버스엔지니어링(reverse-engineering, 역분석)하는 행위를 해서는
                  안됩니다.
                </p>
              </div>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold mb-4">
                부득이하게 이용에 제한을 받으실 수 있습니다.
              </h2>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  회사는 여러분이 이 약관의 의무를 위반하거나 서비스의 정상적인 운영을
                  방해한 경우 경고, 일시정지, 영구이용정지 등의 방식으로 서비스 이용을
                  제한할 수 있습니다. 단, 불법프로그램의 제공 및 운영방해, 불법통신 및
                  해킹, 악성프로그램의 배포, 접근권한 초과행위, 기계적 활동 등과 같이
                  관련법을 위반한 경우 및 정상적인 서비스 이용이라 생각되지 않거나
                  서비스에서 금지한 방식을 시도하는 등 서비스에 대한 어뷰징(남용)
                  행위를 막기 위한 회사의 기술적 조치를 우회하는 일체의 행위에 대해서는
                  즉시 영구이용정지를 할 수 있습니다. 영구이용정지 시 서비스 이용을 통해
                  획득한 혜택 등도 모두 소멸되며, 회사는 이에 대해 별도로 보상하지
                  않습니다.
                </p>
              </div>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold mb-4">
                여러분의 개인정보를 보호하기 위해 노력합니다.
              </h2>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  회사는 Flin AI 서비스의 원활한 제공을 위하여, 회원이 동의한 목적과
                  범위 내에서만 개인정보를 수집·이용하며, 개인정보 보호 관련 법령에 따라
                  안전하게 관리합니다. 회사가 이용자 및 회원에 대해 관련 개인정보를
                  안전하게 처리하기 위하여 기울이는 노력이나 기타 상세한 사항은
                  개인정보 처리방침에서 확인하실 수 있습니다.
                </p>
                <p className="text-sm text-muted-foreground">
                  회사는 여러분이 서비스를 이용하기 위해 일정 기간 동안 로그인 혹은
                  접속한 기록이 없는 경우, 전자메일, 서비스 내 알림 또는 기타 적절한
                  전자적 수단을 통해 사전에 안내해 드린 후 여러분의 정보를 파기하거나
                  분리 보관할 수 있으며, 만약 이로 인해 서비스 제공을 위해 필수적인
                  정보가 부족해질 경우 부득이 관련 서비스 이용계약을 해지할 수 있습니다.
                </p>
                <p className="text-sm text-muted-foreground">
                  회사의 개인정보처리방침은 공식 사이트 이외의 링크된 사이트에서는
                  적용되지 않습니다. 이용자는 타 사이트로 이동 시 해당 사이트의
                  개인정보 처리방침을 검토하고 이해해야 합니다.
                </p>
              </div>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold mb-4">
                서비스는 때로 변경될 수도 있습니다.
              </h2>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  회사는 상당한 이유가 있는 경우에 운영상, 기술상의 필요에 따라 제공하고
                  있는 전부 또는 일부 서비스를 변경할 수 있습니다. 서비스의 내용,
                  이용방법, 이용시간에 대한 변경이 있는 경우에는 변경사유, 변경될
                  서비스의 내용 및 제공일자 등은 그 변경 전에 해당 서비스 내 공지사항
                  화면 등 여러분이 충분히 인지할 수 있는 방법으로 게시합니다.
                </p>
                <p className="text-sm text-muted-foreground">
                  회사는 무료로 제공되는 서비스의 일부 또는 전부를 회사의 정책 및 운영의
                  필요상 수정, 중단, 변경할 수 있으며, 이에 대하여 관련법에 특별한 규정이
                  없는 한 여러분에게 별도의 보상을 하지 않습니다.
                </p>
              </div>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold mb-4">
                다양한 정보와 광고를 제공할 수 있습니다.
              </h2>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  서비스를 이용하기 위해서는 광고를 보아야 하는 경우가 있습니다. 이는
                  여러분에게 제공하는 다양한 서비스를 원칙적으로 무료로 제공할 수 있게
                  하며, 새로운 연구와 개발에 투자하여 더 나은 서비스를 제공할 수 있는
                  기반이 됩니다.
                </p>
                <p className="text-sm text-muted-foreground">
                  회사는 여러분이 서비스 이용 중 필요하다고 인정되는 다양한 정보를
                  공지사항이나 서비스 내 알림 등의 방법으로 제공할 수 있으며, 여러분은
                  관련법에 따른 거래관련 정보 및 고객문의 등에 대한 답변 등을 제외하고는
                  언제든지 수신 거절을 할 수 있습니다. 다만, 여러분에게 영리목적의
                  광고성 정보를 SMS등 전화 및 모사전송기기를 통해 전송하려고 하는 경우에는
                  여러분의 사전 동의를 받아서 전송합니다.
                </p>
                <p className="text-sm text-muted-foreground">
                  또한 회사는 서비스의 운영과 관련하여 서비스 화면, 게시판, 홈페이지 등에
                  광고를 게재할 수 있습니다. 여러분은 회사가 제공하는 서비스와 관련하여
                  게시물 또는 기타 정보를 변경, 수정, 제한하는 등의 조치를 취하지
                  않습니다.
                </p>
              </div>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold mb-4">
                언제든지 해지하실 수 있습니다.
              </h2>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  여러분은 언제든지 서비스 내 계정삭제 화면을 통하여 이용계약 해지 신청을
                  할 수 있으며, 회사는 관련법령 등이 정하는 바에 따라 이를 즉시
                  처리하겠습니다. 여러분이 계약을 해지할 경우, 관련법 및 개인정보처리방침에
                  따라 회사가 회원정보를 보유하는 경우를 제외하고는 해지 즉시 여러분의 모든
                  데이터는 소멸되며 이는 복구할 수 없습니다.
                </p>
                <p className="text-sm text-muted-foreground">
                  여러분이 계약을 해지하는 경우, 프로필 사진 등과 같이 여러분을 식별할 수
                  있는 본인계정에 등록 내용 일체는 삭제됩니다.
                </p>
              </div>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold mb-4">
                서비스 운영에 대한 책임 중 몇가지 예외 사항이 있습니다.
              </h2>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  회사는 천재지변 또는 이에 준하는 불가항력으로 인하여 서비스를 제공할 수
                  없는 경우에는 서비스 제공에 관한 책임이 면제되며, 단말기 등 접근 매체의
                  분실로 인한 서비스 이용장애 등과 같이 여러분의 귀책사유로 인한 서비스
                  이용의 장애 및 통신 장애 등에 대하여는 책임을 지지 않습니다.
                </p>
                <p className="text-sm text-muted-foreground">
                  그 밖에도 무료로 제공되는 서비스 이용과 관련하여 관련법에 특별한 규정이
                  없는 한 책임을 지지 않습니다.
                </p>
              </div>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold mb-4">
                준거법 및 책임 제한
              </h2>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  본 약관과 관련해 회사와 여러분간에 제기된 소송은 대한민국법을 준거법으로
                  하며, 발생한 분쟁에 대해서는 민사소송법 상 정한 절차를 따릅니다.
                </p>
              </div>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

