export function getPasswordStrength(pwd: string): {
  score: 0 | 1 | 2 | 3;
  label: string;
  color: string;
} {
  if (!pwd || pwd.length < 8) return { score: 0, label: "Too short", color: "#ef4444" };
  const classes = [
    /[a-z]/.test(pwd),
    /[A-Z]/.test(pwd),
    /[0-9]/.test(pwd),
    /[^a-zA-Z0-9]/.test(pwd),
  ].filter(Boolean).length;
  const bonus = pwd.length >= 12 ? 1 : 0;
  const total = classes + bonus;
  if (total <= 2) return { score: 0, label: "Weak", color: "#ef4444" };
  if (total === 3) return { score: 1, label: "Fair", color: "#f97316" };
  if (total === 4) return { score: 2, label: "Strong", color: "#22c55e" };
  return { score: 3, label: "Very strong", color: "#16a34a" };
}
