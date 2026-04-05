import { requireAuth } from "@/lib/api-auth";
import { NextRequest } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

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
