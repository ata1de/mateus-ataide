type ClassValue = string | false | null | undefined;

export function cn(...inputs: ClassValue[]) {
  return inputs.filter(Boolean).join(" ");
}

/** "Aug 2026" / "ago. de 2026". Dates are YYYY-MM-DD, read as UTC so they never slip a day. */
export function formatDate(date: string, lang: "en" | "pt", day = false) {
  return new Date(date).toLocaleDateString(lang === "pt" ? "pt-BR" : "en", {
    day: day ? "numeric" : undefined,
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
