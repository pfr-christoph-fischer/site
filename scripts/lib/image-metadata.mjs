import fs from "node:fs";
import zlib from "node:zlib";

function cleanDescription(value) {
  return String(value ?? "")
    .replace(/^\uFEFF/, "")
    .replace(/\0+$/g, "")
    .replace(/\0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function decodeXmlEntities(value) {
  return String(value ?? "")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number.parseInt(dec, 10)))
    .replace(/&quot;/g, "\"")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function decodeBytes(slice) {
  if (slice.length >= 2 && slice[0] === 0xff && slice[1] === 0xfe) {
    return slice.subarray(2).toString("utf16le");
  }
  if (slice.length >= 2 && slice[0] === 0xfe && slice[1] === 0xff) {
    const swapped = Buffer.from(slice.subarray(2));
    swapped.swap16();
    return swapped.toString("utf16le");
  }
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(slice);
  } catch {
    return new TextDecoder("windows-1252").decode(slice);
  }
}

function decodeTextBuffer(buffer, start, length) {
  if (!buffer || start < 0 || length <= 0 || start >= buffer.length) return "";
  const slice = buffer.subarray(start, Math.min(buffer.length, start + length));
  return decodeBytes(slice);
}

function extractXmpDescription(xml) {
  const text = String(xml || "");
  const patterns = [
    /<dc:description\b[^>]*>[\s\S]*?<rdf:li\b[^>]*>([\s\S]*?)<\/rdf:li>/i,
    /<dc:description\b[^>]*>([\s\S]*?)<\/dc:description>/i,
    /\bdc:description\s*=\s*"([^"]*)"/i,
    /\bdc:description\s*=\s*'([^']*)'/i
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (!match) continue;
    const withoutTags = match[1].replace(/<[^>]+>/g, " ");
    const decoded = cleanDescription(decodeXmlEntities(withoutTags));
    if (decoded) return decoded;
  }
  return "";
}

function extractIptcCaption(buffer) {
  if (!buffer) return "";
  // Photoshop image resource blocks contain IPTC datasets; Caption/Abstract is record 2, dataset 120.
  const signature = Buffer.from("Photoshop 3.0\0", "latin1");
  let offset = buffer.indexOf(signature);
  if (offset === -1) return "";
  offset += signature.length;

  while (offset + 12 <= buffer.length) {
    if (buffer.subarray(offset, offset + 4).toString("latin1") !== "8BIM") break;
    const resourceId = buffer.readUInt16BE(offset + 4);
    let nameEnd = offset + 6;
    const nameLength = buffer[nameEnd];
    nameEnd += 1 + nameLength;
    if ((1 + nameLength) % 2 !== 0) nameEnd += 1;
    if (nameEnd + 4 > buffer.length) break;
    const resourceSize = buffer.readUInt32BE(nameEnd);
    const dataStart = nameEnd + 4;
    const dataEnd = Math.min(buffer.length, dataStart + resourceSize);
    if (resourceId === 0x0404) {
      const iptc = buffer.subarray(dataStart, dataEnd);
      let cursor = 0;
      while (cursor + 5 <= iptc.length) {
        if (iptc[cursor] !== 0x1c) break;
        const record = iptc[cursor + 1];
        const dataset = iptc[cursor + 2];
        const length = iptc.readUInt16BE(cursor + 3);
        const valueStart = cursor + 5;
        const valueEnd = Math.min(iptc.length, valueStart + length);
        if (record === 2 && dataset === 120) {
          const caption = cleanDescription(decodeBytes(iptc.subarray(valueStart, valueEnd)));
          if (caption) return caption;
        }
        cursor = valueEnd;
      }
    }
    const padded = resourceSize % 2 === 0 ? resourceSize : resourceSize + 1;
    offset = dataStart + padded;
  }
  return "";
}

function parseTiffDescription(buffer, tiffStart) {
  if (!buffer || tiffStart < 0 || tiffStart + 8 > buffer.length) return "";
  const byteOrder = buffer.subarray(tiffStart, tiffStart + 2).toString("latin1");
  const littleEndian = byteOrder === "II";
  if (!littleEndian && byteOrder !== "MM") return "";

  const readUInt16 = (offset) => littleEndian ? buffer.readUInt16LE(offset) : buffer.readUInt16BE(offset);
  const readUInt32 = (offset) => littleEndian ? buffer.readUInt32LE(offset) : buffer.readUInt32BE(offset);

  if (readUInt16(tiffStart + 2) !== 42) return "";
  const ifdOffset = readUInt32(tiffStart + 4);
  if (ifdOffset <= 0 || tiffStart + ifdOffset + 2 > buffer.length) return "";

  const readIfd = (relativeOffset) => {
    const ifdStart = tiffStart + relativeOffset;
    if (ifdStart < 0 || ifdStart + 2 > buffer.length) return null;
    const count = readUInt16(ifdStart);
    if (count > 512) return null;
    let description = "";
    let exifIfdOffset = 0;
    for (let index = 0; index < count; index += 1) {
      const entry = ifdStart + 2 + index * 12;
      if (entry + 12 > buffer.length) break;
      const tag = readUInt16(entry);
      const type = readUInt16(entry + 2);
      const valueCount = readUInt32(entry + 4);
      if (tag === 0x8769 && type === 4) {
        exifIfdOffset = readUInt32(entry + 8);
        continue;
      }
      if (tag !== 0x010e || !valueCount) continue;

      let byteLength = valueCount;
      if (type === 2 || type === 1 || type === 7) {
        byteLength = valueCount;
      } else if (type === 3) {
        byteLength = valueCount * 2;
      } else if (type === 4) {
        byteLength = valueCount * 4;
      } else {
        continue;
      }

      const valueStart = byteLength <= 4 ? entry + 8 : tiffStart + readUInt32(entry + 8);
      if (valueStart < 0 || valueStart >= buffer.length) continue;
      description = cleanDescription(decodeTextBuffer(buffer, valueStart, byteLength));
      if (description) break;
    }
    return { description, exifIfdOffset };
  };

  const primary = readIfd(ifdOffset);
  if (primary?.description) return primary.description;
  if (primary?.exifIfdOffset) {
    const secondary = readIfd(primary.exifIfdOffset);
    if (secondary?.description) return secondary.description;
  }
  return "";
}

function extractJpegDescription(buffer) {
  let fallback = "";
  let offset = 2;
  while (offset + 4 <= buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = buffer[offset + 1];
    if (marker === 0xda || marker === 0xd9) break;
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0xff) {
      offset += marker === 0xff ? 1 : 2;
      continue;
    }
    const length = buffer.readUInt16BE(offset + 2);
    if (length < 2) break;
    const dataStart = offset + 4;
    const dataEnd = Math.min(buffer.length, offset + 2 + length);
    const data = buffer.subarray(dataStart, dataEnd);

    if (marker === 0xe1) {
      if (data.subarray(0, 6).toString("latin1") === "Exif\0\0") {
        const description = parseTiffDescription(buffer, dataStart + 6);
        if (description) return description;
      } else if (data.subarray(0, 29).toString("latin1") === "http://ns.adobe.com/xap/1.0/\0") {
        const description = extractXmpDescription(data.subarray(29).toString("utf8"));
        if (description) return description;
      }
    } else if (marker === 0xed) {
      const caption = extractIptcCaption(data);
      if (caption) fallback = fallback || caption;
    }

    offset = offset + 2 + length;
  }
  return fallback;
}

function extractPngDescription(buffer) {
  let offset = 8;
  while (offset + 12 <= buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.subarray(offset + 4, offset + 8).toString("latin1");
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    if (dataEnd + 4 > buffer.length) break;
    const data = buffer.subarray(dataStart, dataEnd);

    if (type === "tEXt") {
      const separator = data.indexOf(0);
      if (separator !== -1) {
        const keyword = data.subarray(0, separator).toString("latin1").toLowerCase();
        const rawValue = data.subarray(separator + 1);
        if (keyword === "xml:com.adobe.xmp") {
          const xmp = extractXmpDescription(rawValue.toString("utf8"));
          if (xmp) return xmp;
        } else {
          const value = cleanDescription(decodeBytes(rawValue));
          if (value && ["description", "imagedescription"].includes(keyword)) return value;
        }
      }
    } else if (type === "iTXt") {
      const separator = data.indexOf(0);
      if (separator !== -1) {
        const keyword = data.subarray(0, separator).toString("latin1").toLowerCase();
        const compressionFlag = data[separator + 1];
        const afterKeyword = separator + 3;
        const languageEnd = data.indexOf(0, afterKeyword);
        if (languageEnd !== -1) {
          const translatedEnd = data.indexOf(0, languageEnd + 1);
          if (translatedEnd !== -1) {
            let textBuffer = data.subarray(translatedEnd + 1);
            if (compressionFlag === 1) {
              try {
                textBuffer = zlib.inflateSync(textBuffer);
              } catch {
                textBuffer = Buffer.alloc(0);
              }
            }
            if (keyword === "xml:com.adobe.xmp") {
              const xmp = extractXmpDescription(textBuffer.toString("utf8"));
              if (xmp) return xmp;
            } else {
              const value = cleanDescription(decodeBytes(textBuffer));
              if (value && ["description", "imagedescription"].includes(keyword)) return value;
            }
          }
        }
      }
    } else if (type === "zTXt") {
      const separator = data.indexOf(0);
      if (separator !== -1) {
        const keyword = data.subarray(0, separator).toString("latin1").toLowerCase();
        try {
          const value = cleanDescription(decodeBytes(zlib.inflateSync(data.subarray(separator + 2))));
          if (value && ["description", "imagedescription"].includes(keyword)) return value;
        } catch {
          // Ignore malformed compressed text chunks.
        }
      }
    } else if (type === "eXIf") {
      const description = parseTiffDescription(data, 0);
      if (description) return description;
    }

    offset = dataEnd + 4;
  }
  return "";
}

function extractWebpDescription(buffer) {
  let offset = 12;
  let fallback = "";
  while (offset + 8 <= buffer.length) {
    const type = buffer.subarray(offset, offset + 4).toString("latin1");
    const size = buffer.readUInt32LE(offset + 4);
    const dataStart = offset + 8;
    const dataEnd = Math.min(buffer.length, dataStart + size);
    if (dataEnd <= dataStart) break;
    const data = buffer.subarray(dataStart, dataEnd);

    if (type === "EXIF") {
      const tiffStart = data.subarray(0, 6).toString("latin1") === "Exif\0\0" ? 6 : 0;
      const description = parseTiffDescription(data, tiffStart);
      if (description) return description;
    } else if (type === "XMP ") {
      const description = extractXmpDescription(data.toString("utf8"));
      if (description) return description;
    } else if (type === "LIST" && data.length > 4) {
      // Handle XMP inside an extended EXIF/XMP chunk if present.
      const value = extractXmpDescription(data.toString("utf8"));
      if (value) fallback = fallback || value;
    }
    offset = dataStart + size + (size % 2);
  }
  return fallback;
}

export function extractImageDescription(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 8) return "";
  try {
    if (buffer[0] === 0xff && buffer[1] === 0xd8) {
      return cleanDescription(extractJpegDescription(buffer));
    }
    if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
      return cleanDescription(extractPngDescription(buffer));
    }
    if (buffer.subarray(0, 4).toString("latin1") === "RIFF" && buffer.subarray(8, 12).toString("latin1") === "WEBP") {
      return cleanDescription(extractWebpDescription(buffer));
    }
  } catch {
    return "";
  }
  return "";
}

export function readImageDescription(filePath) {
  if (!filePath || !fs.existsSync(filePath)) return "";
  try {
    return extractImageDescription(fs.readFileSync(filePath));
  } catch {
    return "";
  }
}

export function coverAltFromDescription(description, title) {
  const cleaned = cleanDescription(description);
  if (cleaned) return cleaned;
  const safeTitle = String(title || "").trim();
  return safeTitle ? `Titelbild zur Predigt "${safeTitle}".` : "Titelbild zur Predigt.";
}
