import { expect, it } from "vitest";
import { detectUpload } from "../../../apps/api/src/upload-formats";

it.each([
  ["rar", "526172211a0700"], ["7z", "377abcaf271c"], ["gz", "1f8b08"],
  ["doc", "d0cf11e0a1b11ae1"], ["xls", "d0cf11e0a1b11ae1"], ["ppt", "d0cf11e0a1b11ae1"],
  ["jpeg", "ffd8ff"], ["zip", "504b0506"],
])("accepts the %s signature and rejects mismatched bytes", (ext, prefix) => {
  expect(detectUpload(Buffer.from(prefix,"hex"),ext)?.ext).toBe(ext);
  expect(detectUpload(Buffer.from("invalid"),ext)).toBeNull();
});

it("distinguishes supported archive containers and disallows SVG", () => {
  const office = Buffer.concat([Buffer.from("504b0304","hex"),Buffer.from("[Content_Types].xml xl/workbook.xml")]);
  expect(detectUpload(office,"xlsx")?.category).toBe("documents");
  expect(detectUpload(office,"docx")).toBeNull();
  expect(detectUpload(Buffer.from("<svg/>"),"svg")).toBeNull();
});
