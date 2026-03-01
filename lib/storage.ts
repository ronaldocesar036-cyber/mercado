import { AnalysisResult } from './types';

const analyses = new Map<string, AnalysisResult>();

export function saveAnalysis(result: AnalysisResult) {
  analyses.set(result.id, result);
}

export function getAnalysis(id: string) {
  return analyses.get(id);
}

export function listAnalyses() {
  return [...analyses.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
