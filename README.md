# Craft Gather

Craft Gather is a small, offline-first fan tool for turning multiple crafting recipes into one combined ingredient checklist, grouped by gathering zone. Add your recipes as JSON, tick off items as you gather them, and save or reload the complete checklist as a JSON file.

There are no accounts, trackers, APIs, frameworks, game assets, or build step. The app runs in a modern browser and stores working data only in the open page; use **Save checklist JSON** when you want to keep a copy.

## Run it

Open `index.html` directly in a modern browser, or serve this folder locally:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`. Once the page has loaded, the app's functionality requires no network connection; it uses only local files and system fonts.

## Add recipes

Use the recipe box with one recipe object or an array of recipe objects. Each recipe needs a name and at least one ingredient. Ingredient `quantity` must be a positive number; `qty` is accepted as a shorter alternative. A missing zone is grouped under **Zone not specified**.

```json
[
  {
    "name": "Meadow Bread",
    "ingredients": [
      { "name": "Wheat", "quantity": 4, "zone": "Sunny Fields" },
      { "name": "Wild Honey", "qty": 1, "zone": "Old Orchard" }
    ]
  },
  {
    "name": "Honey Cakes",
    "ingredients": [
      { "name": "Wheat", "quantity": 2, "zone": "Sunny Fields" },
      { "name": "Spring Water", "quantity": 1 }
    ]
  }
]
```

Use **Add recipes** to append these recipes to the current checklist. Ingredient names are combined case-insensitively within the same zone; quantities are added, and recipe names are shown beneath each item. The original spelling of the first matching ingredient is displayed.

## Save and load

**Save checklist JSON** downloads the recipes and checked items in a versioned JSON format. **Load saved JSON** replaces the current list with the contents of a saved checklist. It can also load a plain recipe array or an object containing a `recipes` array; unchecked state is used for those formats.

The checklist's saved checks match the ingredient name and zone, not its quantity or recipe membership. If recipes are changed after restoring, checks may carry over for ingredients that retain the same name and zone.

## Test

Requires Node.js 18 or newer; the app itself has no runtime dependencies.

```sh
npm test
```

## About

Craft Gather is an independent fan-made crafting helper, not affiliated with or endorsed by any game publisher. It includes no game artwork, icons, extracted data, or bundled game content. Zones and recipes are supplied by the user.

Made by **Asdale Dynamics, LLC**.

## License

MIT. See [LICENSE](LICENSE).
