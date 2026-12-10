export interface ImageKitAuthParams {
  token: string;
  expire: number;
  signature: string;
  publicKey: string;
  urlEndpoint: string;
}

export interface UploadedFileMetadata {
  fileId: string;
  fileName: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
}

export interface FileUploadOptions {
  allowedTypes?: "all" | "images" | "documents" | "archives" | "pdf_only";
  maxFileSizeMB?: number;
  maxFiles?: number;
}
