import { ImageKitStorage } from "./imagekit";
export * from "./types";
export * from "./imagekit";

export class StorageService {
  private imagekit = new ImageKitStorage();

  public getUploadAuthParams() {
    return this.imagekit.getAuthParams();
  }

  public async deleteFile(fileId: string): Promise<boolean> {
    return this.imagekit.deleteFile(fileId);
  }

  public async deleteFiles(fileIds: string[]): Promise<void> {
    return this.imagekit.deleteFiles(fileIds);
  }
}

export default StorageService;
