import { generateText, Output } from "ai";
import { MODELS } from "../ai/models";
import { ExtractionResultSchema, TableMappingSchema, type ExtractionResult, type TableMapping } from "../types";
import type { Row } from "./parse";

const EXTRACT_SYSTEM = `You are Telligis, a geospatial intelligence analyst. You read source material and extract every discrete event that has (a) a location and (b) a time, or where either can be confidently inferred from context (document date, dateline, headers).

Rules:
- One event per distinct (what, where, when). Do not merge different places or dates into one event.
- Place: the most specific place mentioned, with disambiguating parents appended (city, region, country).
- Coordinates: provide lat/lng only when you are confident (well known cities, countries, landmarks). Otherwise null.
- Dates: ISO-8601. If only a month or year is known, use the first day (e.g. 2024-03-01) and lower confidence slightly. If the text gives a relative date ("last Tuesday"), resolve it against the document date if provided, else null.
- Times of day in the text are local to the place where the event happens (a diary written in Paris says Paris time). Convert to UTC using that place's time zone, or output the local time with its offset (e.g. 2025-06-22T11:00:00+01:00). Never assume the author's home time zone. If no time of day is given, use midnight local, not a guessed hour.
- Category: a short lowercase label consistent across the document (reuse labels you already used).
- Value/unit: the main quantity if the event has one (cases, deaths, USD, MW, tons, Mw magnitude, attendees).
- sourceQuote: a verbatim excerpt under 200 characters.
- Confidence reflects location AND time certainty.
- Do not invent events. If the text has none, return an empty list and explain in notes.
- Citation: copy the 1-based page number, section header and table name from the chunk header or the page itself. Never invent a page.
- ESA packets (EDR / ERIS / Phase I): keep historical dry cleaners, LUST, spills, Sanborn occupants and city-directory listings even when only a year is known or the date is missing. Set datePrecision to exact, month, year or unknown. Do not drop a finding because it is undated.
- finding: REC, HREC, CREC, de_minimis, not_a_rec or unreviewed. Default unreviewed.
- database: LUST, spills, dry_cleaner, sanborn, city_directory, ust, rcra, or the heading as written.
- distanceMi and direction: from the subject property when the packet states them.`;

export type ExtractContext = {
  fileName: string;
  docDate?: string;
  page?: number | null;
  section?: string | null;
  table?: string | null;
  database?: string | null;
};

export async function extractFromText(text: string, context: ExtractContext): Promise<ExtractionResult> {
  const { output } = await generateText({
    model: MODELS.extract,
    system: EXTRACT_SYSTEM,
    output: Output.object({ schema: ExtractionResultSchema }),
    prompt: `Source file: ${context.fileName}${context.docDate ? `\nDocument date: ${context.docDate}` : ""}${citeLine(context)}\n\n<source>\n${text}\n</source>`,
    temperature: 0.1,
    // Low reasoning keeps recall while keeping each chunk to seconds.
    reasoning: "low",
  });
  return stampCitations(output, context);
}

export async function extractFromImage(data: Uint8Array, mediaType: string, context: ExtractContext): Promise<ExtractionResult> {
  const pageBit = context.page != null ? ` This is page ${context.page} of the source document.` : "";
  const { output } = await generateText({
    model: MODELS.extract,
    system: EXTRACT_SYSTEM,
    output: Output.object({ schema: ExtractionResultSchema }),
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `Source image: ${context.fileName}.${pageBit}${citeLine(context)} This may be a photo, a scanned document, a chart, a map (including a Sanborn fire-insurance map), a screenshot or a table. Read all text and visual cues (signage, captions, map labels, axis labels, legends, occupant names) and extract located events. Keep historical occupants even when the year is the only date, or when no date is printed.`,
          },
          { type: "file", mediaType, data },
        ],
      },
    ],
    temperature: 0.1,
    reasoning: "low",
  });
  return stampCitations(output, context);
}

function citeLine(context: ExtractContext): string {
  const bits = [
    context.page != null ? `page ${context.page}` : "",
    context.section ? `section: ${context.section}` : "",
    context.table ? `table: ${context.table}` : "",
    context.database ? `database: ${context.database}` : "",
  ].filter(Boolean);
  return bits.length ? `\nCitation context: ${bits.join(" | ")}` : "";
}

export function stampCitations(result: ExtractionResult, context: ExtractContext): ExtractionResult {
  return {
    ...result,
    events: result.events.map((e) => ({
      ...e,
      page: e.page ?? context.page ?? null,
      section: e.section ?? context.section ?? null,
      table: e.table ?? context.table ?? null,
      database: e.database ?? context.database ?? null,
      finding: e.finding ?? "unreviewed",
      datePrecision: e.datePrecision ?? null,
    })),
  };
}

export async function inferTableMapping(fileName: string, headers: string[], sample: Row[]): Promise<TableMapping> {
  const sampleText = sample
    .slice(0, 8)
    .map((r, i) => `${i + 1}. ${headers.map((h) => `${h}=${JSON.stringify(r[h])}`).join(" | ")}`)
    .join("\n");
  const { output } = await generateText({
    model: MODELS.extract,
    output: Output.object({ schema: TableMappingSchema }),
    system:
      "You map spreadsheet columns onto a geospatial event schema. Use exact header strings from the provided list. Prefer explicit latitude/longitude columns over place names. For placeColumns list the most specific column first. If multiple date columns exist pick the one representing when the thing happened. Return null for anything not present.",
    prompt: `File: ${fileName}\nHeaders: ${JSON.stringify(headers)}\nSample rows:\n${sampleText}`,
    temperature: 0,
    reasoning: "none",
  });
  return output;
}
