(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.CraftGatherCore = api;
})(typeof globalThis === "object" ? globalThis : this, function () {
  "use strict";

  const FORMAT_VERSION = 1;
  const UNSPECIFIED_ZONE = "Zone not specified";

  function normalizeRecipes(input) {
    const recipes = Array.isArray(input) ? input : input && input.recipes;
    if (!Array.isArray(recipes) || recipes.length === 0) {
      throw new Error("Provide at least one recipe in an array, or an object with a recipes array.");
    }

    return recipes.map((recipe, recipeIndex) => {
      const location = `Recipe ${recipeIndex + 1}`;
      if (!recipe || typeof recipe !== "object" || Array.isArray(recipe)) {
        throw new Error(`${location} must be an object.`);
      }
      const name = nonEmptyString(recipe.name, `${location} needs a name.`);
      if (!Array.isArray(recipe.ingredients) || recipe.ingredients.length === 0) {
        throw new Error(`${location} needs a non-empty ingredients array.`);
      }
      const ingredients = recipe.ingredients.map((ingredient, ingredientIndex) => {
        const itemLocation = `${location}, ingredient ${ingredientIndex + 1}`;
        if (!ingredient || typeof ingredient !== "object" || Array.isArray(ingredient)) {
          throw new Error(`${itemLocation} must be an object.`);
        }
        const itemName = nonEmptyString(ingredient.name, `${itemLocation} needs a name.`);
        const quantity = ingredient.quantity ?? ingredient.qty;
        if (typeof quantity !== "number" || !Number.isFinite(quantity) || quantity <= 0) {
          throw new Error(`${itemLocation} quantity must be a positive number.`);
        }
        const zone = ingredient.zone == null || ingredient.zone === ""
          ? UNSPECIFIED_ZONE
          : nonEmptyString(ingredient.zone, `${itemLocation} zone must be text.`);
        return { name: itemName, quantity, zone };
      });
      return { name, ingredients };
    });
  }

  function nonEmptyString(value, errorMessage) {
    if (typeof value !== "string" || value.trim() === "") throw new Error(errorMessage);
    return value.trim();
  }

  function itemKey(zone, name) {
    return JSON.stringify([zone.trim().toLocaleLowerCase(), name.trim().toLocaleLowerCase()]);
  }

  function buildChecklist(recipes) {
    const zones = new Map();
    recipes.forEach((recipe) => {
      recipe.ingredients.forEach((ingredient) => {
        const zone = ingredient.zone || UNSPECIFIED_ZONE;
        if (!zones.has(zone)) zones.set(zone, new Map());
        const items = zones.get(zone);
        const key = itemKey(zone, ingredient.name);
        if (!items.has(key)) {
          items.set(key, { key, name: ingredient.name, quantity: 0, recipes: [] });
        }
        const item = items.get(key);
        item.quantity += ingredient.quantity;
        if (!item.recipes.includes(recipe.name)) item.recipes.push(recipe.name);
      });
    });
    return Array.from(zones, ([name, items]) => ({
      name,
      items: Array.from(items.values()).sort((a, b) => a.name.localeCompare(b.name)),
    })).sort((a, b) => {
      if (a.name === UNSPECIFIED_ZONE) return 1;
      if (b.name === UNSPECIFIED_ZONE) return -1;
      return a.name.localeCompare(b.name);
    });
  }

  function parseSavedData(value) {
    if (value && typeof value === "object" && !Array.isArray(value) && "recipes" in value) {
      return {
        recipes: normalizeRecipes(value.recipes),
        checked: normalizeChecked(value.checked),
      };
    }
    return { recipes: normalizeRecipes(value), checked: [] };
  }

  function normalizeChecked(checked) {
    if (checked == null) return [];
    if (!Array.isArray(checked) || checked.some((key) => typeof key !== "string")) {
      throw new Error("Saved checklist checked items must be an array of item keys.");
    }
    return Array.from(new Set(checked));
  }

  function serializeSavedData(recipes, checked) {
    return JSON.stringify({
      format: "craft-gather-checklist",
      version: FORMAT_VERSION,
      recipes,
      checked: Array.from(checked),
    }, null, 2);
  }

  return {
    FORMAT_VERSION,
    UNSPECIFIED_ZONE,
    buildChecklist,
    itemKey,
    normalizeRecipes,
    parseSavedData,
    serializeSavedData,
  };
});
