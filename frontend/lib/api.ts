import { mockAnalytics, mockCases, mockEvaluations } from "@/lib/mock-data";
import type { AnalyticsSummary, EvaluationResult, ForensicCaseInput } from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function apiFetch<T>(path: string, init?: RequestInit, fallback?: T): Promise<T> {
  if (!API_URL) {
    if (fallback !== undefined) return fallback;
    throw new Error("API URL is not configured");
  }

  try {
    const response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {})
      },
      next: { revalidate: 20 }
    });
    if (!response.ok) throw new Error(`API request failed: ${response.status}`);
    return response.json() as Promise<T>;
  } catch {
    if (fallback !== undefined) return fallback;
    throw new Error("API request failed");
  }
}

export async function getCases(): Promise<ForensicCaseInput[]> {
  return apiFetch("/api/mock-cases", undefined, mockCases);
}

export async function getEvaluations(): Promise<EvaluationResult[]> {
  if (!API_URL) return mockEvaluations;
  const cases = await getCases();
  const results = await Promise.all(
    cases.map((item) => apiFetch<EvaluationResult>(`/api/evaluations/${item.id}`, undefined, mockEvaluations.find((evaluation) => evaluation.caseId === item.id)))
  );
  return results.filter(Boolean);
}

export async function getPrimaryEvaluation(): Promise<EvaluationResult> {
  const results = await getEvaluations();
  return results[0] ?? mockEvaluations[0];
}

export async function getEvaluationById(caseId: string): Promise<EvaluationResult> {
  return apiFetch(`/api/evaluations/${caseId}`, undefined, mockEvaluations.find((item) => item.caseId === caseId) ?? mockEvaluations[0]);
}

export async function getAnalytics(): Promise<AnalyticsSummary> {
  return apiFetch("/api/analytics", undefined, mockAnalytics);
}
