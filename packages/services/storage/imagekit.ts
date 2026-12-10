import crypto from "node:crypto";
import { logger } from "@repo/logger";
import type { ImageKitAuthParams } from "./types";

export class ImageKitStorage {
  private get publicKey(): string {
    return process.env.IMAGEKIT_PUBLIC_KEY || process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY || "";
  }

  private get privateKey(): string {
    return process.env.IMAGEKIT_PRIVATE_KEY || "";
  }

  private get urlEndpoint(): string {
    return process.env.IMAGEKIT_URL_ENDPOINT || process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT || "";
  }

  public getAuthParams(): ImageKitAuthParams {
    const token = crypto.randomUUID();
    // Expiration timestamp in seconds (default 30 minutes)
    const expire = Math.floor(Date.now() / 1000) + 1800;

    const signature = crypto
      .createHmac("sha1", this.privateKey)
      .update(token + expire.toString())
      .digest("hex");

    return {
      token,
      expire,
      signature,
      publicKey: this.publicKey,
      urlEndpoint: this.urlEndpoint,
    };
  }

  public async deleteFile(fileId: string): Promise<boolean> {
    if (!/^[A-Za-z0-9_-]+$/.test(fileId)) return false;
    if (!this.privateKey) {
      logger.warn("ImageKit cleanup unavailable because storage is unconfigured");
      return false;
    }

    try {
      const authHeader = `Basic ${Buffer.from(`${this.privateKey}:`).toString("base64")}`;
      const response = await fetch(`https://api.imagekit.io/v1/files/${fileId}`, {
        method: "DELETE",
        signal: AbortSignal.timeout(10000),
        headers: {
          Authorization: authHeader,
        },
      });

      if (!response.ok && response.status !== 404) {
        logger.error("ImageKit cleanup failed", {status: response.status});
        return false;
      }

      
      return true;
    } catch {
      logger.error("ImageKit cleanup request failed");
      return false;
    }
  }

  public async deleteFiles(fileIds: string[]): Promise<void> {
    if (!fileIds || fileIds.length === 0) return;
    await Promise.all(fileIds.map((id) => this.deleteFile(id)));
  }
}
