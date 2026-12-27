import sharp from "sharp";

// Rasterize a PDF page for the vision extractor. Prefer embedded images
// (typical of scanned Sanborn plates); fall back to a full-page render when
// a canvas is available.
export async function pdfPageImage(bytes: Uint8Array, pageNumber: number): Promise<{ data: Uint8Array; mediaType: string } | null> {
  try {
    const { extractImages, getDocumentProxy } = await import("unpdf");
    const pdf = await getDocumentProxy(bytes);
    const images = await extractImages(pdf, pageNumber);
    const best = images.sort((a, b) => b.width * b.height - a.width * a.height)[0];
    if (best && best.width >= 32 && best.height >= 32) {
      const png = await sharp(best.data, { raw: { width: best.width, height: best.height, channels: best.channels } })
        .png()
        .toBuffer();
      return { data: new Uint8Array(png), mediaType: "image/png" };
    }
  } catch {
    /* try render */
  }
  return null;
}
