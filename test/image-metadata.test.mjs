import test from "node:test";
import assert from "node:assert/strict";
import { coverAltFromDescription, extractImageDescription } from "../scripts/lib/image-metadata.mjs";

function createExifJpeg(description, encoding = "utf8") {
  const text = Buffer.from(`${description}\0`, encoding);
  const tiff = Buffer.alloc(26 + text.length);
  tiff.write("MM", 0, "latin1");
  tiff.writeUInt16BE(42, 2);
  tiff.writeUInt32BE(8, 4);
  tiff.writeUInt16BE(1, 8);
  tiff.writeUInt16BE(0x010e, 10);
  tiff.writeUInt16BE(2, 12);
  tiff.writeUInt32BE(text.length, 14);
  tiff.writeUInt32BE(26, 18);
  tiff.writeUInt32BE(0, 22);
  text.copy(tiff, 26);

  const exif = Buffer.concat([Buffer.from("Exif\0\0", "latin1"), tiff]);
  const app1Length = Buffer.alloc(2);
  app1Length.writeUInt16BE(exif.length + 2, 0);
  return Buffer.concat([
    Buffer.from([0xff, 0xd8, 0xff, 0xe1]),
    app1Length,
    exif,
    Buffer.from([0xff, 0xd9])
  ]);
}

test("reads an EXIF ImageDescription as image description", () => {
  const jpeg = createExifJpeg("Eine lachende Frau im warmen Sonnenlicht.");
  assert.equal(extractImageDescription(jpeg), "Eine lachende Frau im warmen Sonnenlicht.");
});

test("handles Latin-1 encoded EXIF descriptions", () => {
  const jpeg = createExifJpeg("Eine ältere Frau lacht.", "latin1");
  assert.equal(extractImageDescription(jpeg), "Eine ältere Frau lacht.");
});

test("returns an empty string when no description is present", () => {
  assert.equal(extractImageDescription(Buffer.from([0xff, 0xd8, 0xff, 0xd9])), "");
});

test("falls back to a generic sermon cover alt text", () => {
  assert.equal(coverAltFromDescription("", "Friedhofswetter"), 'Titelbild zur Predigt "Friedhofswetter".');
  assert.equal(coverAltFromDescription("Eine Szene am Grab.", "Friedhofswetter"), "Eine Szene am Grab.");
});
