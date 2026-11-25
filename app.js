(function () {
  "use strict";

  const core = window.CraftGatherCore;
  const state = { recipes: [], checked: new Set() };
  const elements = {
    input: document.querySelector("#recipe-json"),
    add: document.querySelector("#add-recipes"),
    example: document.querySelector("#load-example"),
    loadFileButton: document.querySelector("#load-file-button"),
    loadFile: document.querySelector("#load-file"),
    save: document.querySelector("#save-json"),
    clear: document.querySelector("#clear-list"),
    status: document.querySelector("#status-message"),
    checklist: document.querySelector("#checklist"),
    itemCount: document.querySelector("#item-count"),
    recipeCount: document.querySelector("#recipe-count"),
    progressWrap: document.querySelector("#progress-wrap"),
    progressLabel: document.querySelector("#progress-label"),
    progressBar: document.querySelector("#progress-bar"),
  };

  const exampleRecipes = [
    {
      name: "Meadow Bread",
      ingredients: [
        { name: "Wheat", quantity: 4, zone: "Sunny Fields" },
        { name: "Wild Honey", quantity: 1, zone: "Old Orchard" },
      ],
    },
    {
      name: "Honey Cakes",
      ingredients: [
        { name: "Wheat", quantity: 2, zone: "Sunny Fields" },
        { name: "Wild Honey", quantity: 3, zone: "Old Orchard" },
        { name: "Spring Water", quantity: 1 },
      ],
    },
  ];

  function announce(message, isError) {
    elements.status.textContent = message;
    elements.status.classList.toggle("error", Boolean(isError));
  }

  function parseEditor() {
    let value;
    try {
      value = JSON.parse(elements.input.value);
    } catch (error) {
      throw new Error(`That JSON could not be read: ${error.message}`);
    }
    return value;
  }

  function addRecipes() {
    try {
      const normalized = core.normalizeRecipes(parseEditor());
      state.recipes.push(...normalized);
      render();
      announce(`Added ${normalized.length} ${normalized.length === 1 ? "recipe" : "recipes"}.`);
    } catch (error) {
      announce(error.message, true);
    }
  }

  function loadSavedData(value) {
    try {
      const saved = core.parseSavedData(value);
      state.recipes = saved.recipes;
      state.checked = new Set(saved.checked);
      render();
      announce(`Loaded ${state.recipes.length} ${state.recipes.length === 1 ? "recipe" : "recipes"}.`);
    } catch (error) {
      announce(error.message, true);
    }
  }

  function render() {
    const zones = core.buildChecklist(state.recipes);
    const items = zones.flatMap((zone) => zone.items);
    const checkedCount = items.filter((item) => state.checked.has(item.key)).length;
    elements.checklist.replaceChildren();
    elements.itemCount.textContent = `${items.length} ${items.length === 1 ? "item" : "items"}`;
    elements.recipeCount.textContent = `${state.recipes.length} ${state.recipes.length === 1 ? "recipe" : "recipes"} added`;
    elements.clear.disabled = state.recipes.length === 0;

    if (items.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.innerHTML = '<span class="empty-icon" aria-hidden="true">✳</span><h3>Your next adventure starts here</h3><p>Add recipe ingredients to build a combined checklist, grouped by gathering zone.</p>';
      elements.checklist.append(empty);
      elements.progressWrap.hidden = true;
      return;
    }

    zones.forEach((zone) => {
      const section = document.createElement("section");
      section.className = "zone-card";
      const heading = document.createElement("div");
      heading.className = "zone-heading";
      const title = document.createElement("h3");
      title.textContent = zone.name;
      const total = document.createElement("span");
      total.className = "zone-total";
      total.textContent = `${zone.items.length} ${zone.items.length === 1 ? "item" : "items"}`;
      heading.append(title, total);
      const list = document.createElement("ul");
      list.className = "ingredient-list";

      zone.items.forEach((item) => {
        const row = document.createElement("li");
        row.className = "ingredient-row";
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = state.checked.has(item.key);
        checkbox.setAttribute("aria-label", `Gather ${item.quantity} ${item.name} from ${zone.name}`);
        checkbox.addEventListener("change", () => {
          if (checkbox.checked) state.checked.add(item.key);
          else state.checked.delete(item.key);
          render();
        });
        const itemText = document.createElement("span");
        itemText.className = "ingredient-name";
        itemText.textContent = item.name;
        const recipeNames = document.createElement("span");
        recipeNames.className = "ingredient-recipes";
        recipeNames.textContent = `For ${item.recipes.join(", ")}`;
        itemText.append(recipeNames);
        const quantity = document.createElement("span");
        quantity.className = "ingredient-quantity";
        quantity.textContent = `× ${formatQuantity(item.quantity)}`;
        if (checkbox.checked) row.classList.add("is-checked");
        row.append(checkbox, itemText, quantity);
        list.append(row);
      });
      section.append(heading, list);
      elements.checklist.append(section);
    });

    elements.progressWrap.hidden = false;
    elements.progressLabel.textContent = `${checkedCount} of ${items.length} gathered`;
    elements.progressBar.style.width = `${items.length ? (checkedCount / items.length) * 100 : 0}%`;
    elements.progressBar.setAttribute("aria-valuenow", String(checkedCount));
  }

  function formatQuantity(quantity) {
    return Number.isInteger(quantity) ? String(quantity) : String(Number(quantity.toFixed(3)));
  }

  function save() {
    if (state.recipes.length === 0) {
      announce("Add at least one recipe before saving.", true);
      return;
    }
    const blob = new Blob([core.serializeSavedData(state.recipes, state.checked)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "craft-gather-checklist.json";
    link.click();
    URL.revokeObjectURL(url);
    announce("Your checklist JSON has been saved.");
  }

  elements.add.addEventListener("click", addRecipes);
  elements.example.addEventListener("click", () => {
    elements.input.value = JSON.stringify(exampleRecipes, null, 2);
    announce("Example recipes are ready. Choose Add recipes to build the list.");
    elements.input.focus();
  });
  elements.loadFileButton.addEventListener("click", () => elements.loadFile.click());
  elements.loadFile.addEventListener("change", async () => {
    const file = elements.loadFile.files && elements.loadFile.files[0];
    if (!file) return;
    try {
      loadSavedData(JSON.parse(await file.text()));
    } catch (error) {
      announce(`Could not load that file: ${error.message}`, true);
    } finally {
      elements.loadFile.value = "";
    }
  });
  elements.save.addEventListener("click", save);
  elements.clear.addEventListener("click", () => {
    state.recipes = [];
    state.checked.clear();
    render();
    announce("The checklist has been cleared.");
  });
  render();
})();
