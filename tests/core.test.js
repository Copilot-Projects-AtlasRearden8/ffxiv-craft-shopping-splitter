"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const core = require("../core.js");

test("combines matching ingredients across recipes within their zones", () => {
  const recipes = core.normalizeRecipes([
    { name: "Bread", ingredients: [{ name: "Flour", qty: 2, zone: "Mill" }] },
    { name: "Pie", ingredients: [{ name: "flour", quantity: 3, zone: "Mill" }] },
  ]);
  const checklist = core.buildChecklist(recipes);
  assert.equal(checklist.length, 1);
  assert.equal(checklist[0].items.length, 1);
  assert.equal(checklist[0].items[0].quantity, 5);
  assert.equal(checklist[0].items[0].name, "Flour");
  assert.deepEqual(checklist[0].items[0].recipes, ["Bread", "Pie"]);
});

test("does not combine an ingredient across distinct zones and sorts zones", () => {
  const recipes = core.normalizeRecipes([
    { name: "A", ingredients: [{ name: "Stone", quantity: 1, zone: "West" }] },
    { name: "B", ingredients: [{ name: "Stone", quantity: 2, zone: "East" }] },
    { name: "C", ingredients: [{ name: "Twig", quantity: 1 }] },
  ]);
  const checklist = core.buildChecklist(recipes);
  assert.deepEqual(checklist.map((zone) => zone.name), ["East", "West", core.UNSPECIFIED_ZONE]);
  assert.deepEqual(checklist.map((zone) => zone.items[0].quantity), [2, 1, 1]);
});

test("validates recipe structure and positive numeric quantities", () => {
  const invalidCases = [
    [],
    [{ name: "Missing ingredients" }],
    [{ name: "Bad amount", ingredients: [{ name: "Stone", quantity: 0 }] }],
    [{ name: "Bad amount", ingredients: [{ name: "Stone", quantity: "2" }] }],
    [{ name: "Blank item", ingredients: [{ name: " ", quantity: 1 }] }],
  ];
  invalidCases.forEach((value) => assert.throws(() => core.normalizeRecipes(value), Error));
});

test("round-trips saved recipes and checked item keys", () => {
  const recipes = core.normalizeRecipes([
    { name: "Bread", ingredients: [{ name: "Flour", quantity: 2, zone: "Mill" }] },
  ]);
  const key = core.itemKey("Mill", "Flour");
  const serialized = core.serializeSavedData(recipes, new Set([key]));
  const loaded = core.parseSavedData(JSON.parse(serialized));
  assert.deepEqual(loaded, { recipes, checked: [key] });
});

test("loads a plain recipe array and rejects invalid checked state", () => {
  const rawRecipes = [{ name: "Bread", ingredients: [{ name: "Flour", quantity: 2 }] }];
  assert.deepEqual(core.parseSavedData(rawRecipes).checked, []);
  assert.throws(
    () => core.parseSavedData({ recipes: rawRecipes, checked: [3] }),
    /checked items must be an array/,
  );
});
