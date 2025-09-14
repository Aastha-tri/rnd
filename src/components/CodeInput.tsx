
import { useState, useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, Check } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface CodeInputProps {
  code: string;
  setCode: (code: string) => void;
  isAnalyzing: boolean;
}

const CodeInput = ({ code, setCode, isAnalyzing }: CodeInputProps) => {
  const [copied, setCopied] = useState(false);
  const [highlightedLines, setHighlightedLines] = useState<string[]>([]);

  // Function to highlight Solidity code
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

  // Process the code for display
  useEffect(() => {
    if (code) {
      const lines = code.split('\n');
      const processed = lines.map((line) => highlightCode(line));
      setHighlightedLines(processed);
    } else {
      setHighlightedLines([]);
    }
  }, [code]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCode(e.target.value);
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg">Smart Contract Code</CardTitle>
          {code && (
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-7 w-7 p-0" 
              onClick={copyToClipboard}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span className="sr-only">Copy code</span>
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {code && highlightedLines.length > 0 ? (
          <div className="border rounded-md bg-slate-50 dark:bg-slate-900">
            <ScrollArea className="h-[400px] w-full">
              <div className="relative w-full">
                <table className="w-full text-xs font-mono">
                  <tbody>
                    {highlightedLines.map((line, idx) => (
                      <tr key={idx} className={idx % 2 === 0 ? "bg-slate-50 dark:bg-slate-900" : "bg-white dark:bg-slate-800"}>
                        <td className="px-2 py-1 text-right text-slate-500 dark:text-slate-400 select-none w-12 border-r border-slate-200 dark:border-slate-700">
                          {idx + 1}
                        </td>
                        <td 
                          className="px-2 py-1 whitespace-pre text-slate-800 dark:text-slate-200"
                          dangerouslySetInnerHTML={{ __html: line }}
                        />
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </ScrollArea>
            <Textarea
              value={code}
              onChange={handleChange}
              disabled={isAnalyzing}
              className="font-mono h-[400px] resize-none hidden"
            />
          </div>
        ) : (
          <Textarea
            placeholder="Paste your smart contract code here (Solidity, Vyper, etc.)"
            className="font-mono h-[400px] resize-none bg-slate-50 dark:bg-slate-900 dark:text-slate-200"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            disabled={isAnalyzing}
          />
        )}
      </CardContent>
    </Card>
  );
};

export default CodeInput;
