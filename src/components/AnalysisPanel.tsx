
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import CodeInput from "@/components/CodeInput";
import FileUpload from "@/components/FileUpload";
import ExampleContractButton from "@/components/ExampleContractButton";
import { AnalysisResult } from "@/types/analysis";
import { performVulnerabilityChecks } from "@/services/analysisService";
import { extractZipFiles, combineFileContents } from "@/lib/fileUtils";

interface AnalysisPanelProps {
  code: string;
  setCode: (code: string) => void;
  setResults: (results: AnalysisResult[]) => void;
  setAnalysisTime: (time: number | null) => void;
}

const AnalysisPanel = ({ code, setCode, setResults, setAnalysisTime }: AnalysisPanelProps) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();

  const analyzeCode = () => {
    if (!code.trim()) {
      toast({
        title: "Empty Code",
        description: "Please paste some smart contract code to analyze.",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);
    const startTime = performance.now();
    
    setTimeout(() => {
      const analysisResults = performVulnerabilityChecks(code);
      setResults(analysisResults);
      setIsAnalyzing(false);
      
      const endTime = performance.now();
      const timeInSeconds = ((endTime - startTime) / 1000).toFixed(2);
      setAnalysisTime(parseFloat(timeInSeconds));
      
      const vulnerabilitiesFound = analysisResults.filter(r => r.detected).length;
      
      toast({
        title: "Analysis Complete",
        description: `Found ${vulnerabilitiesFound} potential vulnerabilities in ${timeInSeconds} seconds.`,
      });
    }, 1500);
  };
  
  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    
    setIsAnalyzing(true);
    
    try {
      if (files[0].type === "application/zip" || files[0].name.endsWith('.zip')) {
        const extractedFiles = await extractZipFiles(files[0]);
        
        if (extractedFiles.length === 0) {
          toast({
            title: "No Valid Files Found",
            description: "The ZIP archive doesn't contain any supported smart contract files.",
            variant: "destructive",
          });
          setIsAnalyzing(false);
          return;
        }
        
        const combinedContent = combineFileContents(extractedFiles);
        setCode(combinedContent);
        
        const analysisResults = performVulnerabilityChecks(combinedContent);
        setResults(analysisResults);
        
        toast({
          title: "ZIP Analysis Complete",
          description: `Analyzed ${extractedFiles.length} files and found ${analysisResults.filter(r => r.detected).length} potential vulnerabilities.`,
        });
      } else {
        const reader = new FileReader();
        reader.onload = (e) => {
          const text = e.target?.result as string;
          setCode(text);
          
          const analysisResults = performVulnerabilityChecks(text);
          setResults(analysisResults);
          
          toast({
            title: "Analysis Complete",
            description: `Found ${analysisResults.filter(r => r.detected).length} potential vulnerabilities.`,
          });
        };
        reader.readAsText(files[0]);
      }
    } catch (error) {
      console.error("File processing error:", error);
      toast({
        title: "Error Processing File",
        description: "Could not process the file. Please try again with a different file.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };
  
  const clearResults = () => {
    setCode("");
    setResults([]);
    setAnalysisTime(null);
  };

  const handleExampleSelect = (exampleCode: string) => {
    setCode(exampleCode);
    toast({
      title: "Example Loaded",
      description: "Example contract has been loaded. Click 'Analyze Code' to check for vulnerabilities.",
    });
  };

  return (
    <>
      <FileUpload onFileUpload={handleFileUpload} isAnalyzing={isAnalyzing} />
      <CodeInput 
        code={code} 
        setCode={setCode} 
        isAnalyzing={isAnalyzing}
      />
      
      <div className="flex flex-wrap gap-3 mt-4">
        <Button 
          onClick={analyzeCode}
          disabled={isAnalyzing || !code.trim()}
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          {isAnalyzing ? "Analyzing..." : "Analyze Code"}
        </Button>
        
        <Button 
          variant="outline" 
          onClick={clearResults}
          disabled={isAnalyzing}
        >
          Clear
        </Button>

        <ExampleContractButton onSelectExample={handleExampleSelect} />
      </div>
    </>
  );
};

export default AnalysisPanel;
