export const isValidImageReference = (value: string): boolean => {
  const trimmed = value.trim();
  if (!trimmed) return true;

  if (trimmed.startsWith("/uploads/")) {
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};
