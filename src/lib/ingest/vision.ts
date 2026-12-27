import sharp from "sharp";

// Rasterize a PDF page for the vision extractor. Prefer embedded images
// (typical of scanned Sanborn plates); otherwise render the full page so
// image-only sheets never fall through to empty text.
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
    /* render the page */
  }
  try {
    const { renderPageAsImage } = await import("unpdf");
    const rendered = await renderPageAsImage(bytes, pageNumber, {
      canvasImport: () => import("@napi-rs/canvas"),
      width: 1400,
    });
    const buf = rendered instanceof ArrayBuffer ? Buffer.from(rendered) : Buffer.from(rendered as Uint8Array);
    const png = await sharp(buf).png().toBuffer();
    return { data: new Uint8Array(png), mediaType: "image/png" };
  } catch {
    return null;
  }
}
