import { inflateRawSync } from "node:zlib";
import { slugify } from "../utils.ts";
import type { ItineraryDay } from "../../types/database.ts";

export interface ExtractedTourDocx {
  title: string;
  slugSuggestion: string;
  city: string;
  shortDescription: string;
  fullDescription: string;
  days: number | null;
  nights: number | null;
  basePrice: number | null;
  currency: "USD" | "EUR" | "UZS" | null;
  hotelName: string;
  hotelCategory: string;
  mealPlan: string;
  includedItems: string[];
  excludedItems: string[];
  itinerary: ItineraryDay[];
  additionalConditions: string;
  extractedParagraphCount: number;
}

const XML_ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&apos;": "'",
  "&nbsp;": " ",
};

function decodeXml(input: string): string {
  return input
    .replace(/&(amp|lt|gt|quot|apos|nbsp);/g, (m) => XML_ENTITIES[m] ?? m)
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

/**
 * Extracts word/document.xml text paragraphs from a .docx ZIP archive using built-in node:zlib.
 * ponytail: parses only word/document.xml paragraphs/tables; headers/footers/images inside .docx are ignored.
 */
export function extractDocxParagraphs(buffer: Buffer): string[] {
  if (buffer.length < 22) {
    throw new Error("Файл пустой или повреждён.");
  }
  // Detect legacy Word 97-2003 OLE binary header (D0 CF 11 E0)
  if (buffer[0] === 0xd0 && buffer[1] === 0xcf && buffer[2] === 0x11 && buffer[3] === 0xe0) {
    throw new Error("Формат .doc (старый Word) не поддерживается. Пересохраните файл как .docx.");
  }

  let eocd = -1;
  const minOffset = Math.max(0, buffer.length - 65557);
  for (let i = buffer.length - 22; i >= minOffset; i -= 1) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd === -1) {
    throw new Error("Файл не является корректным документом Word (.docx).");
  }

  const totalEntries = buffer.readUInt16LE(eocd + 10);
  const cdOffset = buffer.readUInt32LE(eocd + 16);
  let cursor = cdOffset;
  let documentXml: string | null = null;

  for (let idx = 0; idx < totalEntries && cursor + 46 <= buffer.length; idx += 1) {
    if (buffer.readUInt32LE(cursor) !== 0x02014b50) break;
    const compressionMethod = buffer.readUInt16LE(cursor + 10);
    const compressedSize = buffer.readUInt32LE(cursor + 20);
    const nameLen = buffer.readUInt16LE(cursor + 28);
    const extraLen = buffer.readUInt16LE(cursor + 30);
    const commentLen = buffer.readUInt16LE(cursor + 32);
    const localHeaderOffset = buffer.readUInt32LE(cursor + 42);
    const fileName = buffer.toString("utf8", cursor + 46, cursor + 46 + nameLen);
    cursor += 46 + nameLen + extraLen + commentLen;

    if (fileName !== "word/document.xml") continue;
    if (localHeaderOffset + 30 > buffer.length || buffer.readUInt32LE(localHeaderOffset) !== 0x04034b50) {
      break;
    }
    const localNameLen = buffer.readUInt16LE(localHeaderOffset + 26);
    const localExtraLen = buffer.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const slice = buffer.subarray(dataStart, dataStart + compressedSize);

    if (compressionMethod === 0) {
      documentXml = slice.toString("utf8");
    } else if (compressionMethod === 8) {
      documentXml = inflateRawSync(slice).toString("utf8");
    } else {
      throw new Error(`Неподдерживаемый метод сжатия ZIP (${compressionMethod}).`);
    }
    break;
  }

  if (!documentXml) {
    throw new Error("Внутри .docx не найден текст документа (word/document.xml).");
  }

  const lines: string[] = [];
  const pMatches = documentXml.match(/<w:p\b[\s\S]*?<\/w:p>/g) ?? [];
  for (const pXml of pMatches) {
    const withBreaks = pXml
      .replace(/<w:tab\b[^>]*\/>/g, " ")
      .replace(/<w:br\b[^>]*\/>/g, "\n");
    const stripped = withBreaks.replace(/<[^>]+>/g, "");
    for (const rawLine of decodeXml(stripped).split(/\r?\n/)) {
      const clean = rawLine.replace(/\s+/g, " ").trim();
      if (clean) lines.push(clean);
    }
  }
  return lines;
}

function cleanBullet(line: string): string {
  return line.replace(/^[\-\u2022\u2713\u2714\u25CF\u25AA*•✓✔]+\s*/, "").replace(/^\d+[.)]\s*/, "").trim();
}

export function parseTourFromDocxLines(lines: string[]): ExtractedTourDocx {
  let title = "";
  let city = "";
  let days: number | null = null;
  let nights: number | null = null;
  let basePrice: number | null = null;
  let currency: "USD" | "EUR" | "UZS" | null = null;
  let hotelName = "";
  let hotelCategory = "";
  let mealPlan = "";

  const introLines: string[] = [];
  const includedItems: string[] = [];
  const excludedItems: string[] = [];
  const conditionLines: string[] = [];
  const itinerary: ItineraryDay[] = [];

  type Section = "intro" | "day" | "included" | "excluded" | "conditions";
  let section: Section = "intro";
  let currentDay: ItineraryDay | null = null;

  const flushDay = () => {
    if (currentDay) {
      currentDay.description = currentDay.description.trim();
      itinerary.push(currentDay);
      currentDay = null;
    }
  };

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];

    // Check labeled metadata fields regardless of section (unless already deep in day text)
    const dayPrefixMatch =
      line.match(/^(?:день|day|kun)\s*(\d+)(?:[:.\-\s–—]+(.*))?$/i) ??
      line.match(/^(\d+)\s*[-]?\s*(?:день|kun|day)(?=$|[\s:.\-–—])[:.\-\s–—]*(.*)$/i);

    if (dayPrefixMatch) {
      flushDay();
      section = "day";
      const dayNumber = Number(dayPrefixMatch[1]);
      const dayTitle = dayPrefixMatch[2]?.trim() || `День ${dayNumber}`;
      currentDay = { day: dayNumber, title: dayTitle, description: "" };
      continue;
    }

    if (/^(?:что\s+включено|в\s+стоимость\s+включено|включено|included|narxga\s+kiritilgan|kiritilgan)(?=$|[\s:–—])/i.test(line)) {
      flushDay();
      section = "included";
      const inline = line.split(/[:–—]/).slice(1).join(":").trim();
      if (inline) includedItems.push(cleanBullet(inline));
      continue;
    }

    if (/^(?:не\s+включено|в\s+стоимость\s+не\s+включено|дополнительно\s+оплачивается|excluded|not\s+included|kiritilmagan|qo['’]?shimcha\s+to['’]?lanadi)(?=$|[\s:–—])/i.test(line)) {
      flushDay();
      section = "excluded";
      const inline = line.split(/[:–—]/).slice(1).join(":").trim();
      if (inline) excludedItems.push(cleanBullet(inline));
      continue;
    }

    if (/^(?:дополнительные\s+условия|условия|важно|примечания|conditions|shartlar|eslatma)(?=$|[\s:–—])/i.test(line)) {
      flushDay();
      section = "conditions";
      const inline = line.split(/[:–—]/).slice(1).join(":").trim();
      if (inline) conditionLines.push(cleanBullet(inline));
      continue;
    }

    // Metadata extraction on short / labeled lines
    const titleLabel = line.match(/^(?:название(?:\s+тура)?|тур|tur\s+nomi|title)\s*[:–—]\s*(.+)$/i);
    if (titleLabel && !title) {
      title = titleLabel[1].trim();
      continue;
    }

    const cityLabel = line.match(/^(?:город(?:а)?|маршрут|направление|shahar(?:lar)?|yo['’]?nalish|cities?)\s*[:–—]\s*(.+)$/i);
    if (cityLabel && !city) {
      city = cityLabel[1].trim();
      continue;
    }

    const hotelLabel = line.match(/^(?:отель|отели|проживание|hotel|mehmonxona)\s*[:–—]\s*(.+)$/i);
    if (hotelLabel && !hotelName) {
      const val = hotelLabel[1].trim();
      hotelName = val;
      const starMatch = val.match(/(?:^|\s)([345]\s*\*|boutique)(?=$|\s|[,;])/i);
      if (starMatch) hotelCategory = starMatch[1].replace(/\s+/g, "");
      const mealMatch = val.match(/\b(RO|BB|HB|FB|AI|UAI)\b/i);
      if (mealMatch) mealPlan = mealMatch[1].toUpperCase();
      continue;
    }

    const mealLabel = line.match(/^(?:питание|тип\s+питания|ovqatlanish|meal(?:\s+plan)?)\s*[:–—]\s*(.+)$/i);
    if (mealLabel && !mealPlan) {
      const m = mealLabel[1].match(/\b(RO|BB|HB|FB|AI|UAI)\b/i);
      mealPlan = m ? m[1].toUpperCase() : mealLabel[1].trim().slice(0, 16);
      continue;
    }

    // Days & nights extraction
    if (days == null) {
      const dnMatch = line.match(
        /(\d+)\s*(?:день|дня|дней|days?|kun)(?=$|[\s/,.;])(?:\s*[/,]\s*(\d+)\s*(?:ночь|ночи|ночей|nights?|tun|kecha)(?=$|[\s/,.;]))?/i
      );
      if (dnMatch) {
        days = Number(dnMatch[1]);
        if (dnMatch[2]) nights = Number(dnMatch[2]);
      }
    }

    // Price & currency extraction
    if (basePrice == null) {
      const priceLabel = line.match(/(?:цена|стоимость|narx(?:i)?|price)\s*[:–—]?\s*(?:от\s*)?(?:\$\s*)?([\d\s.,]{2,})\s*(USD|EUR|UZS|\$|€|сум|so['’]?m)?/i);
      const currencyToken = priceLabel ?? line.match(/(?:\$\s*([\d\s.,]{2,}))|(?:([\d\s.,]{2,})\s*(USD|EUR|UZS))/i);
      if (priceLabel) {
        const num = Number(priceLabel[1].replace(/[\s,]/g, ""));
        if (Number.isFinite(num) && num > 0) basePrice = Math.round(num);
        const curRaw = (priceLabel[2] ?? "").toUpperCase();
        if (curRaw === "$" || curRaw === "USD") currency = "USD";
        else if (curRaw === "€" || curRaw === "EUR") currency = "EUR";
        else if (curRaw === "UZS" || curRaw.includes("СУМ") || curRaw.includes("SO")) currency = "UZS";
      } else if (currencyToken) {
        const rawNum = (currencyToken[1] ?? currencyToken[2] ?? "").replace(/[\s,]/g, "");
        const num = Number(rawNum);
        if (Number.isFinite(num) && num >= 10) basePrice = Math.round(num);
        if (currencyToken[1]) currency = "USD";
        else if (currencyToken[3]) currency = currencyToken[3].toUpperCase() as "USD" | "EUR" | "UZS";
      }
    }

    if (!title && i === 0 && line.length <= 140) {
      title = cleanBullet(line);
      continue;
    }

    if (section === "day" && currentDay) {
      currentDay.description = currentDay.description
        ? `${currentDay.description}\n${line}`
        : line;
    } else if (section === "included") {
      const item = cleanBullet(line);
      if (item) includedItems.push(item);
    } else if (section === "excluded") {
      const item = cleanBullet(line);
      if (item) excludedItems.push(item);
    } else if (section === "conditions") {
      conditionLines.push(cleanBullet(line));
    } else {
      introLines.push(line);
    }
  }

  flushDay();

  if (days == null && itinerary.length > 0) {
    days = itinerary.length;
  }
  if (days != null && nights == null) {
    nights = Math.max(0, days - 1);
  }

  const fullDescription = introLines.join("\n\n").trim();
  const shortDescription = introLines.slice(0, 2).join(" ").slice(0, 260).trim();

  return {
    title,
    slugSuggestion: slugify(title),
    city,
    shortDescription,
    fullDescription,
    days,
    nights,
    basePrice,
    currency,
    hotelName,
    hotelCategory,
    mealPlan,
    includedItems,
    excludedItems,
    itinerary,
    additionalConditions: conditionLines.join("\n"),
    extractedParagraphCount: lines.length,
  };
}
