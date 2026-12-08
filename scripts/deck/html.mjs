// Draws recorded pptxgenjs calls as absolutely positioned HTML, one page per
// slide, and prints them to PDF with Playwright's Chromium.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const box = (o) => `left:${o.x}in;top:${o.y}in;width:${o.w}in;height:${o.h}in;`;
const img = (p) => `data:image/${p.endsWith(".png") ? "png" : "jpeg"};base64,${fs.readFileSync(p).toString("base64")}`;

function runCss(o, base) {
  const f = { ...base, ...o };
  let css = "";
  if (f.fontFace) css += `font-family:${f.fontFace === "Georgia" ? "Georgia,serif" : "Arial,Helvetica,sans-serif"};`;
  if (f.fontSize) css += `font-size:${f.fontSize}pt;`;
  if (f.color) css += `color:#${f.color};`;
  if ("bold" in f) css += `font-weight:${f.bold ? 700 : 400};`;
  if ("italic" in f) css += `font-style:${f.italic ? "italic" : "normal"};`;
  if (f.charSpacing) css += `letter-spacing:${f.charSpacing}pt;`;
  return css;
}

function text(arg, o) {
  const runs = typeof arg === "string" ? [{ text: arg, options: {} }] : arg;
  const paras = [[]];
  for (const r of runs) {
    paras[paras.length - 1].push(r);
    if (r.options?.breakLine) paras.push([]);
  }
  const body = paras
    .filter((p) => p.length)
    .map((p) => {
      const po = p[0].options ?? {};
      const bullet = po.bullet;
      const after = po.paraSpaceAfter ?? o.paraSpaceAfter ?? 0;
      const inner = p.map((r) => `<span style="${runCss(r.options ?? {}, {})}">${esc(r.text)}</span>`).join("");
      const style = `margin:0 0 ${after}pt 0;${bullet ? "padding-left:18pt;text-indent:-12pt;" : ""}`;
      return `<p style="${style}">${bullet ? "&#8226;&nbsp;&nbsp;" : ""}${inner}</p>`;
    })
    .join("");
  const v = o.valign === "middle" ? "center" : o.valign === "bottom" ? "flex-end" : "flex-start";
  return `<div style="position:absolute;${box(o)}display:flex;flex-direction:column;justify-content:${v};text-align:${o.align ?? "left"};line-height:1.2;${runCss({}, o)}">${body}</div>`;
}

function shape(kind, o) {
  const r = kind === "ellipse" ? "50%" : kind === "roundRect" ? `${o.rectRadius ?? 0.1}in` : "0";
  const border = o.line ? `border:${o.line.width ?? 0.75}pt solid #${o.line.color};` : "";
  const sh = o.shadow ? "box-shadow:0 3pt 10pt rgba(15,23,42,0.10);" : "";
  return `<div style="position:absolute;${box(o)}box-sizing:border-box;border-radius:${r};background:#${o.fill?.color ?? "FFFFFF"};${border}${sh}"></div>`;
}

function table(rows, o) {
  const cols = o.colW;
  const html = rows
    .map(
      (row) =>
        `<tr style="height:${o.rowH}in">${row
          .map((c, j) => {
            const co = c.options ?? {};
            return `<td style="box-sizing:border-box;width:${cols[j]}in;padding:0.04in 0.12in;border:${o.border?.pt ?? 0.75}pt solid #${o.border?.color ?? "DDDDDD"};background:#${co.fill?.color ?? "FFFFFF"};vertical-align:middle;${runCss(co, { fontFace: o.fontFace })}">${esc(c.text)}</td>`;
          })
          .join("")}</tr>`,
    )
    .join("");
  return `<table style="position:absolute;left:${o.x}in;top:${o.y}in;width:${o.w}in;border-collapse:collapse;table-layout:fixed;line-height:1.2">${html}</table>`;
}

export async function renderPdf(record, out, { REPO, here, W, H, MX, DIM }) {
  const pages = record.map((s, i) => {
    let h = "";
    if (s.master === "CONTENT") {
      h += `<img src="${img(path.join(here, "logo.png"))}" style="position:absolute;left:${MX}in;top:${H - 0.48}in;width:0.22in;height:0.22in">`;
      h += text("Telligis  ·  telligis.com", { x: MX + 0.3, y: H - 0.5, w: 4, h: 0.26, fontFace: "Arial", fontSize: 9, color: DIM, valign: "middle" });
      h += text(String(i + 1), { x: W - MX - 0.5, y: H - 0.5, w: 0.5, h: 0.26, fontFace: "Arial", fontSize: 9, color: DIM, align: "right", valign: "middle" });
    }
    for (const [m, a] of s.ops) {
      if (m === "addText") h += text(a[0], a[1]);
      else if (m === "addShape") h += shape(a[0], a[1]);
      else if (m === "addImage") h += `<img alt="${esc(a[0].altText ?? "")}" src="${img(a[0].path)}" style="position:absolute;${box(a[0])}object-fit:cover">`;
      else if (m === "addTable") h += table(a[0], a[1]);
    }
    return `<section style="position:relative;width:${W}in;height:${H}in;overflow:hidden;background:#fff;page-break-after:always">${h}</section>`;
  });
  const doc = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Telligis investor deck</title><style>@page{size:${W}in ${H}in;margin:0}body{margin:0;font-family:Arial,Helvetica,sans-serif;color:#0F172A}</style></head><body>${pages.join("")}</body></html>`;
  fs.writeFileSync(out.replace(/\.pdf$/, ".html"), doc);
  const { chromium } = createRequire(path.join(REPO, "package.json"))("playwright");
  const browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage();
  await page.setContent(doc, { waitUntil: "load" });
  await page.pdf({ path: out, width: `${W}in`, height: `${H}in`, printBackground: true, preferCSSPageSize: true });
  await browser.close();
  console.log("wrote", out);
}
