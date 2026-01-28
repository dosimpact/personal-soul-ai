export function hasAtLeastOneKoreanCharacter(value: string): boolean {
  return /[ㄱ-ㅎ|ㅏ-ㅣ|가-힣]/.test(value);
}
