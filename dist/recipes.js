(() => {
  "use strict";

  const shops = [
    "หมู่บ้านริมทะเล",
    "ตลาดปลา",
    "คลองเกียวโต",
    "โตเกียวนีออน",
    "ฟูจิหิมะ",
    "โอมากาเสะดาดฟ้า",
  ];

  const labels = {
    rice: "ข้าวซูชิ",
    salmon: "แซลมอน",
    tuna: "ทูน่า",
    egg: "ไข่หวาน",
    shrimp: "กุ้ง",
    squid: "ปลาหมึก",
    sauce: "ซอสหวาน",
    mayo: "มายองเนส",
    roe: "ไข่กุ้ง",
    avocado: "อะโวคาโด",
    cucumber: "แตงกวา",
    nori: "สาหร่าย",
    crab: "ปูอัด",
    eel: "ปลาไหล",
    cheese: "ชีส",
    scallion: "ต้นหอม",
    sesame: "งา",
    salad: "ผักสลัด",
    spicy: "ซอสเผ็ด",
    tempura: "กุ้งเทมปุระ",
    uni: "ไข่หอยเม่น",
    wasabi: "วาซาบิ",
    pickle: "ผักดอง",
    tofu: "เต้าหู้",
    radish: "หัวไชเท้า",
    carrot: "แครอต",
    octopus: "หมึกยักษ์",
    mackerel: "ซาบะ",
    salmonroe: "ไข่แซลมอน",
    shiso: "ใบชิโสะ",
    torch: "เบิร์นไฟ",
    wrap: "พันสาหร่าย",
    spread: "เกลี่ยข้าว",
    roll: "ม้วน",
    cut: "หั่น",
    fold: "พับกรวย",
  };

  const menu = [
    [
      ["salmon", "แซลมอน", "nigiri", 10, ["rice", "salmon"]],
      ["tuna", "ทูน่า", "nigiri", 11, ["rice", "tuna"]],
      ["tamago", "ไข่หวาน", "nigiri", 11, ["rice", "egg"]],
      ["ebi", "กุ้ง", "nigiri", 12, ["rice", "shrimp"]],
      ["ika", "ปลาหมึก", "nigiri", 12, ["rice", "squid"]],
    ],
    [
      ["glazed-eel", "ปลาไหลซอสหวาน", "nigiri", 16, ["rice", "eel", "sauce"]],
      ["seared-salmon", "แซลมอนเบิร์น", "nigiri", 17, ["rice", "salmon", "torch"]],
      ["wasabi-tuna", "ทูน่าวาซาบิ", "nigiri", 18, ["rice", "tuna", "wasabi", "scallion"]],
      ["seared-mackerel", "ซาบะเบิร์น", "nigiri", 19, ["rice", "mackerel", "torch", "pickle"]],
      ["cheese-shrimp", "กุ้งชีสเบิร์น", "nigiri", 21, ["rice", "shrimp", "cheese", "torch", "mayo"]],
    ],
    [
      ["tobiko", "กุงกังไข่กุ้ง", "gunkan", 22, ["rice", "wrap", "roe", "cucumber"]],
      ["ikura", "กุงกังไข่แซลมอน", "gunkan", 23, ["rice", "wrap", "salmonroe", "shiso"]],
      ["crab-salad", "กุงกังสลัดปู", "gunkan", 25, ["rice", "wrap", "crab", "mayo", "sesame"]],
      ["spicy-octopus", "กุงกังหมึกเผ็ด", "gunkan", 26, ["rice", "wrap", "octopus", "spicy", "scallion"]],
      ["uni-ikura", "กุงกังไข่สองชนิด", "gunkan", 28, ["rice", "wrap", "uni", "salmonroe", "shiso", "wasabi"]],
    ],
    [
      ["kappa-maki", "มากิแตงกวา", "maki", 30, ["nori", "rice", "spread", "cucumber", "roll", "cut"]],
      ["tuna-maki", "มากิทูน่า", "maki", 31, ["nori", "rice", "spread", "tuna", "roll", "cut"]],
      ["garden-maki", "มากิผักรวม", "maki", 34, ["nori", "rice", "spread", "carrot", "radish", "roll", "cut"]],
      ["crab-maki", "มากิปูอะโวคาโด", "maki", 35, ["nori", "rice", "spread", "crab", "avocado", "roll", "cut"]],
      ["tempura-maki", "มากิเทมปุระ", "maki", 38, ["nori", "rice", "spread", "tempura", "cucumber", "mayo", "roll", "cut"]],
    ],
    [
      ["avocado-cone", "กรวยอะโวคาโด", "cone", 36, ["nori", "rice", "spread", "avocado", "fold", "sesame"]],
      ["salmon-cone", "กรวยแซลมอน", "cone", 37, ["nori", "rice", "spread", "salmon", "fold", "shiso"]],
      ["tofu-cone", "กรวยเต้าหู้", "cone", 40, ["nori", "rice", "spread", "tofu", "salad", "fold", "carrot"]],
      ["spicy-tuna-cone", "กรวยทูน่าเผ็ด", "cone", 42, ["nori", "rice", "spread", "tuna", "spicy", "fold", "scallion"]],
      ["tempura-cone", "กรวยเทมปุระ", "cone", 45, ["nori", "rice", "spread", "tempura", "avocado", "salad", "fold", "roe"]],
    ],
    [
      ["shiso-salmon", "แซลมอนชิโสะ", "nigiri", 48, ["rice", "salmon", "torch", "sauce", "shiso"]],
      ["uni-gunkan", "กุงกังหอยเม่น", "gunkan", 50, ["rice", "wrap", "uni", "cucumber", "wasabi"]],
      ["eel-maki", "มากิปลาไหลเบิร์น", "maki", 55, ["nori", "rice", "spread", "eel", "torch", "sauce", "roll", "cut"]],
      ["ikura-cone", "กรวยไข่แซลมอน", "cone", 57, ["nori", "rice", "spread", "salmonroe", "avocado", "cucumber", "fold", "shiso"]],
      ["dragon-maki", "มากิมังกร", "maki", 60, ["nori", "rice", "spread", "tempura", "eel", "avocado", "roll", "cut", "roe"]],
    ],
  ];

  const recipes = menu.flatMap((items, tierIndex) =>
    items.map(([id, name, kind, price, steps]) => ({
      id, name, tier: tierIndex + 1, kind, steps, price,
    }))
  );

  const stageSettings = [
    { seconds: 60, slots: 2, patience: 24, targets: [30, 35, 40, 48, 55] },
    { seconds: 75, slots: 3, patience: 27, targets: [48, 55, 66, 76, 88] },
    { seconds: 90, slots: 3, patience: 31, targets: [66, 76, 88, 104, 120] },
    { seconds: 120, slots: 3, patience: 40, targets: [90, 105, 120, 142, 165] },
    { seconds: 150, slots: 4, patience: 47, targets: [108, 125, 144, 168, 198] },
    { seconds: 180, slots: 5, patience: 85, targets: [140, 165, 210, 240, 280] },
  ];

  const unlockCounts = [2, 3, 4, 5, 5];
  const stages = stageSettings.flatMap(({ seconds, slots, patience, targets }, tierIndex) => {
    const priorIds = menu.slice(0, tierIndex).flatMap(items => items.map(([id]) => id));
    return targets.map((target, dayIndex) => ({
      number: tierIndex * 5 + dayIndex + 1,
      tier: tierIndex + 1,
      day: dayIndex + 1,
      seconds,
      slots,
      patience: patience - dayIndex,
      target,
      pool: [...priorIds, ...menu[tierIndex].slice(0, unlockCounts[dayIndex]).map(([id]) => id)],
    }));
  });

  globalThis.Cookbook = { shops, labels, recipes, stages };
})();
