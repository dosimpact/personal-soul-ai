import { cookies } from "next/headers";
import { COOKIE_KEYS } from "@/components/constants";

export { COOKIE_KEYS };

export function useCookie(cookieName: string) {
  const cookieStore = cookies();
  return cookieStore.get(cookieName)?.value;
}
