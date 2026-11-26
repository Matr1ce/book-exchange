export const isValidImageReference = (value: string): boolean => {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (/^\/uploads\/[a-zA-Z0-9._-]+$/.test(trimmed)) return true;

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};
