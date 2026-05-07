import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function riskClass(level: string) {
  if (level === "Low") return "text-success bg-success/10 border-success/20";
  if (level === "Moderate") return "text-caution bg-caution/10 border-caution/25";
  if (level === "High") return "text-danger bg-danger/10 border-danger/20";
  return "text-danger bg-danger/15 border-danger/30";
}

export function scoreTone(score: number) {
  if (score >= 80) return "text-success";
  if (score >= 65) return "text-accent";
  if (score >= 45) return "text-caution";
  return "text-danger";
}

export function compactScore(score: number) {
  return Number.isInteger(score) ? `${score}` : score.toFixed(1);
}
