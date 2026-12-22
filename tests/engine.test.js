const assert = require("node:assert/strict");
const test = require("node:test");

require("../dist/recipes.js");
require("../dist/engine.js");
const { recipes, stages } = globalThis.Cookbook;
const { Shift, multiplier, upgrades } = globalThis.Neko;

function completePlate(shift, secondsPerStep = 0) {
  const { steps } = shift.recipe;
  while (shift.next) {
    const step = shift.next;
    assert.equal(step, steps[shift.order.step]);
    assert.equal(shift.step(step), true);
    if (secondsPerStep) shift.advance(secondsPerStep);
  }
  const result = shift.serve();
  assert.ok(result);
  return result;
}

function completeTicket(shift, secondsPerStep = 0) {
  let result = completePlate(shift, secondsPerStep);
  while (result.part) result = completePlate(shift, secondsPerStep);
  return result;
}

test("all story stages can earn three stars through their generated orders", (context) => {
  context.mock.method(Math, "random", () => 0);
  for (const stage of stages) {
    const shift = new Shift(stage.number);
    assert.equal(shift.level, stage);
    assert.equal(shift.orders.length, stage.slots);
    assert.equal(shift.time, stage.seconds);
    assert.equal(shift.stars, 0);

    const recipeCount = stage.tier === 6 ? [3, 3, 4, 5, 6][stage.day - 1] : 1;
    for (const order of shift.orders) {
      assert.equal(order.list.length, recipeCount);
      assert.equal(new Set(order.list).size, recipeCount);
      assert.ok(order.list.every(recipe => stage.pool.includes(recipe.id)));
    }

    for (let ticket = 0; ticket < 20 && shift.stars < 3; ticket++) {
      const coinsBefore = shift.coins;
      const result = completeTicket(shift, 0.25);
      assert.equal(shift.coins - coinsBefore, result.amount);
    }
    assert.equal(shift.stars, 3, `Stage ${stage.number}`);
    assert.equal(shift.lost, 0);
    assert.ok(shift.time > 0 && shift.time < stage.seconds);
    shift.advance(shift.time);
    assert.equal(shift.done, true);
    assert.equal(shift.step(shift.next), false);
    assert.equal(shift.serve(), undefined);
  }
});

test("switching orders and undo preserve each ticket's own progress", () => {
  const shift = new Shift(1);
  const firstTicket = shift.order;
  const firstRecipe = shift.recipe;

  assert.equal(shift.serve(), undefined);
  assert.equal(shift.step("rice"), true);
  assert.equal(shift.next, firstRecipe.steps[1]);
  shift.active = 1;
  assert.equal(shift.next, "rice");
  assert.equal(shift.step("rice"), true);
  shift.undo();
  assert.equal(shift.next, "rice");
  shift.active = 0;
  assert.equal(shift.order, firstTicket);
  assert.equal(shift.next, firstRecipe.steps[1]);
  shift.advance(1);
  const { amount } = completePlate(shift);
  assert.equal(amount, firstRecipe.price);
  assert.notEqual(shift.orders[0].id, firstTicket.id);
  assert.equal(shift.active, 1);
});

test("set tickets pay once after the final plate and preserve their deadline", (context) => {
  context.mock.method(Math, "random", () => 0);
  const shift = new Shift(26);
  const ticket = shift.order;
  const base = ticket.list.reduce((sum, recipe) => sum + recipe.price, 0);

  assert.deepEqual(completePlate(shift), { part: true, rate: 1 });
  shift.advance(1);
  assert.equal(shift.order, ticket);
  assert.equal(ticket.left, ticket.max - 1);
  assert.equal(shift.coins, 0);
  assert.equal(ticket.index, 1);
  assert.deepEqual(completePlate(shift), { part: true, rate: 1 });
  assert.equal(shift.coins, 0);
  assert.deepEqual(completePlate(shift), { amount: Math.round(base * 1.2), rate: 1.2 });
  assert.equal(shift.served, 3);
});

test("combo rates rise with consecutive plates and incorrect steps reset the streak", () => {
  const shift = new Shift(1);
  assert.deepEqual([0, 2, 3, 4, 5, 9, 10, 19, 20].map(multiplier), [1, 1, 1.2, 1.2, 1.5, 1.5, 2, 2, 3]);
  for (let plate = 1; plate <= 20; plate++) {
    assert.equal(completePlate(shift).rate, multiplier(plate));
  }
  assert.equal(shift.peak, 20);
  assert.equal(shift.step("torch"), false);
  assert.equal(shift.combo, 0);
  assert.equal(shift.order.step, 0);
  assert.equal(completePlate(shift).rate, 1);
  assert.equal(shift.peak, 20);
});

test("star thresholds are inclusive and losing a ticket caps the result at two stars", () => {
  const shift = new Shift(1);
  for (const [coins, stars] of [[29, 0], [30, 1], [41, 1], [42, 2], [53, 2], [54, 3]]) {
    shift.coins = coins;
    assert.equal(shift.stars, stars);
  }
  shift.advance(shift.order.left);
  assert.equal(shift.lost, 1);
  assert.equal(shift.stars, 2);
});

test("practice uses a single requested recipe with no countdown or upgrades", () => {
  const training = recipes.at(-1);
  const shift = new Shift(30, "practice", ["cooker", "mat", "lamp"], training);
  assert.equal(shift.orders.length, 1);
  assert.deepEqual(shift.order.list, [training]);
  assert.deepEqual(shift.owned, []);
  shift.advance(1000);
  assert.equal(shift.time, Infinity);
  assert.equal(shift.order.left, shift.order.max);
  assert.equal(shift.lost, 0);
  assert.equal(completeTicket(shift).amount, training.price);
  assert.equal(shift.done, true);
});

test("endless mode continues without a shift countdown and ends after three missed orders", () => {
  const shift = new Shift(1, "endless");
  shift.advance(1);
  const amount = completeTicket(shift).amount;
  assert.ok(amount > 0);
  assert.equal(shift.time, Infinity);
  for (let misses = 1; misses <= 3; misses++) {
    shift.advance(Math.min(...shift.orders.map(order => order.left)));
    assert.equal(shift.lost, misses);
    assert.equal(shift.combo, 0);
    assert.equal(shift.done, misses === 3);
  }
});

test("cooker, mat, lamp, and helper upgrades affect play", () => {
  assert.deepEqual(Object.keys(upgrades).sort(), ["burner", "cooker", "helper", "knife", "lamp", "mat"]);
  assert.ok(Object.values(upgrades).every(upgrade => Number.isInteger(upgrade[2]) && upgrade[2] > 0));
  const base = new Shift(1);
  const shift = new Shift(1, "story", ["cooker", "mat", "lamp", "helper"]);
  assert.equal(shift.next, "salmon");
  assert.equal(shift.order.max, base.order.max + 8);
  assert.equal(completeTicket(shift).amount, 11);

  const firstExpiring = shift.order;
  shift.advance(firstExpiring.left);
  assert.equal(shift.rescued, true);
  assert.ok(shift.orders.includes(firstExpiring));
  assert.equal(firstExpiring.left, firstExpiring.max);
  shift.advance(Math.min(...shift.orders.map(order => order.left)));
  assert.ok(shift.lost > 0);
});

test("first omakase shift always uses three distinct courses worth a passing score", () => {
  const s = new Shift(26);
  for (let i=0;i<100;i++){
    const set = s.order.list;
    assert.equal(new Set(set).size, 3);
    assert.ok(set.reduce((sum,r)=>sum+r.price,0) >= s.level.target);
    s.replace(s.active);
  }
});
test("automatic rice and simultaneous departures respect their limits", () => {
  const shift = new Shift(1, "story", ["cooker"]);
  shift.undo();
  assert.equal(shift.next,"salmon");
  const rush = new Shift(30, "endless");
  rush.advance(300);
  assert.equal(rush.lost,3);
  assert.equal(rush.done,true);
});
