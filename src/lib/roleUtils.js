export function detectRoleFromEmail(email = "") {
  const lower = email.trim().toLowerCase();
  if (
    lower.endsWith("@admin.wuling.id") ||
    lower.endsWith("@admin.com") ||
    lower.endsWith("@admin.id")
  ) {
    return "admin";
  }
  return "user";
}
