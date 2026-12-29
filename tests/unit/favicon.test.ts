import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path: string) => readFileSync(new URL(path, import.meta.url));

function pngSize(path: string): [number, number] {
  const buf = read(path);
  assert.equal(buf.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
}

function icoSizes(path: string): Array<[number, number]> {
  const buf = read(path);
  assert.equal(buf.readUInt16LE(2), 1);
  const count = buf.readUInt16LE(4);
  return Array.from({ length: count }, (_, i) => {
    const width = buf[6 + i * 16] || 256;
    const height = buf[7 + i * 16] || 256;
    return [width, height];
  });
}

test("favicon PNGs are square and valid Google-friendly sizes", () => {
  for (const path of [
    "../../apps/desktop/public/favicon.png",
    "../../public/favicon.png",
  ]) {
    const [width, height] = pngSize(path);
    assert.equal(width, height);
    assert.equal(width % 48, 0);
    assert.notEqual(width, 1600);
  }
});

test("favicon ICOs include 16, 32 and 48 px frames", () => {
  for (const path of [
    "../../apps/desktop/public/favicon.ico",
    "../../public/favicon.ico",
  ]) {
    const sizes = icoSizes(path);
    for (const size of [16, 32, 48]) {
      assert.ok(sizes.some(([w, h]) => w === size && h === size));
    }
  }
});

test("both layouts and apple touch icons declare the new image assets", () => {
  for (const path of [
    "../../apps/desktop/src/app/layout.tsx",
    "../../app/layout.tsx",
  ]) {
    const layout = read(path).toString("utf8");
    assert.match(layout, /\/favicon\.ico/);
    assert.match(layout, /\/favicon\.png/);
    assert.match(layout, /\/apple-touch-icon\.png/);
    assert.doesNotMatch(layout, /apple-touch-icon\.svg/);
  }
  for (const path of [
    "../../apps/desktop/public/apple-touch-icon.png",
    "../../public/apple-touch-icon.png",
  ]) {
    assert.deepEqual(pngSize(path), [180, 180]);
  }
});
