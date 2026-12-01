import test from "node:test";
import assert from "node:assert/strict";
import { selectImageForSave } from "../../apps/desktop/src/lib/product-image-ref.ts";

test("a newly chosen photo wins over a stale image link that was never edited", () => {
  assert.equal(
    selectImageForSave({
      image: "idb:new-photo",
      linkValue: "https://www.google.com/imgres?q=soap&imgurl=stale",
      linkEdited: false,
    }),
    "idb:new-photo",
  );
});

test("an explicitly edited link wins over the chosen photo", () => {
  assert.equal(
    selectImageForSave({
      image: "idb:new-photo",
      linkValue: "https://example.com/real.jpg",
      linkEdited: true,
    }),
    "https://example.com/real.jpg",
  );
});

test("an existing image link is preserved when no photo was chosen", () => {
  assert.equal(
    selectImageForSave({
      image: "https://example.com/current.jpg",
      linkValue: "https://example.com/current.jpg",
      linkEdited: false,
    }),
    "https://example.com/current.jpg",
  );
});
