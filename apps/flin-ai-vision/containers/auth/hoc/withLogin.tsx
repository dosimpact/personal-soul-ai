"use client";
import { useSession } from "../providers/session-context";
import { useRouter } from "next/navigation";

// 로그인 확인 HOC
// - 서버 컴포넌트 사용 불가, 서버 컴포넌트에서는 LoginGuard 사용할 것
export default function withLogin(Component: React.ComponentType<any>) {
  return function WithLogin(props: any) {
    const { user, loading } = useSession();
    const router = useRouter();

    if (loading) {
      return <></>;
    }

    if (!user) {
      router.push("/");
      return <></>;
    }

    return <Component {...props} />;
  };
}
