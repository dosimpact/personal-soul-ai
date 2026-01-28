export const isTruthyQuery = (
  value: string | undefined,
  defaultValue = false,
): boolean => {
  if (!value) {
    return defaultValue;
  }

  if (value === "true" || value === "1") {
    return true;
  }

  return false;
};
