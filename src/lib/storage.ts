import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export interface UploadResult {
  url: string;
  provider: "cloudinary" | "local" | "inline";
}

export async function uploadFileSecurely(
  file: File,
  folder = "meddial"
): Promise<UploadResult> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error("Unsupported file type. Allowed: JPG, PNG, WebP, PDF.");
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("File size exceeds 5MB limit.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  // If Cloudinary credentials are configured, upload to Cloudinary
  if (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  ) {
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = crypto
      .createHash("sha1")
      .update(
        `folder=${folder}&timestamp=${timestamp}${process.env.CLOUDINARY_API_SECRET}`
      )
      .digest("hex");

    const formData = new FormData();
    formData.append("file", new Blob([buffer], { type: file.type }), file.name);
    formData.append("api_key", process.env.CLOUDINARY_API_KEY);
    formData.append("timestamp", String(timestamp));
    formData.append("folder", folder);
    formData.append("signature", signature);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/auto/upload`,
      { method: "POST", body: formData }
    );
    if (!res.ok) {
      throw new Error("Cloudinary upload failed.");
    }
    const data = (await res.json()) as { secure_url: string };
    return { url: data.secure_url, provider: "cloudinary" };
  }

  // On Vercel without Cloudinary, store as a compact base64 Data URL (max 2MB)
  if (process.env.VERCEL) {
    if (file.size > 2 * 1024 * 1024) {
      throw new Error("File size exceeds 2MB limit for direct upload without Cloudinary.");
    }
    const base64 = buffer.toString("base64");
    return {
      url: `data:${file.type};base64,${base64}`,
      provider: "inline",
    };
  }

  // Secure local fallback for development
  const ext = file.type === "application/pdf"
    ? "pdf"
    : file.type.split("/")[1] === "jpeg"
    ? "jpg"
    : file.type.split("/")[1];
  const safeName = `${crypto.randomUUID()}.${ext}`;
  const safeFolder = folder.replace(/[^a-z0-9_-]/gi, "");
  const uploadDir = path.join(process.cwd(), "public", "uploads", safeFolder);
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, safeName), buffer);

  return {
    url: `/uploads/${safeFolder}/${safeName}`,
    provider: "local",
  };
}
