import type { SupabaseClient } from "@supabase/supabase-js";

import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export const SCREENSHOT_BUCKET = "trade-screenshots";
export const SCREENSHOT_MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export const SCREENSHOT_ACCEPTED_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export const SCREENSHOT_ACCEPT_ATTR = SCREENSHOT_ACCEPTED_TYPES.join(",");

const EXT_BY_MIME: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

export type ScreenshotValidation =
  | { ok: true }
  | { ok: false; reason: string };

export function validateScreenshot(file: File): ScreenshotValidation {
  if (!SCREENSHOT_ACCEPTED_TYPES.includes(file.type as (typeof SCREENSHOT_ACCEPTED_TYPES)[number])) {
    return {
      ok: false,
      reason: "Only PNG, JPG, or WEBP files are allowed.",
    };
  }
  if (file.size > SCREENSHOT_MAX_BYTES) {
    return {
      ok: false,
      reason: `File is ${(file.size / 1024 / 1024).toFixed(1)} MB. Max is 5 MB.`,
    };
  }
  return { ok: true };
}

function newScreenshotPath(userId: string, tradeId: string, file: File): string {
  const ext = EXT_BY_MIME[file.type] ?? "bin";
  const id = crypto.randomUUID();
  return `${userId}/${tradeId}/${id}.${ext}`;
}

async function getCurrentUserId(client: SupabaseClient): Promise<string> {
  const {
    data: { user },
    error,
  } = await client.auth.getUser();
  if (error) throw new Error(error.message);
  if (!user) throw new Error("Not signed in.");
  return user.id;
}

export async function uploadScreenshot(
  file: File,
  tradeId: string,
  client: SupabaseClient = getSupabaseBrowserClient(),
): Promise<string> {
  const validation = validateScreenshot(file);
  if (!validation.ok) throw new Error(validation.reason);

  const userId = await getCurrentUserId(client);
  const path = newScreenshotPath(userId, tradeId, file);

  const { error } = await client.storage.from(SCREENSHOT_BUCKET).upload(path, file, {
    upsert: false,
    contentType: file.type,
    cacheControl: "3600",
  });

  if (error) throw new Error(`Upload failed: ${error.message}`);
  return path;
}

export async function uploadScreenshots(
  files: File[],
  tradeId: string,
  client: SupabaseClient = getSupabaseBrowserClient(),
): Promise<string[]> {
  const paths: string[] = [];
  try {
    for (const file of files) {
      paths.push(await uploadScreenshot(file, tradeId, client));
    }
    return paths;
  } catch (cause) {
    // Roll back partial uploads so we don't orphan blobs after a failure mid-batch.
    if (paths.length > 0) {
      try {
        await client.storage.from(SCREENSHOT_BUCKET).remove(paths);
      } catch {
        // best-effort
      }
    }
    throw cause;
  }
}

export async function removeScreenshots(
  paths: string[],
  client: SupabaseClient = getSupabaseBrowserClient(),
): Promise<void> {
  if (paths.length === 0) return;
  const { error } = await client.storage.from(SCREENSHOT_BUCKET).remove(paths);
  if (error) throw new Error(`Remove failed: ${error.message}`);
}

export async function getSignedScreenshotUrl(
  path: string,
  expiresInSeconds = 3600,
  client: SupabaseClient = getSupabaseBrowserClient(),
): Promise<string> {
  const { data, error } = await client.storage
    .from(SCREENSHOT_BUCKET)
    .createSignedUrl(path, expiresInSeconds);

  if (error) throw new Error(`Signed URL failed: ${error.message}`);
  if (!data?.signedUrl) throw new Error("Signed URL was empty.");
  return data.signedUrl;
}

export async function getSignedScreenshotUrls(
  paths: string[],
  expiresInSeconds = 3600,
  client: SupabaseClient = getSupabaseBrowserClient(),
): Promise<string[]> {
  if (paths.length === 0) return [];
  const { data, error } = await client.storage
    .from(SCREENSHOT_BUCKET)
    .createSignedUrls(paths, expiresInSeconds);

  if (error) throw new Error(`Signed URLs failed: ${error.message}`);
  return (data ?? []).map((entry) => entry.signedUrl ?? "");
}
