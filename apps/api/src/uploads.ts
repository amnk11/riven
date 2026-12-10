import express from "express";
import { z } from "zod";
import { detectUpload } from "./upload-formats.js";
import { db, sql } from "@repo/database";
import { ImageKitStorage } from "@repo/services/storage/imagekit";
import { isImageKitDeliveryUrl } from "@repo/services/storage/delivery-url";

const router: express.Router = express.Router();
const maxBytes = 10 * 1024 * 1024;
router.post("/intent/:field", async (req, res) => {
  const field = z.uuid().safeParse(req.params.field);
  if (!field.success) return res.sendStatus(400);
  const intent = await db.transaction(async tx => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${field.data}))`);
    return tx.execute<{id:string}>(sql`insert into upload_intents(field_id,form_id,original_field_id)
      select f.id,f.form_id,f.id from form_fields f join forms on forms.id=f.form_id
      where f.id=${field.data} and f.type='FILE_UPLOAD' and forms.is_published
      and (select count(*) from upload_intents where field_id=f.id and created_at>now()-interval '1 hour') < 120
      returning id`);
  });
  if (!intent.rows[0]) return res.status(429).json({message:"Uploads unavailable for this field"});
  return res.set("Cache-Control","no-store").json(intent.rows[0]);
});
router.post("/:id", express.raw({type:()=>true,limit:maxBytes}), async (req,res) => {
  const id = z.uuid().safeParse(req.params.id);
  if (!id.success || !Buffer.isBuffer(req.body) || !req.body.length) return res.sendStatus(415);
  const bytes: Buffer = req.body;
  const extension = req.query.ext;
  const upload = typeof extension === "string" ? detectUpload(bytes, extension.toLowerCase()) : null;
  if (!upload) return res.sendStatus(415);
  const {ext, mime, category} = upload;
  const key = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!key) return res.sendStatus(503);
  const result = await db.execute<{options:string[] | null}>(sql`update upload_intents u set uploading=true
    from form_fields f, forms where u.id=${id.data} and u.field_id=f.id and forms.id=f.form_id
    and f.type='FILE_UPLOAD' and forms.is_published and not u.uploading and u.created_at>now()-interval '5 minutes' returning f.options`);
  if (!result.rows[0]) return res.sendStatus(403);
  const options = (result.rows[0].options ?? []).find(o=>o.startsWith("{"));
  const limits = z.object({
    maxFileSizeMB: z.coerce.number().positive().default(10),
    allowedTypes: z.enum(["all", "images", "documents", "pdf_only", "archives"]).default("all"),
  });
  const config = limits.parse(options ? JSON.parse(options) : {});

  if (bytes.length > Math.min(maxBytes, config.maxFileSizeMB * 1024 * 1024) ||
    !["all", category, ...(ext === "pdf" ? ["pdf_only"] : [])].includes(config.allowedTypes)) return res.sendStatus(415);
  const form = new FormData();
  form.set("file", new Blob([new Uint8Array(bytes)],{type:mime}),id.data+"."+ext);
  form.set("fileName", id.data+"."+ext);
  form.set("folder","/riven");
  const response = await fetch("https://upload.imagekit.io/api/v1/files/upload",{method:"POST",body:form,
    headers:{Authorization:"Basic "+Buffer.from(key+":").toString("base64")},signal:AbortSignal.timeout(30000)});
  if (!response.ok) return res.sendStatus(502);
  const payload: unknown = await response.json();
  const fileId = z.object({fileId:z.string().regex(/^[A-Za-z0-9_-]+$/)}).safeParse(payload);
  if (!fileId.success) return res.sendStatus(502);
  const file = z.object({url:z.string(),name:z.string().min(1).max(255),size:z.number().int().positive().max(maxBytes)}).safeParse(payload);
  if (!file.success || !isImageKitDeliveryUrl(file.data.url, process.env.IMAGEKIT_URL_ENDPOINT)) {
    await new ImageKitStorage().deleteFile(fileId.data.fileId);
    return res.sendStatus(502);
  }
  const metadata = {fileId:id.data,fileName:file.data.name,fileUrl:file.data.url,mimeType:mime,fileSize:file.data.size};
  try {
    const stored = await db.execute(sql`update upload_intents set metadata=${JSON.stringify(metadata)}::jsonb,remote_id=${fileId.data.fileId} where id=${id.data}`);
    if (stored.rowCount !== 1) throw new Error("Upload intent unavailable");
  } catch {
    await new ImageKitStorage().deleteFile(fileId.data.fileId);
    return res.sendStatus(502);
  }
  return res.json(metadata);
});
export default router;
