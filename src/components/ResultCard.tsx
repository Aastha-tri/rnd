
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Info, AlertCircle, Code, Copy, Check, ExternalLink } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { AnalysisResult } from "@/types/analysis";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface ResultCardProps {
  result: AnalysisResult;
}

const ResultCard = ({ result }: ResultCardProps) => {
  const [copied, setCopied] = useState<string | null>(null);

  const riskColors = {
    high: "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-200 dark:border-red-900/50",
    medium: "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-200 dark:border-orange-900/50",
    low: "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-200 dark:border-yellow-900/50",
    info: "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-200 dark:border-blue-900/50",
  };

  const riskBadgeColors = {
    high: "bg-red-500 hover:bg-red-500 dark:bg-red-700 dark:hover:bg-red-700",
    medium: "bg-orange-500 hover:bg-orange-500 dark:bg-orange-700 dark:hover:bg-orange-700",
    low: "bg-yellow-500 hover:bg-yellow-500 dark:bg-yellow-700 dark:hover:bg-yellow-700",
    info: "bg-blue-500 hover:bg-blue-500 dark:bg-blue-700 dark:hover:bg-blue-700",
  };

  const riskIcons = {
    high: <AlertTriangle size={18} className="text-red-500 dark:text-red-400" />,
    medium: <AlertCircle size={18} className="text-orange-500 dark:text-orange-400" />,
    low: <Info size={18} className="text-yellow-500 dark:text-yellow-400" />,
    info: <Code size={18} className="text-blue-500 dark:text-blue-400" />
  };

  // Severity score based on risk level
  const severityScore = {
    high: 9.0,
    medium: 6.5,
    low: 3.5,
    info: 1.0
  };

  // Function to copy text to clipboard
  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(id);
      setTimeout(() => setCopied(null), 2000);
    });
  };

  // Function to highlight Solidity code with enhanced syntax coloring
  const highlightCode = (code: string) => {
    // Replace common Solidity keywords with colored spans
    let highlighted = code
      .replace(/(pragma solidity|contract|interface|library|function|constructor|modifier|event|struct|enum|mapping|returns|return|emit|public|private|internal|external|pure|view|payable|memory|storage|calldata|if|else|for|while|do|break|continue|delete|new)/g, 
        '<span class="text-purple-600 dark:text-purple-400">$1</span>')
      .replace(/(uint256|uint8|uint|int256|int8|int|address|bool|string|bytes32|bytes|fixed|ufixed)/g, 
        '<span class="text-blue-600 dark:text-blue-400">$1</span>')
      .replace(/(true|false|wei|gwei|ether|seconds|minutes|hours|days|weeks)/g, 
        '<span class="text-green-600 dark:text-green-400">$1</span>')
      .replace(/(require|assert|revert)/g, 
        '<span class="text-red-600 dark:text-red-400">$1</span>')
      .replace(/(\/{2}.*$)/g, 
        '<span class="text-slate-500 dark:text-slate-400">$1</span>')
      .replace(/(0x[a-fA-F0-9]+)/g, 
        '<span class="text-amber-600 dark:text-amber-400">$1</span>');
    
    return highlighted;
  };

  // Function to highlight multiple lines of code with line numbers
  const highlightMultiLineCode = (code: string, id: string) => {
    if (!code) return null;
    
    const lines = code.split('\n');
    return (
      <div className="relative overflow-x-auto w-full">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button 
              variant="ghost" 
              size="sm" 
              className="absolute right-2 top-2 h-7 w-7 p-0" 
              onClick={() => copyToClipboard(code, id)}
            >
              {copied === id ? <Check size={14} /> : <Copy size={14} />}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>{copied === id ? "Copied!" : "Copy code"}</p>
          </TooltipContent>
        </Tooltip>
        
        <table className="w-full text-xs">
          <tbody>
            {lines.map((line, idx) => (
              <tr key={idx} className={idx % 2 === 0 ? "bg-slate-50 dark:bg-slate-900" : "bg-white dark:bg-slate-800"}>
                <td className="px-2 py-1 text-right text-slate-500 dark:text-slate-400 select-none w-12 border-r border-slate-200 dark:border-slate-700">
                  {idx + 1}
                </td>
                <td 
                  className="px-2 py-1 font-mono whitespace-pre overflow-x-auto dark:text-slate-200"
                  dangerouslySetInnerHTML={{ __html: highlightCode(line) }}
                />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <Card className={`border-l-4 ${riskColors[result.risk]}`}>
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              {riskIcons[result.risk]}
              {result.name}
            </CardTitle>
            <CardDescription className="dark:text-slate-400">Category: {result.category}</CardDescription>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge className={riskBadgeColors[result.risk]}>
              {result.risk.charAt(0).toUpperCase() + result.risk.slice(1)} Risk
            </Badge>
            <div className="text-xs font-semibold bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md text-slate-700 dark:text-slate-300">
              Severity: <span className="text-slate-700 dark:text-slate-300">{severityScore[result.risk].toFixed(1)}/10</span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-3">{result.description}</p>
        
        {result.matches && result.matches.length > 0 && (
          <Accordion type="single" collapsible className="mb-3">
            <AccordionItem value="affected-code" className="border-slate-200 dark:border-slate-700">
              <AccordionTrigger className="text-sm font-medium dark:text-slate-200">
                Affected Code ({result.matches.length} {result.matches.length === 1 ? 'instance' : 'instances'})
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-4">
                  {result.matches.map((match, idx) => (
                    <div key={idx} className="bg-slate-100 dark:bg-slate-800 p-2 rounded-md">
                      {match.filename && (
                        <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-1 flex items-center">
                          <span className="mr-1">📄</span> 
                          {match.filename.split('/').pop()}
                          {match.isMultiLine && <Badge className="ml-2 text-xs bg-purple-500 hover:bg-purple-600 dark:bg-purple-700 dark:hover:bg-purple-800">Multi-line</Badge>}
                        </div>
                      )}
                      
                      {/* Display either single line or context */}
                      {match.context ? (
                        <div className="mb-2">
                          <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Context:</div>
                          {highlightMultiLineCode(match.context, `context-${result.name}-${idx}`)}
                        </div>
                      ) : (
                        <div className="relative">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="absolute right-2 top-2 h-7 w-7 p-0" 
                                onClick={() => copyToClipboard(match.line, `line-${result.name}-${idx}`)}
                              >
                                {copied === `line-${result.name}-${idx}` ? <Check size={14} /> : <Copy size={14} />}
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>{copied === `line-${result.name}-${idx}` ? "Copied!" : "Copy code"}</p>
                            </TooltipContent>
                          </Tooltip>
                          
                          <div className="flex items-start">
                            <div className="bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-1 rounded-l-md font-mono text-xs">
                              Line {match.lineNumber}
                            </div>
                            <div 
                              className="px-2 py-1 font-mono text-xs overflow-x-auto flex-1 bg-white dark:bg-slate-800 border-l border-slate-300 dark:border-slate-600 rounded-r-md dark:text-slate-200"
                              dangerouslySetInnerHTML={{ __html: highlightCode(match.line) }}
                            ></div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        )}
        
        <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-md mb-4">
          <p className="font-medium text-sm text-slate-800 dark:text-slate-200 mb-1">Recommendation:</p>
          <p className="text-sm text-slate-600 dark:text-slate-300">{result.recommendation}</p>
        </div>
        
        {/* Adding sources section */}
        {result.sources && result.sources.length > 0 && (
          <div>
            <p className="font-medium text-sm text-slate-800 dark:text-slate-200 mb-2">External Resources:</p>
            <div className="space-y-2">
              {result.sources.map((source, idx) => (
                <a 
                  key={idx}
                  href={source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                >
                  <ExternalLink size={14} />
                  {source.replace(/https?:\/\//, '').split('/')[0]}
                  <span className="text-slate-500 dark:text-slate-400 text-xs">
                    ({source.includes('swcregistry') ? 'SWC Registry' : 
                      source.includes('consensys') ? 'ConsenSys Best Practices' :
                      source.includes('openzeppelin') ? 'OpenZeppelin' :
                      source.includes('chain.link') ? 'Chainlink Docs' :
                      source.includes('ethereum.org') ? 'Ethereum Docs' :
                      source.includes('eips.ethereum') ? 'Ethereum EIPs' :
                      'External Source'})
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ResultCard;
