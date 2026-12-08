export const TOKEN_DIVISIONS = [
  {
    value: "Karyawan",
    label: "Karyawan Umum",
    domain: "karyawan.id",
    prefix: "KRY",
    targetRole: "karyawan",
  },
  {
    value: "Marketing",
    label: "Marketing",
    domain: "marketing.id",
    prefix: "MKT",
    targetRole: "karyawan",
  },
  {
    value: "HR",
    label: "HR (Human Resources)",
    domain: "hr.id",
    prefix: "HR",
    targetRole: "karyawan",
  },
  {
    value: "Manager",
    label: "Manager",
    domain: "manager.id",
    prefix: "MGR",
    targetRole: "karyawan",
  },
  {
    value: "Resepsionis",
    label: "Resepsionis",
    domain: "resepsionis.id",
    prefix: "RSP",
    targetRole: "karyawan",
  },
  {
    value: "Admin",
    label: "Admin Showroom",
    domain: "admin.wuling.id",
    prefix: "ADM",
    targetRole: "admin",
  },
];

export const ALL_DEPARTMENTS = [
  "Marketing",
  "HR",
  "Manager",
  "Resepsionis",
  "Penjualan (Sales)",
  "Servis & Bengkel",
  "Sparepart",
  "Manajemen",
  "Karyawan",
];

export function detectRoleFromEmail(email = "") {
  const lower = email.trim().toLowerCase();
  if (
    lower.endsWith("@admin.wuling.id") ||
    lower.endsWith("@admin.com") ||
    lower.endsWith("@admin.id")
  ) {
    return "admin";
  }
  if (
    lower.endsWith("@karyawan.wuling.id") ||
    lower.endsWith("@karyawan.com") ||
    lower.endsWith("@karyawan.id") ||
    lower.endsWith("@marketing.id") ||
    lower.endsWith("@hr.id") ||
    lower.endsWith("@manager.id") ||
    lower.endsWith("@resepsionis.id")
  ) {
    return "karyawan";
  }
  return "user";
}

export function detectDivisionFromEmail(email = "") {
  const lower = email.trim().toLowerCase();
  if (lower.endsWith("@marketing.id")) return "Marketing";
  if (lower.endsWith("@hr.id")) return "HR";
  if (lower.endsWith("@manager.id")) return "Manager";
  if (lower.endsWith("@resepsionis.id")) return "Resepsionis";
  if (
    lower.endsWith("@karyawan.id") ||
    lower.endsWith("@karyawan.wuling.id") ||
    lower.endsWith("@karyawan.com")
  ) {
    return "Karyawan";
  }
  if (
    lower.endsWith("@admin.wuling.id") ||
    lower.endsWith("@admin.com") ||
    lower.endsWith("@admin.id")
  ) {
    return "Admin";
  }
  return "";
}

export function getDivisionMeta(division) {
  return (
    TOKEN_DIVISIONS.find((d) => d.value === division) || TOKEN_DIVISIONS[0]
  );
}

export function buildNameSlug(fullName = "") {
  const firstWord = fullName
    .trim()
    .toLowerCase()
    .split(/\s+/)[0]
    .replace(/[^a-z0-9]/g, "");
  return firstWord || "karyawan";
}

export function generateSequentialInternalEmail(
  fullName,
  division,
  existingEmails = [],
) {
  const { domain } = getDivisionMeta(division);
  const slug = buildNameSlug(fullName);
  const taken = new Set(
    existingEmails
      .filter(Boolean)
      .map((e) => String(e).trim().toLowerCase()),
  );

  const firstCandidate = `${slug}@${domain}`;
  if (!taken.has(firstCandidate)) {
    return firstCandidate;
  }

  let seq = 2;
  while (taken.has(`${slug}${seq}@${domain}`)) {
    seq += 1;
  }
  return `${slug}${seq}@${domain}`;
}

export function generateAuthTokenCode(division, sequenceNo = 1) {
  const { prefix } = getDivisionMeta(division);
  const seqStr = String(sequenceNo).padStart(2, "0");
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let rand = "";
  for (let i = 0; i < 6; i += 1) {
    rand += chars[Math.floor(Math.random() * chars.length)];
  }
  return `WLG-${prefix}-${seqStr}-${rand}`;
}

export function generateSuperTokenCode(division) {
  const { prefix } = getDivisionMeta(division);
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let rand = "";
  for (let i = 0; i < 5; i += 1) {
    rand += chars[Math.floor(Math.random() * chars.length)];
  }
  return `WLG-SUPER-${prefix}-${rand}`;
}
