import test from "node:test";
import assert from "node:assert/strict";
import { posCatalogStore, type PosStoreLike } from "../../lib/catalog/install.ts";

test("catalog adapter reads actions from the live Zustand state", () => {
  const calls: string[] = [];
  const state = {
    settings: {},
    products: [],
    categories: [],
    upsertCategory: () => {
      calls.push("category");
      return { id: "cat" };
    },
    upsertProduct: () => {
      calls.push("product");
      return undefined;
    },
    updateSettings: () => {
      calls.push("settings");
    },
    toast: () => {
      calls.push("toast");
    },
  };
  const pos = {
    getState: () => state,
    setState: () => {
      calls.push("setState");
    },
  } as unknown as PosStoreLike;
  const store = posCatalogStore(pos);

  store.toast("Installed 1 product", "ok");
  store.upsertCategory({ name: "Rice" });
  store.upsertProduct({ name: "Rice", price: 10 });
  store.updateSettings({ catalogVersions: { retail: "v1" } });
  store.setState({ toasts: [] });

  assert.deepEqual(calls, ["toast", "category", "product", "settings", "setState"]);
});

test("catalog adapter toast survives a state replacement", () => {
  let toasted = "";
  const first = {
    settings: {},
    products: [],
    categories: [],
    upsertCategory: () => ({ id: "a" }),
    upsertProduct: () => undefined,
    updateSettings: () => undefined,
    toast: () => {
      toasted = "first";
    },
  };
  const second = { ...first, toast: () => {
    toasted = "second";
  } };
  let state = first;
  const store = posCatalogStore({
    getState: () => state,
    setState: () => undefined,
  });
  store.toast("before");
  state = second;
  store.toast("after");
  assert.equal(toasted, "second");
});
