
import React, { useState, useCallback } from 'react';
import type { UploadedFile } from './types';
import FileUpload from './components/FileUpload';
import { DownloadIcon, LoaderIcon } from './components/Icons';

const App: React.FC = () => {
  const [file1, setFile1] = useState<UploadedFile | null>(null);
  const [file2, setFile2] = useState<UploadedFile | null>(null);
  const [isMerging, setIsMerging] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (
    file: File,
    setter: React.Dispatch<React.SetStateAction<UploadedFile | null>>
  ) => {
    setError(null);
    const fileType = file.type.startsWith('image/') ? 'image' : 'pdf';
    
    if (file.type !== 'application/pdf' && !file.type.startsWith('image/')) {
        setError('Unsupported file type. Please upload an image or a PDF.');
        return;
    }

    const uploadedFile: UploadedFile = {
      file,
      type: fileType,
      previewUrl: fileType === 'image' ? URL.createObjectURL(file) : null,
    };
    setter(uploadedFile);
  };

  const handleReset = () => {
    setFile1(null);
    setFile2(null);
    setError(null);
    setIsMerging(false);
  };

  const handleMergeAndExport = useCallback(async () => {
    if (!file1 || !file2) return;

    setIsMerging(true);
    setError(null);

    try {
      const { PDFDocument, rgb, PageSizes } = window.PDFLib;
      const newPdfDoc = await PDFDocument.create();

      const processFile = async (uploadedFile: UploadedFile) => {
        const fileBytes = await uploadedFile.file.arrayBuffer();
        if (uploadedFile.type === 'pdf') {
          const pdfToMerge = await PDFDocument.load(fileBytes);
          const copiedPages = await newPdfDoc.copyPages(pdfToMerge, pdfToMerge.getPageIndices());
          copiedPages.forEach((page) => newPdfDoc.addPage(page));
        } else if (uploadedFile.type === 'image') {
          let image;
          if (uploadedFile.file.type === 'image/png') {
              image = await newPdfDoc.embedPng(fileBytes);
          } else {
              image = await newPdfDoc.embedJpg(fileBytes);
          }
          
          const page = newPdfDoc.addPage(PageSizes.A4);
          const { width, height } = page.getSize();
          const imageDims = image.scale(1);

          const scale = Math.min(width / imageDims.width, height / imageDims.height);
          
          page.drawImage(image, {
            x: (width - imageDims.width * scale) / 2,
            y: (height - imageDims.height * scale) / 2,
            width: imageDims.width * scale,
            height: imageDims.height * scale,
          });
        }
      };

      await processFile(file1);
      await processFile(file2);

      const pdfBytes = await newPdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'merged-document.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);

    } catch (e) {
      console.error(e);
      setError('An error occurred while merging the files. Please try again.');
    } finally {
      setIsMerging(false);
    }
  }, [file1, file2]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 font-sans">
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-800 dark:text-white">
             Merger Tool
          </h1>
         
        </header>

        <main className="bg-white dark:bg-gray-800/50 shadow-2xl rounded-2xl p-6 sm:p-8 ring-1 ring-gray-900/5 dark:ring-white/10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            <FileUpload
              id="file1"
              file={file1}
              onFileChange={(file) => handleFileChange(file, setFile1)}
              onClear={() => setFile1(null)}
              title="First File"
            />
            <FileUpload
              id="file2"
              file={file2}
              onFileChange={(file) => handleFileChange(file, setFile2)}
              onClear={() => setFile2(null)}
              title="Second File"
            />
          </div>

          {error && (
            <div className="mt-6 p-3 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg text-center text-sm">
              {error}
            </div>
          )}

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={handleMergeAndExport}
              disabled={!file1 || !file2 || isMerging}
              className="w-full sm:w-auto flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 dark:disabled:bg-indigo-800 disabled:cursor-not-allowed transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-900"
            >
              {isMerging ? (
                <>
                  <LoaderIcon className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" />
                  Merging...
                </>
              ) : (
                <>
                  <DownloadIcon className="-ml-1 mr-2 h-5 w-5"/>
                  Merge & Export PDF
                </>
              )}
            </button>
            <button
              onClick={handleReset}
              className="w-full sm:w-auto px-6 py-3 border border-gray-300 dark:border-gray-600 text-base font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 dark:focus:ring-offset-gray-900"
            >
              Reset
            </button>
          </div>
        </main>
        <footer className="text-center mt-8 text-sm text-gray-500 dark:text-gray-400">
        </footer>
      </div>
    </div>
  );
};

export default App;
