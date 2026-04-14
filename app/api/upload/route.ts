import { requireAuth } from "@/lib/api-auth";
import { NextRequest } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { createHash } from "crypto";

const CLOUDINARY_URL = process.env.CLOUDINARY_URL;
const CLOUDINARY_UPLOAD_FOLDER = process.env.CLOUDINARY_UPLOAD_FOLDER || "career_portal";

// Allowed MIME types mapped to their safe file extensions
const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  "image/jpeg":      ".jpg",
  "image/png":       ".png",
  "image/webp":      ".webp",
  "image/gif":       ".gif",
  "application/pdf": ".pdf",
};

const MAX_SIZE = 10 * 1024 * 1024; // 10 MB

export async function POST(request: NextRequest) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const formData = await request.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return Response.json({ error: "No file provided" }, { status: 400 });
  }

  // Validate MIME type against allowlist
  const safeExt = ALLOWED_MIME_TO_EXT[file.type];
  if (!safeExt) {
    return Response.json(
      { error: "Unsupported file type. Allowed: JPEG, PNG, WebP, GIF, PDF" },
      { status: 415 }
    );
  }

  if (file.size > MAX_SIZE) {
    return Response.json({ error: "File too large (max 10 MB)" }, { status: 413 });
  }

  const isImage = file.type.startsWith("image/");
  if (isImage && CLOUDINARY_URL) {
    try {
      const uploaded = await uploadToCloudinary(file);
      return Response.json({ url: uploaded, name: file.name, size: file.size });
    } catch (error) {
      return Response.json({ error: `Cloudinary upload failed: ${String(error)}` }, { status: 502 });
    }
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });

  // Use the MIME-derived extension — never trust the client-supplied filename extension
  const base = path.basename(file.name, path.extname(file.name))
    .replace(/[^a-z0-9_-]/gi, "_")
    .slice(0, 40) || "upload";
  const uniqueName = `${base}_${Date.now()}${safeExt}`;
  const filePath   = path.join(uploadDir, uniqueName);

  const bytes = await file.arrayBuffer();
  await writeFile(filePath, Buffer.from(bytes));

  return Response.json({
    url:  `/uploads/${uniqueName}`,
    name: file.name,
    size: file.size,
  });
}

function parseCloudinaryUrl(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "cloudinary:") return null;
    return {
      apiKey: parsed.username,
      apiSecret: parsed.password,
      cloudName: parsed.hostname,
    };
  } catch {
    return null;
  }
}

async function uploadToCloudinary(file: File) {
  const config = parseCloudinaryUrl(CLOUDINARY_URL || "");
  if (!config?.apiKey || !config?.apiSecret || !config?.cloudName) {
    throw new Error("Invalid Cloudinary configuration");
  }

  const bytes = await file.arrayBuffer();
  const base = path.basename(file.name, path.extname(file.name))
    .replace(/[^a-z0-9_-]/gi, "_")
    .slice(0, 40) || "upload";
  const publicId = `${base}_${Date.now()}`;
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = CLOUDINARY_UPLOAD_FOLDER;
  const paramsToSign = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}`;
  const signature = createHash("sha1").update(paramsToSign + config.apiSecret).digest("hex");

  const formData = new FormData();
  formData.append("file", new Blob([bytes], { type: file.type }), file.name);
  formData.append("api_key", config.apiKey);
  formData.append("timestamp", timestamp.toString());
  formData.append("signature", signature);
  formData.append("folder", folder);
  formData.append("public_id", publicId);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Cloudinary returned ${response.status}`);
  }

  const result = await response.json();
  return result.secure_url || result.url;
}
