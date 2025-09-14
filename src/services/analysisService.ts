
import { AnalysisResult, AnalysisMatch } from "@/types/analysis";
import { vulnerabilityChecks } from "@/lib/vulnerabilityChecks";

// Enhanced analysis with context awareness and pattern matching
export const performVulnerabilityChecks = (sourceCode: string): AnalysisResult[] => {
  // Parse code into lines for analysis
  const lines = sourceCode.split('\n');
  let currentFilename: string | undefined = undefined;
  
  // Process lines to track file context
  const processedLines = lines.map((line, index) => {
    if (line.startsWith('// FILE: ')) {
      currentFilename = line.replace('// FILE: ', '').trim();
      return { line, lineNumber: index + 1, filename: currentFilename };
    }
    return { line, lineNumber: index + 1, filename: currentFilename };
  });
  
  // Map lines to their contexts for improved pattern detection
  const sourceContext = buildContextAwareSource(processedLines, lines);
  
  return vulnerabilityChecks.map(check => {
    const matches: AnalysisMatch[] = [];
    
    // Apply pattern matching with context awareness
    check.patterns.forEach(pattern => {
      const regex = new RegExp(pattern, "i");
      
      processedLines.forEach(({ line, lineNumber, filename }, index) => {
        // Basic pattern matching
        if (regex.test(line)) {
          // Get surrounding context (up to 2 lines before and after for better analysis)
          const contextBefore = index >= 2 ? processedLines.slice(index - 2, index).map(l => l.line) : 
                               processedLines.slice(0, index).map(l => l.line);
          const contextAfter = index < processedLines.length - 2 ? 
                              processedLines.slice(index + 1, index + 3).map(l => l.line) : 
                              processedLines.slice(index + 1).map(l => l.line);
          
          // Deep analysis to reduce false positives
          if (validateVulnerability(check.name, line, contextBefore, contextAfter)) {
            matches.push({
              lineNumber,
              line: line.trim(),
              pattern,
              filename,
              context: [...contextBefore, line, ...contextAfter].join('\n')
            });
          }
        }
      });
      
      // Advanced pattern matching for multi-line vulnerabilities
      if (check.supportsMultiLine && sourceContext.length > 0) {
        findMultiLinePatterns(sourceContext, check, regex, matches);
      }
    });
    
    // Cross-reference findings with known safe patterns to reduce false positives
    const filteredMatches = filterFalsePositives(matches, check.name);
    
    return {
      ...check,
      detected: filteredMatches.length > 0,
      matches: filteredMatches
    };
  });
};

// Build context-aware source code representation
const buildContextAwareSource = (
  processedLines: Array<{line: string, lineNumber: number, filename?: string}>,
  rawLines: string[]
) => {
  // Group code into logical blocks (functions, contracts, etc.)
  const blocks: Array<{
    type: string, 
    content: string, 
    startLine: number, 
    endLine: number,
    filename?: string
  }> = [];
  
  let currentBlock: {
    type: string,
    content: string[],
    startLine: number,
    endLine: number,
    filename?: string
  } | null = null;
  
  let bracketCount = 0;
  let inBlockComment = false;
  
  processedLines.forEach(({line, lineNumber, filename}, index) => {
    // Track block comments
    if (line.includes('/*')) inBlockComment = true;
    if (line.includes('*/')) inBlockComment = false;
    
    // Detect start of a new code block
    if (!inBlockComment && !currentBlock && 
        (line.includes('contract ') || line.includes('function ') || 
         line.includes('struct ') || line.includes('library '))) {
      
      const type = line.includes('contract ') ? 'contract' : 
                  line.includes('function ') ? 'function' :
                  line.includes('struct ') ? 'struct' : 'library';
      
      currentBlock = {
        type,
        content: [line],
        startLine: lineNumber,
        endLine: -1,
        filename
      };
      
      if (line.includes('{')) bracketCount++;
    }
    // For existing blocks, track content and brackets
    else if (currentBlock) {
      currentBlock.content.push(line);
      
      if (line.includes('{')) bracketCount++;
      if (line.includes('}')) bracketCount--;
      
      // When brackets balance out, block is complete
      if (bracketCount === 0 && currentBlock.content.length > 1) {
        currentBlock.endLine = lineNumber;
        blocks.push({
          ...currentBlock,
          content: currentBlock.content.join('\n')
        });
        currentBlock = null;
      }
    }
  });
  
  return blocks;
};

// Validate if a potential vulnerability is likely real based on context
const validateVulnerability = (
  vulnType: string, 
  line: string, 
  contextBefore: string[], 
  contextAfter: string[]
): boolean => {
  // Reduce false positives by checking context
  
  // Reentrancy validation
  if (vulnType === "Reentrancy") {
    // Check if external call is wrapped in proper checks
    const hasLockCheck = contextBefore.some(l => 
      l.includes('nonReentrant') || l.includes('mutex') || l.includes('locked'));
    
    // If proper locks are in place, likely not vulnerable
    if (hasLockCheck) return false;
  }
  
  // Unchecked math validation
  if (vulnType === "Unchecked math") {
    // SafeMath usage or Solidity 0.8+ with overflow checks
    const usesSafeMath = contextBefore.some(l => 
      l.includes('SafeMath') || l.includes('using SafeMath'));
    
    // Solidity pragma check for 0.8.0 or higher (has built-in overflow protection)
    const isSolidity08Plus = contextBefore.some(l => 
      l.includes('pragma solidity') && 
      /0\.8\.\d+/.test(l));
    
    if (usesSafeMath || isSolidity08Plus) return false;
  }
  
  // For other vulnerability types, just return true for now
  return true;
};

// Find patterns that span multiple lines
const findMultiLinePatterns = (
  sourceContext: Array<{type: string, content: string, startLine: number, endLine: number, filename?: string}>,
  check: any,
  regex: RegExp,
  matches: AnalysisMatch[]
) => {
  sourceContext.forEach(block => {
    if (regex.test(block.content)) {
      // For multi-line matches, we add the first line of the block
      const firstLineMatch = block.content.split('\n')[0];
      
      matches.push({
        lineNumber: block.startLine,
        line: firstLineMatch.trim(),
        pattern: regex.source,
        filename: block.filename,
        context: block.content,
        isMultiLine: true
      });
    }
  });
};

// Filter out false positives 
const filterFalsePositives = (matches: AnalysisMatch[], vulnType: string): AnalysisMatch[] => {
  return matches.filter(match => {
    // For now, return all matches, but we can implement specific filters here
    return true;
  });
};
