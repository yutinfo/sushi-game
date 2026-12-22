const assert = require("node:assert/strict");
const test = require("node:test");

require("../dist/recipes.js");
const { shops, labels, recipes, stages } = globalThis.Cookbook;

const ingredientKeys = new Set(
  "rice salmon tuna egg shrimp squid sauce mayo roe avocado cucumber nori crab eel cheese scallion sesame salad spicy tempura uni wasabi pickle tofu radish carrot octopus mackerel salmonroe shiso".split(" ")
);
const actionKeys = new Set(["torch", "wrap", "spread", "roll", "cut", "fold"]);
const allowedSteps = new Set([...ingredientKeys, ...actionKeys]);
const expectedKinds = ["nigiri", "nigiri", "gunkan", "maki", "cone"];

test("all 30 recipes are uniquely labeled and ordered by shop and difficulty", () => {
  assert.equal(shops.length, 6);
  assert.equal(new Set(shops).size, shops.length);
  assert.ok(shops.every(name => /[ก-๙]/.test(name)));
  assert.equal(recipes.length, 30);
  assert.deepEqual(recipes[0].steps, ["rice", "salmon"]);

  for (const field of ["id", "name", "steps"]) {
    assert.equal(new Set(recipes.map(recipe => JSON.stringify(recipe[field]))).size, recipes.length);
  }

  const usedSteps = new Set();
  for (const [index, recipe] of recipes.entries()) {
    const tier = Math.floor(index / 5) + 1;
    assert.equal(recipe.tier, tier);
    assert.match(recipe.id, /^[a-z][a-z0-9-]*$/);
    assert.match(recipe.name, /[ก-๙]/);
    assert.ok(expectedKinds.includes(recipe.kind));
    if (tier < 6) assert.equal(recipe.kind, expectedKinds[tier - 1]);
    if (index % 5 !== 0) {
      assert.ok(recipe.steps.length >= recipes[index - 1].steps.length);
      assert.ok(recipe.price >= recipes[index - 1].price);
    }
    assert.ok(Number.isInteger(recipe.price) && recipe.price > 0);
    assert.equal(new Set(recipe.steps).size, recipe.steps.length);
    for (const step of recipe.steps) {
      assert.ok(allowedSteps.has(step), step);
      assert.match(labels[step], /[ก-๙]/);
      usedSteps.add(step);
    }
  }
  assert.deepEqual(usedSteps, allowedSteps);
  assert.equal(new Set(recipes.filter(recipe => recipe.tier === 6).map(recipe => recipe.kind)).size, 4);
});

test("recipe steps use the required assembly order for each kind", () => {
  for (const { kind, steps } of recipes) {
    if (kind === "nigiri") assert.equal(steps[0], "rice");
    if (kind === "gunkan") {
      assert.deepEqual(steps.slice(0, 2), ["rice", "wrap"]);
      assert.ok(!steps.includes("nori"));
      assert.ok(steps.length >= 4);
    }
    if (kind === "maki" || kind === "cone") {
      assert.deepEqual(steps.slice(0, 3), ["nori", "rice", "spread"]);
      if (kind === "maki") {
        assert.ok(steps.indexOf("roll") > 3);
        assert.equal(steps.indexOf("cut"), steps.indexOf("roll") + 1);
      } else {
        assert.equal(steps.indexOf("fold"), steps.length - 2);
      }
    }
  }
});

test("stages retain earlier menus and unlock recipes over five days per shop", () => {
  assert.equal(stages.length, 30);
  for (const [index, stage] of stages.entries()) {
    const tier = Math.floor(index / 5) + 1;
    const day = index % 5 + 1;
    assert.equal(stage.number, index + 1);
    assert.equal(stage.tier, tier);
    assert.equal(stage.day, day);
    assert.equal(stage.seconds, [60, 75, 90, 120, 150, 180][tier - 1]);
    assert.equal(stage.slots, [2, 3, 3, 3, 4, 5][tier - 1]);
    assert.ok(Number.isInteger(stage.patience) && stage.patience > 0);
    const unlocked = (tier - 1) * 5 + [2, 3, 4, 5, 5][day - 1];
    assert.deepEqual(stage.pool, recipes.slice(0, unlocked).map(recipe => recipe.id));
  }
});

test("coin goals fit the intended single-item and multi-item ticket counts", () => {
  for (const stage of stages) {
    const currentMenu = recipes.filter(recipe =>
      recipe.tier === stage.tier && stage.pool.includes(recipe.id)
    );
    const cheapestTicket = currentMenu[0].price;
    const priciestTicket = currentMenu.at(-1).price;
    assert.ok(Number.isInteger(stage.target) && stage.target > 0);
    if (stage.tier < 6) {
      assert.ok(stage.target > 2 * priciestTicket, `Stage ${stage.number} target is too low`);
      assert.ok(stage.target <= 6 * cheapestTicket, `Stage ${stage.number} target is too high`);
    } else {
      const expectedTickets = stage.day === 1 ? 1 : 2;
      assert.ok(stage.target <= expectedTickets * 3 * cheapestTicket);
    }
  }
});
