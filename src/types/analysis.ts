
export interface AnalysisMatch {
  lineNumber: number;
  line: string;
  pattern: string;
  filename?: string;
  context?: string;
  isMultiLine?: boolean;
}

export interface AnalysisResult {
  name: string;
  category: string;
  description: string;
  risk: "high" | "medium" | "low" | "info";
  detected: boolean;
  matches: AnalysisMatch[];
  recommendation: string;
  supportsMultiLine?: boolean;
  sources?: string[]; // Add sources field
}
