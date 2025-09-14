
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import VulnerabilityList from "@/components/VulnerabilityList";
import ResultSummary from "@/components/ResultSummary";
import { AnalysisResult } from "@/types/analysis";

interface ResultsDisplayProps {
  results: AnalysisResult[];
  analysisTime: number | null;
}

const ResultsDisplay = ({ results, analysisTime }: ResultsDisplayProps) => {
  return (
    <Tabs defaultValue="results">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="results">Results</TabsTrigger>
        <TabsTrigger value="vulnerabilities">Vulnerabilities</TabsTrigger>
      </TabsList>
      
      <TabsContent value="results" className="mt-4">
        <ResultSummary results={results} />
        {analysisTime !== null && (
          <div className="mt-3 text-sm text-slate-500">
            Analysis completed in {analysisTime} seconds
          </div>
        )}
      </TabsContent>
      
      <TabsContent value="vulnerabilities" className="mt-4">
        <VulnerabilityList vulnerabilities={vulnerabilityChecks} />
      </TabsContent>
    </Tabs>
  );
};

import { vulnerabilityChecks } from "@/lib/vulnerabilityChecks";
export default ResultsDisplay;
