
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload } from "lucide-react";

interface FileUploadProps {
  onFileUpload: (files: FileList | null) => void;
  isAnalyzing: boolean;
}

const FileUpload = ({ onFileUpload, isAnalyzing }: FileUploadProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFileUpload(e.target.files);
    // Reset input value so the same file can be uploaded again if needed
    e.target.value = '';
  };

  return (
    <Card className="mb-4">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Upload Smart Contract File</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="border-2 border-dashed border-slate-300 rounded-md p-6 text-center">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            disabled={isAnalyzing}
            className="hidden"
            accept=".sol,.vy,.js,.ts,.zip"
          />
          
          <div className="flex flex-col items-center">
            <Upload className="h-8 w-8 text-slate-400 mb-2" />
            <p className="text-sm text-slate-600 mb-3">
              Upload a smart contract file or ZIP archive containing multiple files
            </p>
            <Button 
              onClick={handleButtonClick}
              disabled={isAnalyzing}
              variant="outline"
              className="mt-2"
            >
              Select File
            </Button>
            <p className="text-xs text-slate-500 mt-2">
              Supported formats: .sol, .vy, .js, .ts, .zip
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default FileUpload;
