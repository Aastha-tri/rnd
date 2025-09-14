
import JSZip from 'jszip';

interface FileContent {
  filename: string;
  content: string;
}

// Function to extract files from a ZIP archive
export const extractZipFiles = async (zipFile: File): Promise<FileContent[]> => {
  try {
    const jszip = new JSZip();
    const zip = await jszip.loadAsync(zipFile);
    const files: FileContent[] = [];

    const promises = Object.keys(zip.files).map(async (filename) => {
      const zipEntry = zip.files[filename];
      
      // Skip directories and hidden files
      if (zipEntry.dir || filename.startsWith('__MACOSX/') || filename.startsWith('.')) {
        return;
      }

      // Only process supported file types
      if (
        filename.endsWith('.sol') || 
        filename.endsWith('.vy') || 
        filename.endsWith('.js') || 
        filename.endsWith('.ts')
      ) {
        const content = await zipEntry.async('string');
        files.push({
          filename,
          content
        });
      }
    });

    await Promise.all(promises);
    return files;
  } catch (error) {
    console.error('Error extracting ZIP:', error);
    throw new Error('Failed to extract ZIP file');
  }
};

// Function to combine multiple file contents for analysis
export const combineFileContents = (files: FileContent[]): string => {
  return files.map(file => {
    return `\n// FILE: ${file.filename}\n${file.content}`;
  }).join('\n');
};
