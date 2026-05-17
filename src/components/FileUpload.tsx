import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { FileUp, X } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';

// Initialize pdfjs worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

interface FileUploadProps {
  onFileContent: (content: string, fileName: string) => void;
  onClear: () => void;
  currentFile: string | null;
}

export function FileUpload({ onFileContent, onClear, currentFile }: FileUploadProps) {
  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    if (file.type === 'application/pdf') {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const typedarray = new Uint8Array(e.target?.result as ArrayBuffer);
        const pdf = await pdfjsLib.getDocument(typedarray).promise;
        let fullText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items.map((item: any) => item.str).join(' ');
          fullText += pageText + '\n';
        }
        onFileContent(fullText, file.name);
      };
      reader.readAsArrayBuffer(file);
    } else {
      const text = await file.text();
      onFileContent(text, file.name);
    }
  }, [onFileContent]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/plain': ['.txt'],
      'text/markdown': ['.md'],
      'application/pdf': ['.pdf'],
    },
    multiple: false,
  });

  if (currentFile) {
    return (
      <div className="flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full text-sm border border-blue-200">
        <span className="truncate max-w-[150px] font-medium">{currentFile}</span>
        <button onClick={onClear} className="hover:bg-blue-200 rounded-full p-0.5 transition-colors">
          <X size={14} />
        </button>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={`cursor-pointer transition-colors ${
        isDragActive ? 'text-blue-600 scale-110' : 'text-slate-400 hover:text-slate-600'
      }`}
      title="Загрузить документ (.txt, .md, .pdf)"
    >
      <input {...getInputProps()} />
      <FileUp size={24} />
    </div>
  );
}
