
import { Badge } from "@/components/ui/badge";
import { AnalysisResult } from "@/types/analysis";

interface ResultSummaryProps {
  results: AnalysisResult[];
}

const ResultSummary = ({ results }: ResultSummaryProps) => {
  const detectedResults = results.filter(r => r.detected);
  
  if (results.length === 0) {
    return (
      <div className="p-6 bg-white rounded-lg border text-center">
        <p className="text-slate-600">
          Paste your smart contract code or upload a file, then click "Analyze Code" to check for vulnerabilities
        </p>
      </div>
    );
  }
  
  if (detectedResults.length === 0) {
    return (
      <div className="p-6 bg-white rounded-lg border text-center">
        <p className="text-green-600 font-medium">No vulnerabilities detected!</p>
        <p className="text-slate-500 text-sm mt-2">
          Note: This is an automated check and may not catch all issues.
          A thorough manual review is always recommended.
        </p>
      </div>
    );
  }
  
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-2">
        <div className="text-sm text-slate-600">
          Found {detectedResults.length} vulnerabilities
        </div>
        <div className="flex gap-2">
          <Badge className="bg-red-500">{results.filter(r => r.detected && r.risk === "high").length} High</Badge>
          <Badge className="bg-orange-500">{results.filter(r => r.detected && r.risk === "medium").length} Medium</Badge>
          <Badge className="bg-yellow-500">{results.filter(r => r.detected && r.risk === "low").length} Low</Badge>
        </div>
      </div>
      
      {detectedResults.map((result, index) => (
        <ResultCard key={index} result={result} />
      ))}
    </div>
  );
};

import ResultCard from "./ResultCard";
export default ResultSummary;
