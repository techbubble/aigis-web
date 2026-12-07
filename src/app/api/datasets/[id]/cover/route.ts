import sharp from "sharp";
import { loadDataset, saveDataset } from "@/lib/store";
import { canEdit, getSession } from "@/lib/tenancy";
import { saveMedia } from "@/lib/media";

export const dynamic = "force-dynamic";

// POST /api/datasets/:id/cover (multipart: file) -> the cover image of the
// story's Market Reports card, cropped to 16:9. Superusers only.
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const s = await getSession();
  if (!s?.superAdmin) return Response.json({ error: "Not allowed" }, { status: 403 });
  const ds = await loadDataset(id);
  if (!ds || !canEdit(ds, s)) return Response.json({ error: "Not found" }, { status: 404 });
  const file = (await req.formData()).get("file");
  if (!(file instanceof File) || file.size > 20_000_000) return Response.json({ error: "Choose an image under 20 MB." }, { status: 400 });
  let jpg: Buffer;
  try {
    jpg = await sharp(Buffer.from(await file.arrayBuffer())).rotate().resize(1600, 900, { fit: "cover", position: "attention" }).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  } catch {
    return Response.json({ error: "That file is not an image." }, { status: 400 });
  }
  ds.cover = await saveMedia(id, `cover-${Date.now()}.jpg`, jpg);
  ds.savedAt = new Date().toISOString();
  await saveDataset(ds);
  return Response.json({ cover: ds.cover });
}
