const formats = {
  jpg: ["image/jpeg", "images"], jpeg: ["image/jpeg", "images"],
  png: ["image/png", "images"], gif: ["image/gif", "images"], webp: ["image/webp", "images"],
  heic: ["image/heic", "images"], heif: ["image/heif", "images"], avif: ["image/avif", "images"],
  pdf: ["application/pdf", "documents"],
  doc: ["application/msword", "documents"], xls: ["application/vnd.ms-excel", "documents"],
  ppt: ["application/vnd.ms-powerpoint", "documents"],
  docx: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", "documents"],
  xlsx: ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "documents"],
  pptx: ["application/vnd.openxmlformats-officedocument.presentationml.presentation", "documents"],
  txt: ["text/plain", "documents"], csv: ["text/csv", "documents"],
  zip: ["application/zip", "archives"], rar: ["application/vnd.rar", "archives"],
  "7z": ["application/x-7z-compressed", "archives"], tar: ["application/x-tar", "archives"],
  gz: ["application/gzip", "archives"],
} as const;
type Extension = keyof typeof formats;

export function detectUpload(bytes: Buffer, extension: string) {
  if (!Object.hasOwn(formats, extension)) return null;
  const ext = extension as Extension;
  const hex = (prefix: string) => bytes.subarray(0, prefix.length / 2).toString("hex") === prefix;
  const ascii = (offset: number, value: string) => bytes.subarray(offset, offset + value.length).toString() === value;
  const matches = (() => {
    switch (ext) {
      case "jpg": case "jpeg": return hex("ffd8ff");
      case "png": return hex("89504e470d0a1a0a");
      case "gif": return ascii(0, "GIF87a") || ascii(0, "GIF89a");
      case "webp": return ascii(0, "RIFF") && ascii(8, "WEBP");
      case "heic": case "heif": case "avif":
        return ascii(4, "ftyp") && (ext === "avif" ? /^(avif|avis)$/ : /^(heic|heix|hevc|hevx|mif1|msf1)$/).test(bytes.subarray(8, 12).toString());
      case "pdf": return ascii(0, "%PDF-");
      case "doc": case "xls": case "ppt": return hex("d0cf11e0a1b11ae1");
      case "docx": case "xlsx": case "pptx":
        return hex("504b0304") && bytes.includes("[Content_Types].xml") &&
          bytes.includes(ext === "docx" ? "word/document.xml" : ext === "xlsx" ? "xl/workbook.xml" : "ppt/presentation.xml");
      case "zip": return hex("504b0304") || hex("504b0506");
      case "rar": return hex("526172211a0700") || hex("526172211a070100");
      case "7z": return hex("377abcaf271c");
      case "tar": return ascii(257, "ustar");
      case "gz": return hex("1f8b08");
      case "txt": case "csv":
        try { return !new TextDecoder("utf-8", {fatal:true}).decode(bytes).includes("\0"); }
        catch { return false; }
    }
  })();
  if (!matches) return null;
  const [mime, category] = formats[ext];
  return {ext, mime, category};
}
