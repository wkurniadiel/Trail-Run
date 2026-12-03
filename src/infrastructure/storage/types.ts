export const allowedMediaTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
] as const;

export type UploadRequest = {
  ownerId: string;
  fileName: string;
  contentType: (typeof allowedMediaTypes)[number];
  sizeBytes: number;
};

export interface ObjectStorage {
  createUploadUrl(
    input: UploadRequest,
  ): Promise<{ objectKey: string; uploadUrl: string; expiresAt: Date }>;
  createReadUrl(objectKey: string): Promise<string>;
  delete(objectKey: string): Promise<void>;
}
