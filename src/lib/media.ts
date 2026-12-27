import { promises as fs } from "node:fs";
import path from "node:path";

// Where photo derivatives (thumb + full) live. Blob in production, the local
// filesystem otherwise. Sample datasets write into public/ so they ship with
// the repo and need no storage at runtime.
// A token (classic store) anywhere, or an OIDC store id when running on Vercel, means Blob is
// connected. Locally an OIDC store cannot authenticate, so development stays on the filesystem.
const useBlob = !!process.env.BLOB_READ_WRITE_TOKEN || (!!process.env.BLOB_STORE_ID && !!process.env.VERCEL);
const MEDIA_DIR = path.join(process.cwd(), ".data", "media");

export async function saveMedia(datasetId: string, name: string, bytes: Uint8Array, contentType = "image/jpeg"): Promise<string> {
  // Gallery stories built by the sample script (no Blob) ship their photos in the repo.
  if (datasetId.startsWith("sample-") && !useBlob) {
    const dir = path.join(process.cwd(), "public", "samples", datasetId.slice(7), "media");
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, name), bytes);
    return `/samples/${datasetId.slice(7)}/media/${name}`;
  }
  if (useBlob) {
    const { put } = await import("@vercel/blob");
    const r = await put(`aigis/media/${datasetId}/${name}`, Buffer.from(bytes), { access: "public", contentType, addRandomSuffix: false, allowOverwrite: true });
    return r.url;
  }
  const dir = path.join(MEDIA_DIR, datasetId);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), bytes);
  return `/api/media/${datasetId}/${name}`;
}

export async function readLocalMedia(datasetId: string, name: string): Promise<Buffer | null> {
  if (!/^[a-zA-Z0-9_-]+$/.test(datasetId) || !/^[a-zA-Z0-9_.-]+$/.test(name)) return null;
  try {
    return await fs.readFile(path.join(MEDIA_DIR, datasetId, name));
  } catch {
    return null;
  }
}

const ORIG_DIR = path.join(process.cwd(), ".data", "originals");
const ORIG_PREFIX = "aigis/originals";

function safeKey(key: string): string | null {
  return /^[a-zA-Z0-9_./-]+$/.test(key) && !key.includes("..") ? key : null;
}

// Original consultant uploads. Private Blob when the store allows it, the
// local filesystem otherwise. The storage key is never a public URL: readers
// go through the authenticated document file route.
export async function saveOriginal(key: string, bytes: Uint8Array, contentType: string): Promise<string> {
  const safe = safeKey(key);
  if (!safe) throw new Error("Invalid storage key");
  if (useBlob) {
    const { put } = await import("@vercel/blob");
    const pathname = `${ORIG_PREFIX}/${safe}`;
    try {
      await put(pathname, Buffer.from(bytes), { access: "private", contentType, addRandomSuffix: false, allowOverwrite: true });
    } catch {
      // A public store rejects access: "private". Keep the object off any URL
      // handed to the browser; the file route still checks document visibility.
      await put(pathname, Buffer.from(bytes), { access: "public", contentType, addRandomSuffix: false, allowOverwrite: true });
    }
    return pathname;
  }
  const dest = path.join(ORIG_DIR, safe);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, bytes);
  return safe;
}

export async function readOriginal(storageKey: string): Promise<{ bytes: Buffer; contentType: string } | null> {
  const stripped = storageKey.startsWith(`${ORIG_PREFIX}/`) ? storageKey.slice(ORIG_PREFIX.length + 1) : storageKey;
  if (!safeKey(stripped) && !safeKey(storageKey)) return null;
  const pathname = storageKey.startsWith(ORIG_PREFIX) ? storageKey : `${ORIG_PREFIX}/${storageKey}`;
  if (useBlob) {
    try {
      const { get } = await import("@vercel/blob");
      const priv = await get(pathname, { access: "private" }).catch(() => null);
      if (priv?.statusCode === 200 && priv.stream) {
        const buf = Buffer.from(await new Response(priv.stream).arrayBuffer());
        return { bytes: buf, contentType: priv.blob.contentType || "application/octet-stream" };
      }
    } catch {
      /* try public / local */
    }
    try {
      const { head } = await import("@vercel/blob");
      const info = await head(pathname);
      const res = await fetch(info.url, { cache: "no-store" });
      if (!res.ok) return null;
      return { bytes: Buffer.from(await res.arrayBuffer()), contentType: info.contentType || "application/octet-stream" };
    } catch {
      return null;
    }
  }
  const localKey = storageKey.startsWith(ORIG_PREFIX + "/") ? storageKey.slice(ORIG_PREFIX.length + 1) : storageKey;
  if (!safeKey(localKey)) return null;
  try {
    const bytes = await fs.readFile(path.join(ORIG_DIR, localKey));
    return { bytes, contentType: "application/octet-stream" };
  } catch {
    return null;
  }
}

export async function deleteOriginal(storageKey: string): Promise<void> {
  const pathname = storageKey.startsWith(ORIG_PREFIX) ? storageKey : `${ORIG_PREFIX}/${storageKey}`;
  if (useBlob) {
    try {
      const { del, head } = await import("@vercel/blob");
      await del((await head(pathname)).url);
    } catch {
      /* gone */
    }
  }
  const localKey = storageKey.startsWith(ORIG_PREFIX + "/") ? storageKey.slice(ORIG_PREFIX.length + 1) : storageKey;
  if (safeKey(localKey)) await fs.rm(path.join(ORIG_DIR, localKey), { force: true });
}

// Removes stored derivatives by the URLs recorded on events. Best effort.
export async function deleteMedia(datasetId: string, urls: string[]): Promise<void> {
  if (!urls.length) return;
  if (useBlob && urls.some((u) => /^https?:/.test(u))) {
    try {
      const { del } = await import("@vercel/blob");
      await del(urls.filter((u) => /^https?:/.test(u)));
    } catch {
      /* already gone */
    }
  }
  const dir = datasetId.startsWith("sample-") ? path.join(process.cwd(), "public", "samples", datasetId.slice(7), "media") : path.join(MEDIA_DIR, datasetId);
  await Promise.all(
    urls
      .filter((u) => !/^https?:/.test(u))
      .map((u) => u.split("/").pop() ?? "")
      .filter((n) => /^[a-zA-Z0-9_.-]+$/.test(n))
      .map((n) => fs.rm(path.join(dir, n), { force: true })),
  );
}
