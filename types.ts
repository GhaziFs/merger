
// This is a workaround for using pdf-lib from a CDN
// We are extending the Window interface to let TypeScript know about PDFLib
declare global {
  interface Window {
    PDFLib: any;
  }
}

export interface UploadedFile {
  file: File;
  previewUrl: string | null;
  type: 'image' | 'pdf';
}
