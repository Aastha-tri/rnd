
import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import AnalysisPanel from "@/components/AnalysisPanel";
import ResultsDisplay from "@/components/ResultsDisplay";
import { AnalysisResult } from "@/types/analysis";
import { exportMarkdownReport } from "@/utils/reportExport";

const Index = () => {
  const [code, setCode] = useState("");
  const [results, setResults] = useState<AnalysisResult[]>([]);
  const [analysisTime, setAnalysisTime] = useState<number | null>(null);
  const { toast } = useToast();

  const exportResults = (format: "markdown") => {
    const success = exportMarkdownReport(results, analysisTime);
    
    if (success) {
      toast({
        title: "Report Exported",
        description: "The vulnerability report has been downloaded as a Markdown file.",
      });
    } else {
      toast({
        title: "Nothing to Export",
        description: "There are no vulnerability results to export.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-900">
      <NavBar 
        onExport={exportResults} 
        exportDisabled={results.length === 0 || !results.some(r => r.detected)} 
      />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-slate-800 dark:text-white mb-2">Network3</h1>
          <p className="text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Analyze your smart contract code for common security vulnerabilities and best practices
          </p>
        </div>

        <div className="grid md:grid-cols-5 gap-6">
          <div className="md:col-span-3">
            <AnalysisPanel
              code={code}
              setCode={setCode}
              setResults={setResults}
              setAnalysisTime={setAnalysisTime}
            />
          </div>
          
          <div className="md:col-span-2">
            <ResultsDisplay 
              results={results}
              analysisTime={analysisTime}
            />
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Index;
