import crypto from "crypto";
import { UserRole } from "@prisma/client";

export interface PendingSignupPayload {
  name: string;
  email: string;
  phone: string | null;
  passwordHash: string;
  role: UserRole;
  companyName?: string;
  medicalRegNo?: string;
  state?: string;
  district?: string;
  city?: string;
  area?: string;
  consents?: {
    bookingConsent: boolean;
    remindersConsent?: boolean;
    marketingConsent?: boolean;
    isMinor?: boolean;
    guardianName?: string;
    language?: "en" | "hi";
  };
  ipHash: string | null;
  otpHash: string;
  otpExpiresAt: number;
}

function getEncryptionKey(): Buffer {
  const secret =
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "dizcura-pending-signup-dev-key";
  return crypto.createHash("sha256").update(secret).digest();
}

export function hashOtp(otp: string): string {
  return crypto.createHash("sha256").update(otp.trim()).digest("hex");
}

export function sealPendingSignup(payload: PendingSignupPayload): string {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const plaintext = Buffer.from(JSON.stringify(payload), "utf8");
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("base64url")}.${tag.toString("base64url")}.${encrypted.toString("base64url")}`;
}

export function unsealPendingSignup(token: string): PendingSignupPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [ivStr, tagStr, dataStr] = parts;
    const key = getEncryptionKey();
    const iv = Buffer.from(ivStr, "base64url");
    const tag = Buffer.from(tagStr, "base64url");
    const encrypted = Buffer.from(dataStr, "base64url");
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
    return JSON.parse(decrypted.toString("utf8")) as PendingSignupPayload;
  } catch {
    return null;
  }
}
