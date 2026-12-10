"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import {
  UploadCloud,
  FileText,
  AlertCircle,
  X,
  RefreshCw,
  File as FileIcon,
  Image as ImageIcon,
  Archive,
} from "lucide-react";
import { env } from "~/env.js";
import { useFormTheme } from "~/components/public-form/FormThemeContext";

export interface UploadedFileMetadata {
  fileId: string;
  fileName: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
}

interface ImageKitUploaderProps {
  fieldKey?: string;
  fieldLabel: string;
  isRequired?: boolean | null;
  options?: string[] | null;
  value?: string;
  onChange: (val: string) => void;
  error?: string;
  onUploadingChange?: (isUploading: boolean) => void;
  templateId?: string;
}

function formatBytes(bytes: number, decimals = 1): string {
  if (!bytes || bytes === 0) return "0 B";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

function normalizeFileName(file: File): string {
  let name = file.name || "upload";
  name = name.replace(/^.*[/\\]/, "");

  const dotIndex = name.lastIndexOf(".");
  const hasExt = dotIndex !== -1 && dotIndex < name.length - 1;

  if (hasExt) {
    return name;
  }

  const mime = (file.type || "").toLowerCase();
  let ext = "jpg";
  if (mime === "image/png") ext = "png";
  else if (mime === "image/webp") ext = "webp";
  else if (mime === "image/gif") ext = "gif";
  else if (mime === "image/svg+xml") ext = "svg";
  else if (mime === "image/heic" || mime === "image/heif") ext = "jpg";
  else if (mime === "application/pdf") ext = "pdf";
  else if (mime.includes("word") || mime.includes("doc")) ext = "docx";
  else if (mime.includes("sheet") || mime.includes("excel")) ext = "xlsx";
  else if (mime.includes("zip")) ext = "zip";

  return `${name}.${ext}`;
}

async function optimizeImageIfApplicable(file: File): Promise<File> {
  const mime = (file.type || "").toLowerCase();
  const ext = (file.name.split(".").pop() || "").toLowerCase();

  const isImage = mime.startsWith("image/") || ["jpg", "jpeg", "png", "webp", "heic"].includes(ext);
  if (!isImage || mime === "image/svg+xml" || ext === "svg" || mime === "image/gif" || ext === "gif") {
    return file;
  }

  if (typeof window === "undefined" || typeof document === "undefined") {
    return file;
  }

  return new Promise<File>((resolve) => {
    const img = new window.Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      try {
        const { width, height } = img;
        const maxDimension = 2560;

        let targetWidth = width;
        let targetHeight = height;

        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            targetWidth = maxDimension;
            targetHeight = Math.round((height * maxDimension) / width);
          } else {
            targetHeight = maxDimension;
            targetWidth = Math.round((width * maxDimension) / height);
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext("2d");

        if (!ctx) {
          resolve(file);
          return;
        }

        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(file);
              return;
            }

            const baseName = file.name.replace(/\.[^/.]+$/, "") || "camera_photo";
            const optimizedFileName = `${baseName}.jpg`;
            const optimizedFile = new File([blob], optimizedFileName, {
              type: "image/jpeg",
              lastModified: Date.now(),
            });

            resolve(optimizedFile);
          },
          "image/jpeg",
          0.88,
        );
      } catch (err) {
        console.warn("Canvas image optimization failed, using original file:", err);
        resolve(file);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

function getAcceptAttribute(types: string): string | undefined {
  switch (types) {
    case "images":
      return ".jpg,.jpeg,.png,.webp,.gif,.heic,.heif,.avif";
    case "documents":
      return ".pdf,.doc,.docx,.xls,.xlsx,.txt,.csv,.ppt,.pptx,application/pdf";
    case "pdf_only":
      return "application/pdf,.pdf";
    case "archives":
      return ".zip,.rar,.7z,.tar,.gz,application/zip";
    default:
      return undefined;
  }
}

export function ImageKitUploader({
  fieldKey,
  fieldLabel,
  options,
  value,
  onChange,
  error: formError,
  onUploadingChange,
  templateId,
}: ImageKitUploaderProps) {
  const t = useFormTheme();
  // Parse options
  let allowedTypes = "all";
  let maxFileSizeMB = 10;
  let maxFiles = 1;

  if (options && options.length > 0) {
    for (const opt of options) {
      if (typeof opt === "string" && opt.startsWith("{")) {
        try {
          const parsed = JSON.parse(opt);
          if (parsed.allowedTypes) allowedTypes = parsed.allowedTypes;
          if (parsed.maxFileSizeMB) maxFileSizeMB = Number(parsed.maxFileSizeMB);
          if (parsed.maxFiles) maxFiles = Number(parsed.maxFiles);
        } catch {
          // ignore malformed option JSON
        }
      }
    }
  }

  // State
  const [files, setFiles] = useState<UploadedFileMetadata[]>(() => {
    if (!value) return [];
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      return [];
    }
  });

  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    // Size check
    const maxSizeBytes = maxFileSizeMB * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return `File size exceeds max limit of ${maxFileSizeMB} MB (${formatBytes(file.size)})`;
    }

    // Type check
    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    const mime = file.type.toLowerCase();

    if (!["jpg","jpeg","png","gif","webp","heic","heif","avif","pdf","doc","docx","xls","xlsx","txt","csv","ppt","pptx","zip","rar","7z","tar","gz"].includes(ext)) {
      return "This file format is unsupported. SVG or other active images must be converted to PNG or JPEG.";
    }

    if (allowedTypes === "images") {
      if (
        !mime.startsWith("image/") &&
        !["jpg", "jpeg", "png", "gif", "webp", "heic", "heif", "avif"].includes(ext)
      ) {
        return "Invalid file type. Only images (JPG, PNG, GIF, WebP) are allowed.";
      }
    } else if (allowedTypes === "documents") {
      if (!["pdf", "doc", "docx", "xls", "xlsx", "txt", "csv", "ppt", "pptx"].includes(ext)) {
        return "Invalid file type. Only document files (PDF, Word, Excel, TXT) are allowed.";
      }
    } else if (allowedTypes === "pdf_only") {
      if (ext !== "pdf" && mime !== "application/pdf") {
        return "Invalid file type. Only PDF (.pdf) documents are allowed.";
      }
    } else if (allowedTypes === "archives") {
      if (!["zip", "rar", "7z", "tar", "gz"].includes(ext)) {
        return "Invalid file type. Only archive files (ZIP, RAR, 7Z) are allowed.";
      }
    }

    return null;
  };

  const uploadFileToImageKit = async (rawFile: File) => {
    setIsUploading(true);
    if (onUploadingChange) onUploadingChange(true);
    setUploadProgress(0);
    setUploadError(null);

    try {
      // 1. Normalize filename (ensure valid extension exists from MIME if camera capture has none)
      const normalizedName = normalizeFileName(rawFile);
      let workingFile =
        rawFile.name === normalizedName
          ? rawFile
          : new File([rawFile], normalizedName, {
              type: rawFile.type,
              lastModified: rawFile.lastModified,
            });

      // 2. Client-side auto-optimization for images (resizes > 2560px to avoid ImageKit 25MP limit and compresses camera shots)
      workingFile = await optimizeImageIfApplicable(workingFile);

      // 3. Validate file against allowed types & size limits
      const err = validateFile(workingFile);
      if (err) {
        setUploadError(err);
        setIsUploading(false);
        if (onUploadingChange) onUploadingChange(false);
        return;
      }

      const api = (env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/(trpc|api)\/?$/, "").replace(/\/$/, "");
      const intent = await fetch(api + "/uploads/intent/" + fieldKey, {method: "POST"});
      if (!intent.ok) throw new Error("Uploads temporarily unavailable");
      const { id } = await intent.json();
      const xhr = new XMLHttpRequest();

      const uploadPromise = new Promise<UploadedFileMetadata>((resolve, reject) => {
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const percent = Math.round((event.loaded / event.total) * 100);
            setUploadProgress(percent);
          }
        };

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const res = JSON.parse(xhr.responseText);
              resolve(res);
            } catch {
              reject(new Error("Invalid response format from storage provider"));
            }
          } else {
            let errorMsg = `Upload failed with status code ${xhr.status}`;
            try {
              const errRes = JSON.parse(xhr.responseText);
              if (errRes.message) {
                errorMsg = errRes.message;
              } else if (errRes.help) {
                errorMsg = errRes.help;
              }
            } catch {
              // fallback to status code
            }
            reject(new Error(errorMsg));
          }
        };

        xhr.onerror = () => reject(new Error("Network error during file upload"));
        xhr.ontimeout = () => reject(new Error("Upload request timed out"));

        const ext = workingFile.name.split(".").pop()?.toLowerCase() ?? "";
        xhr.open("POST", api + "/uploads/" + id + "?ext=" + encodeURIComponent(ext));
        xhr.timeout = 45000;
        xhr.send(workingFile);
      });

      const uploadedMeta = await uploadPromise;

      const nextFiles = maxFiles === 1 ? [uploadedMeta] : [...files, uploadedMeta];
      setFiles(nextFiles);

      const jsonVal = maxFiles === 1 ? JSON.stringify(uploadedMeta) : JSON.stringify(nextFiles);
      onChange(jsonVal);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Failed to upload file. Please try again.";
      setUploadError(message);
    } finally {
      setIsUploading(false);
      if (onUploadingChange) onUploadingChange(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0]!;
      uploadFileToImageKit(selectedFile);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0]!;
      uploadFileToImageKit(droppedFile);
    }
  };

  const handleRemoveFile = async (index: number, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    const nextFiles = files.filter((_, i) => i !== index);
    setFiles(nextFiles);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    if (nextFiles.length === 0) {
      onChange("");
    } else {
      const jsonVal = maxFiles === 1 ? JSON.stringify(nextFiles[0]) : JSON.stringify(nextFiles);
      onChange(jsonVal);
    }
  };

  const getFileIconComponent = (mime: string, name: string) => {
    if (mime.startsWith("image/") || /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(name)) {
      return ImageIcon;
    }
    if (mime.includes("pdf") || name.endsWith(".pdf")) {
      return FileText;
    }
    if (/\.(zip|rar|7z|gz|tar)$/i.test(name)) {
      return Archive;
    }
    return FileIcon;
  };

  const activeTemplateId = templateId || t.templateId || "modern-minimal";

  const getUploaderContainerStyle = () => {
    switch (activeTemplateId) {
      case "sketch":
        return {
          containerClass:
            "relative cursor-pointer border-[1.5px] border-dashed p-6 text-center transition-all duration-150 rounded-xl hover:border-[#1C1917]",
          containerStyle: {
            borderColor: isDragOver ? "#2563EB" : "#24201D",
            backgroundColor: isDragOver ? "#EFF6FF" : "#FFFFFF",
            color: "#1C1917",
            boxShadow: "1px 2px 0px rgba(36,32,29,0.06)",
          },
          iconBoxClass: "p-3 border-[1.5px] rounded-xl mx-auto inline-block transition-all",
          iconBoxStyle: {
            backgroundColor: "#FDFBF7",
            borderColor: "#24201D",
            color: "#1C1917",
            boxShadow: "1px 2px 0px rgba(36,32,29,0.08)",
          },
          fileItemClass:
            "flex items-center justify-between p-3.5 border-[1.5px] rounded-xl gap-3 transition-all duration-150",
          fileItemStyle: {
            backgroundColor: "#FFFFFF",
            borderColor: "#24201D",
            boxShadow: "1px 2px 0px rgba(36,32,29,0.06)",
          },
        };

      case "neo-brutalist":
        return {
          containerClass:
            "relative cursor-pointer border-[2.5px] border-black bg-white shadow-[4px_4px_0px_0px_#000000] rounded-none p-6 text-center font-mono hover:bg-[#FFFDF5] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0px_0px_#000000] transition-all",
          containerStyle: {
            borderColor: "#000000",
            backgroundColor: isDragOver ? "#FFDC5830" : "#FFFFFF",
          },
          iconBoxClass:
            "p-3 rounded-none border-2 border-black bg-[#FFDC58] text-black mx-auto inline-block shadow-none",
          iconBoxStyle: {},
          fileItemClass:
            "flex items-center justify-between p-3.5 rounded-none border-2 border-black bg-white shadow-[3px_3px_0px_0px_#000000] gap-3 font-mono text-xs text-black",
          fileItemStyle: {},
        };


      case "corporate":
        return {
          containerClass:
            "relative cursor-pointer border-2 border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/60 hover:border-zinc-900 dark:hover:border-zinc-400 rounded-md p-6 text-center transition-all duration-150 font-sans",
          containerStyle: {
            borderColor: isDragOver ? t.primaryColor : undefined,
          },
          iconBoxClass:
            "p-3 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200",
          iconBoxStyle: {},
          fileItemClass:
            "flex items-center justify-between p-3.5 rounded-md border-2 border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 gap-3 font-medium text-sm",
          fileItemStyle: {},
        };

      case "dark-command":
        return {
          containerClass:
            "relative cursor-pointer border border-dashed border-[#1e293b] bg-[#101720] hover:bg-[#151f2b] hover:border-[#05CE91]/60 rounded-xl p-6 text-center font-mono transition-all duration-150 text-slate-300",
          containerStyle: {
            borderColor: isDragOver ? "#05CE91" : undefined,
            boxShadow: isDragOver ? "0 0 20px rgba(5, 206, 145, 0.3)" : undefined,
          },
          iconBoxClass: "p-3 rounded-xl border border-[#1e293b] bg-[#16202c] text-[#05CE91]",
          iconBoxStyle: {},
          fileItemClass:
            "flex items-center justify-between p-3.5 rounded-xl border border-[#1e293b] bg-[#101720] font-mono text-xs gap-3 text-slate-200",
          fileItemStyle: {},
        };

      case "typeform-modern":
        return {
          containerClass:
            "relative cursor-pointer border-2 border-dashed border-white/20 bg-white/[0.03] hover:bg-white/[0.06] hover:border-white/40 rounded-3xl p-8 text-center transition-all duration-200 active:scale-[0.995]",
          containerStyle: {
            borderColor: isDragOver ? t.primaryColor : undefined,
          },
          iconBoxClass:
            "p-4 rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-[#F1EFEA] shadow-lg",
          iconBoxStyle: {},
          fileItemClass:
            "flex items-center justify-between p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-md gap-3",
          fileItemStyle: {},
        };

      case "minimal-float":
        return {
          containerClass:
            "relative cursor-pointer border border-dashed border-white/20 bg-transparent hover:bg-white/5 rounded-xl p-5 text-center transition-all duration-150",
          containerStyle: {
            borderColor: isDragOver ? t.primaryColor : undefined,
          },
          iconBoxClass:
            "p-2.5 rounded-lg bg-white/10 text-[#F1EFEA]",
          iconBoxStyle: {},
          fileItemClass:
            "flex items-center justify-between p-3.5 rounded-xl border-l-2 border-transparent bg-white/[0.04] gap-3 text-sm font-medium",
          fileItemStyle: {
            borderLeftColor: t.primaryColor,
          },
        };

      case "classic-japanese":
        return {
          containerClass:
            "relative cursor-pointer border border-dashed border-[#E3DCD1] bg-[rgba(247,240,229,0.4)] hover:bg-[rgba(247,240,229,0.7)] hover:border-[#A3433C]/40 rounded-[11px] p-6 text-center transition-all duration-300 font-sans shadow-none",
          containerStyle: {
            borderColor: isDragOver ? "#A3433C" : undefined,
          },
          iconBoxClass:
            "p-3 rounded-[11px] border border-[#E3DCD1] bg-[rgba(247,240,229,0.8)] text-[#A09A93]",
          iconBoxStyle: {},
          fileItemClass:
            "flex items-center justify-between p-3.5 rounded-[11px] border border-[#E3DCD1] bg-[rgba(247,240,229,0.4)] text-[#2C2A29] font-sans text-sm gap-3 shadow-none",
          fileItemStyle: {},
        };

      case "modern-minimal":
      default:
        return {
          containerClass:
            "relative cursor-pointer border border-dashed rounded-2xl p-6 text-center transition-all duration-200 hover:brightness-[0.98]",
          containerStyle: {
            borderColor: isDragOver ? t.primaryColor : t.borderColor, // Explicit outline
            backgroundColor: t.inputBg, // Solid background
          },
          iconBoxClass:
            "p-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-700 dark:text-slate-200 shadow-xs",
          iconBoxStyle: {},
          fileItemClass:
            "flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] gap-3 shadow-xs",
          fileItemStyle: {},
        };
    }
  };

  const styleMeta = getUploaderContainerStyle();

  return (
    <div className="space-y-2 font-sans">
      {/* Upload Zone */}
      {files.length < maxFiles && (
        <div
          role="button"
          tabIndex={0}
          aria-label={`Upload file for ${fieldLabel}`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          onClick={() => !isUploading && fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              if (!isUploading) fileInputRef.current?.click();
            }
          }}
          className={`${styleMeta.containerClass} focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${isUploading ? "pointer-events-none opacity-80" : ""}`}
          style={styleMeta.containerStyle}
        >
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileSelect}
            className="hidden"
            disabled={isUploading}
            accept={getAcceptAttribute(allowedTypes)}
          />

          <div className="flex flex-col items-center justify-center space-y-2.5 text-center">
            <div className={styleMeta.iconBoxClass} style={styleMeta.iconBoxStyle}>
              <UploadCloud className="size-6" />
            </div>
            <div>
              <p className="text-sm font-bold" style={{ color: t.textColor }}>
                Click or drag file to upload
              </p>
              <p
                className="text-xs mt-1 font-medium opacity-80"
                style={{ color: t.mutedTextColor }}
              >
                {allowedTypes === "images"
                  ? "Images (JPG, PNG, WebP)"
                  : allowedTypes === "documents"
                    ? "Documents (PDF, Word, Excel)"
                    : allowedTypes === "pdf_only"
                      ? "PDF Documents (.pdf)"
                      : allowedTypes === "archives"
                        ? "Archives (ZIP, RAR)"
                        : "All supported formats"}{" "}
                · Max {maxFileSizeMB} MB
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Uploading Progress State */}
      {isUploading && (
        <div
          className={`p-4 border space-y-2.5 transition-all ${
            activeTemplateId === "neo-brutalist"
              ? "rounded-none border-2 border-black bg-white shadow-[4px_4px_0px_0px_#000000] font-mono text-xs text-black"
              : activeTemplateId === "dark-command"
                ? "rounded-2xl bg-[#14161d] border-[#262830] font-mono text-xs text-white"
                : "rounded-2xl bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="flex items-center gap-2">
              <RefreshCw className="size-3.5 animate-spin" style={{ color: activeTemplateId === "neo-brutalist" ? "#000000" : t.primaryColor }} />
              <span>Uploading attachment...</span>
            </span>
            <span className="font-mono text-xs">{uploadProgress}%</span>
          </div>
          <div
            className={`w-full h-2.5 overflow-hidden ${
              activeTemplateId === "neo-brutalist"
                ? "rounded-none border-2 border-black bg-white p-0"
                : activeTemplateId === "dark-command"
                  ? "rounded-none border border-[#262830] bg-[#10141a] p-0"
                  : "rounded-full bg-slate-200 dark:bg-white/10 p-0.5"
            }`}
          >
            <div
              className={`h-full transition-all duration-200 ease-out ${
                activeTemplateId === "neo-brutalist"
                  ? "rounded-none border-r-2 border-black bg-[#FFDC58]"
                  : activeTemplateId === "dark-command"
                    ? "rounded-none bg-[#05CE91]"
                    : "rounded-full"
              }`}
              style={{
                width: `${uploadProgress}%`,
                backgroundColor:
                  activeTemplateId === "neo-brutalist"
                    ? "#FFDC58"
                    : activeTemplateId === "dark-command"
                      ? "#05CE91"
                      : t.primaryColor,
              }}
            />
          </div>
        </div>
      )}

      {/* Upload Error Banner */}
      {uploadError && (
        <div
          className={`p-4 border text-xs flex items-start justify-between gap-3 shadow-md ${
            activeTemplateId === "neo-brutalist"
              ? "rounded-none border-2 border-black bg-[#fee2e2] text-red-950 font-mono shadow-[4px_4px_0px_0px_#000000]"
              : "rounded-2xl"
          }`}
          style={
            activeTemplateId !== "neo-brutalist"
              ? {
                  backgroundColor: "rgba(220, 38, 38, 0.1)",
                  borderColor: t.errorColor,
                  color: t.errorColor,
                }
              : undefined
          }
        >
          <div className="flex items-start gap-2 font-medium">
            <AlertCircle className="size-4 shrink-0 mt-0.5" />
            <span>{uploadError}</span>
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="text-xs font-bold underline hover:opacity-80 shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* Form Level Error */}
      {formError && !uploadError && (
        <p
          className="text-xs font-medium flex items-center gap-1.5 mt-1"
          style={{ color: t.errorColor }}
        >
          <AlertCircle className="size-3.5" />
          <span>{formError}</span>
        </p>
      )}

      {/* Uploaded File List / Badge */}
      {files.length > 0 && (
        <div className="space-y-2.5 mt-3">
          {files.map((file, idx) => {
            const IconComp = getFileIconComponent(file.mimeType, file.fileName);
            const isImg =
              file.mimeType.startsWith("image/") ||
              /\.(jpg|jpeg|png|gif|webp)$/i.test(file.fileName);

            return (
              <div
                key={file.fileId || idx}
                className={styleMeta.fileItemClass}
                style={styleMeta.fileItemStyle}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {isImg ? (
                    <Image
                      src={file.fileUrl}
                      alt={file.fileName}
                      width={40}
                      height={40}
                      unoptimized
                      className={`size-10 object-cover border shrink-0 ${
                        activeTemplateId === "neo-brutalist"
                          ? "rounded-none border-2 border-black"
                          : "rounded-xl border-slate-200 dark:border-white/10"
                      }`}
                    />
                  ) : (
                    <div
                      className={`p-2.5 shrink-0 border ${
                        activeTemplateId === "neo-brutalist"
                          ? "rounded-none border-2 border-black bg-[#FFDC58] text-black"
                          : "rounded-xl border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-200"
                      }`}
                    >
                      <IconComp className="size-5" />
                    </div>
                  )}

                  <div className="min-w-0">
                    <p
                      className="text-xs font-bold truncate max-w-50 sm:max-w-xs"
                      style={{ color: t.textColor }}
                    >
                      {file.fileName}
                    </p>
                    <p
                      className="text-[10px] font-mono opacity-80"
                      style={{ color: t.mutedTextColor }}
                    >
                      {formatBytes(file.fileSize)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={file.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className={`text-xs font-bold transition-all ${
                      activeTemplateId === "neo-brutalist"
                        ? "px-3 py-1.5 rounded-none border-2 border-black bg-[#FFDC58] text-black shadow-[2px_2px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none uppercase font-mono"
                        : "hover:underline px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10"
                    }`}
                    style={activeTemplateId !== "neo-brutalist" ? { color: t.primaryColor } : undefined}
                  >
                    View
                  </a>

                  <button
                    type="button"
                    onClick={(e) => handleRemoveFile(idx, e)}
                    aria-label={`Remove file ${file.fileName}`}
                    className={`transition-all cursor-pointer ${
                      activeTemplateId === "neo-brutalist"
                        ? "p-1.5 rounded-none border-2 border-black bg-white text-black shadow-[2px_2px_0px_0px_#000000] hover:bg-[#FF6B6B] hover:text-white active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                        : "p-1.5 rounded-lg border border-slate-200 dark:border-white/10 hover:opacity-80"
                    }`}
                    style={activeTemplateId !== "neo-brutalist" ? { color: t.mutedTextColor } : undefined}
                  >
                    <X className="size-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
