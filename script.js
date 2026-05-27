const messages = {
  Play: "Teleporting into the expanded adventure realm.",
  OG: "Classic 2D realm view restored.",
  Chat: "Open the campfire talk. Plan the next quest with the team.",
  Build: "Place blocks, raise towers, and make the realm legendary.",
  Servers: "Choose a realm server and set friendly fire rules.",
  Challenges: "Choose a wild challenge mode.",
};

const buttons = document.querySelectorAll(".realm-button");
const modeTitle = document.querySelector("#mode-title");
const modeMessage = document.querySelector("#mode-message");
const gameSection = document.querySelector("#game");
const canvas = document.querySelector("#realm-canvas");
const ctx = canvas.getContext("2d");
const dialogue = document.querySelector("#dialogue");
const healthCount = document.querySelector("#health-count");
const hungerCount = document.querySelector("#hunger-count");
const daysCount = document.querySelector("#days-count");
const blocksBroken = document.querySelector("#blocks-broken");
const findsCount = document.querySelector("#finds-count");
const inventoryList = document.querySelector("#inventory-list");
const hotbar = document.querySelector("#hotbar");
const inventoryDrawer = document.querySelector("#inventory-drawer");
const craftingGrid = document.querySelector("#crafting-grid");
const craftingGridTitle = document.querySelector("#crafting-grid-title");
const craftingHint = document.querySelector("#crafting-hint");
const craftGridButton = document.querySelector("#craft-grid-button");
const deathScreen = document.querySelector("#death-screen");
const respawnButton = document.querySelector("#respawn-button");
const buildPicker = document.querySelector("#build-picker");
const buildCharacterList = document.querySelector("#build-character-list");
const buildTools = document.querySelector("#build-tools");
const placeBlockButton = document.querySelector("#place-block-button");
const serverPanel = document.querySelector("#server-panel");
const serverList = document.querySelector("#server-list");
const friendlyFireToggle = document.querySelector("#friendly-fire-toggle");
const challengePicker = document.querySelector("#challenge-picker");
const challengeList = document.querySelector("#challenge-list");
const comingSoonButton = document.querySelector("#coming-soon-button");
const challengeShop = document.querySelector("#challenge-shop");
const shopToggle = document.querySelector("#shop-toggle");
const shopList = document.querySelector("#shop-list");
const controlButtons = document.querySelectorAll("[data-action]");
const craftButtons = document.querySelectorAll("[data-craft]");
const buildMaterialButtons = document.querySelectorAll("[data-build-material]");

const tile = 32;
const worldCols = 220;
const worldRows = 32;
const viewCols = canvas.width / tile;
const viewRows = canvas.height / tile;
const oreTypes = new Set(["coal", "iron", "gold", "redstone", "emerald", "diamond", "obsidian"]);
const placeableItems = new Set([
  "wood",
  "planks",
  "stone",
  "dirt",
  "sand",
  "snow",
  "obsidian",
  "netherrack",
  "endstone",
  "torch",
  "driedGhast",
  "ice",
  "lavaBucket",
]);
const surfaceBlocks = new Set(["grass", "jungleGrass", "sand", "snow", "mycelium", "swampGrass"]);
const breakable = new Set([
  "grass",
  "jungleGrass",
  "sand",
  "snow",
  "swampGrass",
  "mycelium",
  "dirt",
  "stone",
  "coal",
  "iron",
  "gold",
  "redstone",
  "emerald",
  "diamond",
  "obsidian",
  "wood",
  "planks",
  "leaves",
  "torch",
  "netherrack",
  "soulSand",
  "crimsonNylium",
  "warpedNylium",
  "lava",
  "quartz",
  "driedGhastBlock",
  "ice",
  "endstone",
]);
const blocking = new Set([
  "grass",
  "jungleGrass",
  "sand",
  "snow",
  "swampGrass",
  "mycelium",
  "dirt",
  "stone",
  "coal",
  "iron",
  "gold",
  "redstone",
  "emerald",
  "diamond",
  "obsidian",
  "wood",
  "planks",
  "netherrack",
  "soulSand",
  "crimsonNylium",
  "warpedNylium",
  "lava",
  "quartz",
  "driedGhastBlock",
  "ice",
  "endstone",
  "water",
]);

let worlds = {};
let dimension = "overworld";
let world = [];
let cameraX = 0;
let cameraY = 0;
let broken = 0;
let finds = 0;
let started = false;
let houseBuilt = false;
let reggieCrafted = false;
let strongholdRevealed = false;
let dragonDefeated = false;
let adriRewarded = false;
let cycleStart = Date.now();
let timeTimer = null;
let hungerTimer = null;
let mobTimer = null;
let animalTimer = null;
let daysPlayed = 0;
let lastNightState = false;
let isDead = false;
let actionPulse = 0;
let selectedInventoryItem = null;
let craftingSlots = Array(4).fill(null);
let buildMode = false;
let buildStarted = false;
let buildOpponent = null;
let buildEndAt = 0;
let buildTimer = null;
let buildMaterial = "wood";
let buildInventory = { wood: 0, planks: 0, stone: 0 };
let buildResultShown = false;
let buildOpponentPlan = [];
let buildOpponentStep = 0;
let lastOpponentBuildAt = 0;
let activeServer = null;
let friendlyFire = true;
let serverActors = [];
let serverAiTimer = null;
let serverAiTick = 0;
let serverBuildPlan = [];
let serverBuildStep = 0;
let worldSeed = Math.floor(Math.random() * 1000000);
let biomeSegments = [];
let villageReturn = null;
let currentVillageHouse = null;
let firstPersonMode = true;
let ghastPods = [];
let mountedAnimal = null;
let pondAnimals = [];
let actionMode = "break";
let challengeMode = null;
let challengeCoins = 0;
let challengeBreaks = 0;
let challengeTimer = null;
let challengeStartedAt = 0;
let wemmbuFlying = false;
let challengeTraders = [];
let shopOpen = false;

const multiplayerServers = [
  { name: "Oak Spawn", biome: "Forest", players: ["Adam", "Raya"], ping: "24ms" },
  { name: "Deep Mines", biome: "Caves", players: ["Reggie", "Julian"], ping: "41ms" },
  { name: "Portal Run", biome: "Nether", players: ["Freddie", "Sebastian"], ping: "57ms" },
];

const inventory = {
  wood: 0,
  planks: 0,
  sticks: 0,
  craftingTable: 0,
  stone: 0,
  dirt: 0,
  coal: 0,
  iron: 0,
  gold: 0,
  redstone: 0,
  emerald: 0,
  diamond: 0,
  obsidian: 0,
  blazeRod: 0,
  eye: 0,
  sword: 0,
  pickaxe: 0,
  ironPickaxe: 0,
  diamondPickaxe: 0,
  torch: 0,
  furnace: 0,
  boat: 0,
  ice: 0,
  lavaBucket: 0,
  goldTools: 0,
  bones: 0,
  seeds: 0,
  fish: 0,
  rawFood: 0,
  cookedFood: 0,
  leather: 0,
  saddle: 0,
  driedGhast: 0,
  house: 0,
  adriTool: 0,
  wings: 0,
};

const player = {
  x: 2,
  y: 7,
  health: 200,
  hunger: 10,
  color: "#4fb7ff",
  facing: "right",
  justJumped: false,
};

const characters = [
  { name: "Adam", dimension: "overworld", x: 6, y: 7, color: "#44bd32", hair: "#3c2a1e", line: "Adam: The realm is huge now. Dig deep for obsidian and secrets." },
  { name: "Reggie", dimension: "overworld", x: 15, y: 7, color: "#b77038", hair: "#8e552c", line: "Reggie: Bring me 5 ores and I can craft you a pickaxe." },
  { name: "Julian", dimension: "overworld", x: 31, y: 7, color: "#3b8edb", hair: "#6b4a2f", line: "Julian: The mineshaft is underground. That is where a sword is waiting." },
  { name: "Raya", dimension: "overworld", x: 46, y: 7, color: "#d68635", hair: "#24201c", line: "Raya: Collect 6 wood and 4 stone, then talk to me. I can make a house." },
  { name: "Freddie", dimension: "overworld", x: 58, y: 7, color: "#5b4bd6", hair: "#403275", line: "Freddie: Bring me 4 obsidian from the deep, and I will open the Nether." },
  { name: "Sebastian", dimension: "overworld", x: 68, y: 7, color: "#b83bd6", hair: "#53235f", line: "Sebastian: Craft an Eye of Ender, use it, then seek the stronghold." },
  { name: "Adri", dimension: "overworld", x: 12, y: 24, color: "#171615", hair: "#f8f2df", line: "Adri: You found me. Help me beat 3 zombies and I will reward you." },
];

const structures = {
  overworld: [
    { type: "mineshaft", x: 29, y: 17, used: false },
    { type: "village", x: 43, y: 5, used: false },
    { type: "stronghold", x: 66, y: 20, used: false },
  ],
  nether: [
    { type: "portal", x: 4, y: 7, used: false },
    { type: "fortress", x: 34, y: 8, used: false },
    { type: "bastion", x: 66, y: 8, used: false },
  ],
  end: [
    { type: "portal", x: 4, y: 7, used: false },
    { type: "endCity", x: 31, y: 5, used: false },
  ],
};

let mobs = {
  overworld: [
    { type: "zombie", x: 10, y: 24, alive: true },
    { type: "zombie", x: 14, y: 24, alive: true },
    { type: "zombie", x: 17, y: 24, alive: true },
    { type: "skeleton", x: 26, y: 7, alive: true, nightOnly: true },
    { type: "enderman", x: 43, y: 7, alive: true, nightOnly: true },
  ],
  nether: [
    { type: "blaze", x: 37, y: 7, alive: true },
    { type: "hoglin", x: 15, y: 7, alive: true },
    { type: "piglin", x: 23, y: 7, alive: true },
    { type: "zombified piglin", x: 29, y: 7, alive: true, angry: false },
    { type: "ghast", x: 45, y: 4, alive: true, cooldown: 1 },
    { type: "wither skeleton", x: 70, y: 7, alive: true },
    { type: "piglin", x: 68, y: 7, alive: true },
    { type: "piglin", x: 72, y: 7, alive: true },
  ],
  end: [
    { type: "dragon", x: 20, y: 6, alive: true, hp: 3 },
    { type: "enderman", x: 12, y: 8, alive: true },
    { type: "enderman", x: 32, y: 8, alive: true },
    { type: "enderman", x: 51, y: 8, alive: true },
  ],
};

let fireballs = [];
let animals = [
  { type: "wolf", x: 28, y: 7 },
  { type: "cat", x: 31, y: 7 },
  { type: "fox", x: 35, y: 7 },
  { type: "camel", x: 53, y: 7 },
  { type: "panda", x: 86, y: 7 },
  { type: "frog", x: 118, y: 7 },
  { type: "penguin", x: 148, y: 7 },
  { type: "crab", x: 168, y: 7 },
  { type: "turtle", x: 188, y: 7 },
  { type: "mooshroom", x: 220, y: 7 },
  { type: "horse", x: 248, y: 7 },
  { type: "parrot", x: 282, y: 7 },
];

const recipes = {
  eye: {
    label: "Eye",
    cost: { blazeRod: 1, emerald: 1 },
    make: () => {
      inventory.eye += 1;
      say("Crafted an Eye of Ender. Use it in the overworld to locate the stronghold.");
    },
  },
};

function say(text) {
  dialogue.textContent = text;
}

function makeWorlds() {
  worldSeed = Math.floor(Math.random() * 1000000);
  cycleStart = Date.now();
  daysPlayed = 0;
  lastNightState = false;
  pondAnimals = [];
  biomeSegments = makeBiomeSegments(worldCols);
  structures.overworld = makeOverworldStructures();
  resetOverworldMobs();
  worlds = {
    overworld: makeOverworld(),
    nether: makeNether(),
    end: makeEnd(),
    house: makeVillageHouse(),
  };
  dimension = "overworld";
  world = worlds.overworld;
  setRandomSpawn();
  animals = makeWorldAnimals();
  animals.push(...pondAnimals);
}

function makeOverworld() {
  const map = Array.from({ length: worldRows }, (_, y) =>
    Array.from({ length: worldCols }, (_, x) => generateOverworldTile(x, y)),
  );

  for (let x = 3; x < map[0].length - 3; x += 1) {
    const biome = getOverworldBiome(x);
    if (["forest", "jungle", "swamp", "savannah", "mushroom island"].includes(biome) && seededChance(x, 3, biome === "jungle" ? 0.2 : 0.12)) {
      addTree(map, x);
    }
  }
  structures.overworld
    .filter((structure) => structure.type === "mineshaft")
    .forEach((structure) => carveRoom(map, structure.x - 2, structure.y - 2, 9, 4));
  for (let x = 12; x < map[0].length - 14; x += 18) {
    if (seededChance(x, 303, 0.42)) {
      const y = 14 + Math.floor(seededRandom(x, 304) * 10);
      carveRoom(map, x, y, 8 + Math.floor(seededRandom(x, 305) * 8), 3 + Math.floor(seededRandom(x, 306) * 3));
    }
  }
  for (let x = 10; x < map[0].length - 8; x += 31) {
    if (seededChance(x, 909, 0.38)) addPond(map, x, 8 + Math.floor(seededRandom(x, 910) * 3));
  }
  return map;
}

function addPond(map, startX, surfaceY) {
  const width = 5 + Math.floor(seededRandom(startX, 911) * 6);
  for (let y = surfaceY; y < Math.min(map.length, surfaceY + 3); y += 1) {
    for (let x = startX; x < Math.min(map[0].length, startX + width); x += 1) {
      map[y][x] = "water";
    }
  }
  pondAnimals.push({ type: "fish", x: startX + Math.floor(width / 2), y: surfaceY });
}

function makeBiomeSegments(width) {
  const pool = ["forest", "desert", "jungle", "snowy", "beach", "swamp", "sea", "savannah"];
  const segments = [];
  let x = 0;
  while (x < width + 120) {
    let biome = pool[Math.floor(seededRandom(x, 99) * pool.length)];
    if (biome === "sea" && seededChance(x, 101, 0.05)) biome = "mushroom island";
    const length = 56 + Math.floor(seededRandom(x, 77) * 68);
    segments.push({ start: x, end: x + length, biome });
    x += length;
  }
  return segments;
}

function seededRandom(x, y = 0) {
  const n = Math.sin((x * 127.1 + y * 311.7 + worldSeed) * 0.0174533) * 43758.5453;
  return n - Math.floor(n);
}

function seededChance(x, y, chance) {
  return seededRandom(x, y) < chance;
}

function makeOverworldStructures() {
  const placed = [];
  biomeSegments.forEach((segment, index) => {
    const mid = Math.floor((segment.start + segment.end) / 2);
    if (segment.biome !== "sea" && seededChance(mid, 11, 0.28)) {
      placed.push({ type: "village", x: mid, y: 5, used: false, looted: false });
    }
    if (!["sea", "beach"].includes(segment.biome) && seededChance(mid, 17, 0.22)) {
      placed.push({ type: "mineshaft", x: mid + 10, y: 17, used: false });
    }
    if (index > 1 && segment.biome !== "sea" && seededChance(mid, 23, 0.16)) {
      placed.push({ type: "ruinedPortal", x: mid - 8, y: 5, used: false });
    }
  });
  placed.push({ type: "stronghold", x: Math.max(90, worldCols - 18), y: 20, used: false });
  return placed.filter((structure) => structure.x > 4 && structure.x < worldCols - 6);
}

function makeWorldAnimals() {
  const byBiome = {
    forest: ["fox", "horse", "cow"],
    desert: ["camel", "cow"],
    jungle: ["panda", "parrot"],
    snowy: ["penguin"],
    beach: ["crab", "turtle"],
    swamp: ["frog"],
    sea: ["turtle", "crab"],
    savannah: ["horse", "camel", "cat", "cow"],
    "mushroom island": ["mooshroom"],
  };
  const generated = biomeSegments.flatMap((segment) => {
    const animalsForBiome = byBiome[segment.biome] || ["fox"];
    if (seededChance(segment.start, 61, 0.35)) return [];
    const x = segment.start + 8 + Math.floor(seededRandom(segment.start, 62) * Math.max(12, segment.end - segment.start - 16));
    const chosen = animalsForBiome[Math.floor(seededRandom(segment.start, 63) * animalsForBiome.length)];
    const extras = seededChance(segment.start, 64, 0.18) ? [{ type: "wolf", x: Math.max(3, x - 5), y: 7 }] : [];
    return [{ type: chosen, x, y: 7 }, ...extras];
  });
  return [
    ...generated,
    { type: "wolf", x: player.x + 7, y: 7 },
    { type: "cat", x: player.x + 11, y: 7 },
    { type: "parrot", x: player.x + 15, y: 7 },
    { type: "cow", x: player.x + 19, y: 7 },
  ];
}

function resetOverworldMobs() {
  mobs.overworld = [
    { type: "zombie", x: 10 + Math.floor(seededRandom(1, 1) * 35), y: 24, alive: true },
    { type: "zombie", x: 45 + Math.floor(seededRandom(2, 1) * 45), y: 24, alive: true },
    { type: "zombie", x: 90 + Math.floor(seededRandom(3, 1) * 45), y: 24, alive: true },
    { type: "skeleton", x: 26 + Math.floor(seededRandom(4, 1) * 90), y: 7, alive: true, nightOnly: true },
    { type: "enderman", x: 43 + Math.floor(seededRandom(5, 1) * 100), y: 7, alive: true, nightOnly: true },
  ];
}

function setRandomSpawn() {
  const candidates = biomeSegments.filter((segment) => !["sea", "mushroom island"].includes(segment.biome));
  const segment = candidates[Math.floor(seededRandom(8, 8) * candidates.length)] || biomeSegments[0];
  player.x = Math.max(2, Math.min(worldCols - 5, segment.start + 4 + Math.floor(seededRandom(9, 9) * Math.max(8, segment.end - segment.start - 8))));
  player.y = 7;
}

function makeNether() {
  return Array.from({ length: 22 }, (_, y) =>
    Array.from({ length: 86 }, (_, x) => generateNetherTile(x, y)),
  );
}

function generateOverworldTile(x, y) {
  const biome = getOverworldBiome(x);
  if (y < 8) return "air";
  if (y === 8) {
    if (biome === "sea") return "water";
    if (biome === "mushroom island") return "mycelium";
    if (biome === "swamp") return "swampGrass";
    if (biome === "desert" || biome === "beach") return "sand";
    if (biome === "snowy") return "snow";
    if (biome === "jungle") return "jungleGrass";
    return "grass";
  }
  if (biome === "sea" && y < 12) return "water";
  if (y < 12) {
    if (biome === "desert" || biome === "beach") return "sand";
    if (biome === "mushroom island") return (x + y) % 5 === 0 ? "mycelium" : "dirt";
    return (x + y) % 8 === 0 ? "stone" : "dirt";
  }

  const oreRoll = (x * 11 + y * 17) % 47;
  if (y > 25 && oreRoll < 3) return "obsidian";
  if (oreRoll === 5) return "diamond";
  if (oreRoll === 8) return "emerald";
  if (oreRoll === 12) return "redstone";
  if (oreRoll === 16) return "gold";
  if (oreRoll === 20 || oreRoll === 24) return "iron";
  if (oreRoll === 28 || oreRoll === 32 || oreRoll === 36) return "coal";
  return "stone";
}

function generateNetherTile(x, y) {
  const biome = getNetherBiome(x);
  if (y < 8) return "air";
  if (y === 10 && biome === "lava pools" && x % 11 < 4) return "lava";
  if (y === 8 && biome === "sand valley" && seededChance(x, 212, 0.07)) return "driedGhastBlock";
  if (biome === "sand valley") return y < 14 ? "soulSand" : ((x + y) % 7 === 0 ? "quartz" : "soulSand");
  if (biome === "blue forest") return y < 14 ? "warpedNylium" : ((x + y) % 7 === 0 ? "quartz" : "netherrack");
  if (biome === "red forest") return y < 14 ? "crimsonNylium" : ((x + y) % 7 === 0 ? "quartz" : "netherrack");
  if (y < 14) return (x * 7 + y * 5) % 9 === 0 ? "quartz" : "netherrack";
  return (x + y) % 6 === 0 ? "quartz" : "netherrack";
}

function makeEnd() {
  return Array.from({ length: 18 }, (_, y) =>
    Array.from({ length: 64 }, (_, x) => {
      if (y < 8) return "air";
      const island = Math.abs(x - 9) < 12 || Math.abs(x - 32) < 13 || Math.abs(x - 53) < 10;
      if (!island) return "air";
      return "endstone";
    }),
  );
}

function makeBuildWorld() {
  return Array.from({ length: 16 }, (_, y) =>
    Array.from({ length: 90 }, () => {
      if (y < 10) return "air";
      if (y === 10) return "grass";
      return "dirt";
    }),
  );
}

function makeVillageHouse() {
  return Array.from({ length: 14 }, (_, y) =>
    Array.from({ length: 24 }, (_, x) => {
      if (y === 0 || y === 13 || x === 0 || x === 23) return "wood";
      if (y === 10) return "planks";
      if (y > 10) return "dirt";
      return "air";
    }),
  );
}

function getOverworldBiome(x) {
  return biomeSegments.find((segment) => x >= segment.start && x < segment.end)?.biome || "forest";
}

function getNetherBiome(x) {
  const biomes = ["wastes", "sand valley", "blue forest", "red forest", "lava pools"];
  return biomes[Math.floor(x / 36) % biomes.length];
}

function carveRoom(map, startX, startY, width, height) {
  for (let y = startY; y < startY + height; y += 1) {
    for (let x = startX; x < startX + width; x += 1) {
      if (map[y] && map[y][x]) map[y][x] = "air";
    }
  }
}

function addTree(map, x) {
  map[7][x] = "wood";
  map[6][x] = "wood";
  map[5][x - 1] = "leaves";
  map[5][x] = "leaves";
  map[5][x + 1] = "leaves";
  map[4][x] = "leaves";
}

function extendWorldIfNeeded() {
  if (dimension !== "overworld" && dimension !== "nether") return;
  if (player.x < world[0].length - 14) return;

  const startX = world[0].length;
  if (dimension === "overworld") extendBiomeSegments(startX + 80);
  const generator = dimension === "overworld" ? generateOverworldTile : generateNetherTile;
  world.forEach((row, y) => {
    for (let x = startX; x < startX + 40; x += 1) {
      row.push(generator(x, y));
    }
  });

  if (dimension === "overworld") {
    [startX + 8, startX + 24].forEach((x) => {
      if (["forest", "jungle", "swamp", "savannah", "mushroom island"].includes(getOverworldBiome(x))) addTree(world, x);
    });
    animals.push(makeAnimalForBiome(startX + 18));
    if (seededChance(startX, 44, 0.14)) structures.overworld.push({ type: "ruinedPortal", x: startX + 20, y: 5, used: false });
    say("The Overworld repeats into new land.");
  } else {
    structures.nether.push({ type: "bastion", x: startX + 18, y: 8, used: false });
    mobs.nether.push(
      { type: "hoglin", x: startX + 7, y: 7, alive: true },
      { type: "piglin", x: startX + 14, y: 7, alive: true },
      { type: "zombified piglin", x: startX + 22, y: 7, alive: true, angry: false },
      { type: "ghast", x: startX + 30, y: 4, alive: true, cooldown: 2 },
    );
    say("The Nether keeps repeating into another dangerous stretch.");
  }
}

function extendBiomeSegments(targetX) {
  while (biomeSegments[biomeSegments.length - 1]?.end < targetX) {
    const lastEnd = biomeSegments[biomeSegments.length - 1]?.end || 0;
    const pool = ["forest", "desert", "jungle", "snowy", "beach", "swamp", "sea", "savannah"];
    let biome = pool[Math.floor(seededRandom(lastEnd, 99) * pool.length)];
    if (biome === "sea" && seededChance(lastEnd, 101, 0.05)) biome = "mushroom island";
    const length = 56 + Math.floor(seededRandom(lastEnd, 77) * 68);
    biomeSegments.push({ start: lastEnd, end: lastEnd + length, biome });
  }
}

function makeAnimalForBiome(x) {
  const animalByBiome = {
    forest: "fox",
    desert: "camel",
    jungle: "panda",
    snowy: "penguin",
    beach: "crab",
    swamp: "frog",
    sea: "turtle",
    savannah: "horse",
    "mushroom island": "mooshroom",
  };
  return { type: animalByBiome[getOverworldBiome(x)], x, y: 7 };
}

function tileColor(type) {
  const colors = {
    air: "#7ec0ee",
    grass: "#4b9e35",
    jungleGrass: "#1f8f39",
    swampGrass: "#3c7f44",
    mycelium: "#8d7495",
    water: "#2d7bc4",
    sand: "#d8c879",
    snow: "#edf7ff",
    dirt: "#744527",
    stone: "#696b68",
    coal: "#252525",
    iron: "#d8b18b",
    gold: "#f1c232",
    redstone: "#d33b2f",
    emerald: "#26c46d",
    diamond: "#35d5d1",
    obsidian: "#22133f",
    wood: "#7b4a28",
    planks: "#b77a3e",
    leaves: "#246f2e",
    torch: "#ffd35a",
    netherrack: "#8f2e26",
    soulSand: "#82604a",
    crimsonNylium: "#7f1735",
    warpedNylium: "#188b88",
    lava: "#ff6a1f",
    quartz: "#f2e2cf",
    driedGhastBlock: "#d8c8ae",
    driedGhast: "#d8c8ae",
    ice: "#9de7ff",
    endstone: "#d8d08f",
  };
  return colors[type] || colors.air;
}

function updateCamera() {
  const maxX = Math.max(0, world[0].length - viewCols);
  const maxY = Math.max(0, world.length - viewRows);
  cameraX = Math.max(0, Math.min(maxX, player.x - Math.floor(viewCols / 2)));
  cameraY = Math.max(0, Math.min(maxY, player.y - Math.floor(viewRows / 2)));
}

function toScreenX(x) {
  return (x - cameraX) * tile;
}

function toScreenY(y) {
  return (y - cameraY) * tile;
}

function roundedRect(x, y, width, height, radius = 5) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
}

function drawBlock(x, y, type) {
  if (type === "air") return;

  const px = toScreenX(x);
  const py = toScreenY(y);
  if (px < -tile || px > canvas.width || py < -tile || py > canvas.height) return;

  ctx.fillStyle = tileColor(type);
  roundedRect(px + 1, py + 1, tile - 2, tile - 2, 4);
  ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
  roundedRect(px + 4, py + 4, tile - 10, 6, 3);
  ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
  roundedRect(px + tile - 7, py + 7, 4, tile - 12, 2);
  roundedRect(px + 5, py + tile - 7, tile - 10, 4, 2);

  if (oreTypes.has(type) || type === "quartz") {
    const sparkle = {
      coal: "#111",
      iron: "#f0c79d",
      gold: "#ffe36e",
      redstone: "#ff5a4f",
      emerald: "#65f09a",
      diamond: "#9df4ff",
      obsidian: "#5a3a91",
      quartz: "#fff8ef",
    };
    ctx.fillStyle = sparkle[type] || "#f8ffff";
    roundedRect(px + 6, py + 7, 8, 8, 3);
    roundedRect(px + 18, py + 13, 9, 9, 3);
    roundedRect(px + 11, py + 22, 6, 5, 2);
  }

  if (type === "driedGhastBlock") {
    ctx.fillStyle = "#efe2c8";
    roundedRect(px + 6, py + 7, 20, 18, 6);
    ctx.fillStyle = "#6f5d52";
    roundedRect(px + 10, py + 13, 4, 4, 2);
    roundedRect(px + 18, py + 13, 4, 4, 2);
    roundedRect(px + 12, py + 21, 8, 3, 2);
  }

  if (type === "lava") {
    ctx.fillStyle = "#ffd35a";
    roundedRect(px + 5, py + 12, 8, 6, 3);
    roundedRect(px + 18, py + 7, 9, 7, 3);
  }

  if (type === "torch") {
    ctx.fillStyle = "#5a351f";
    roundedRect(px + 13, py + 8, 6, 18, 2);
    ctx.fillStyle = "#ffd35a";
    roundedRect(px + 10, py + 3, 12, 10, 5);
  }

  if (type === "water") {
    ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
    roundedRect(px + 4, py + 10, tile - 8, 5, 3);
    roundedRect(px + 10, py + 20, tile - 14, 4, 2);
  }
}

function drawCharacter(entity, label) {
  const px = toScreenX(entity.x) + 4;
  const py = toScreenY(entity.y) - 20;
  if (px < -tile || px > canvas.width + tile || py < -tile || py > canvas.height + tile) return;

  ctx.fillStyle = entity.color;
  roundedRect(px + 2, py + 28, 20, 24, 5);
  if (entity.armor === "iron") {
    ctx.fillStyle = "#cbd4d8";
    roundedRect(px, py + 25, 24, 29, 5);
    ctx.fillStyle = "#8d9aa0";
    roundedRect(px + 4, py + 31, 16, 5, 2);
  }
  ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
  roundedRect(px + 6, py + 31, 4, 18, 2);
  ctx.fillStyle = "#c9905d";
  roundedRect(px + 1, py + 6, 22, 22, 6);
  ctx.fillStyle = entity.hair || "#3c2a1e";
  roundedRect(px + 1, py + 5, 22, 8, 5);
  ctx.fillStyle = "#111";
  roundedRect(px + 6, py + 16, 4, 4, 2);
  roundedRect(px + 15, py + 16, 4, 4, 2);
  ctx.fillStyle = "#7a3f36";
  roundedRect(px + 9, py + 23, 7, 2, 1);
  ctx.fillStyle = "#080807";
  roundedRect(px + 5, py + 52, 6, 10, 2);
  roundedRect(px + 16, py + 52, 6, 10, 2);
  ctx.fillStyle = "#d8c879";
  roundedRect(px - 2, py + 33, 5, 12, 2);
  roundedRect(px + 21, py + 33, 5, 12, 2);

  ctx.font = "14px Impact, Arial";
  ctx.textAlign = "center";
  ctx.fillStyle = "#080807";
  ctx.fillText(label, toScreenX(entity.x) + 18, py + 1);
  ctx.fillStyle = "#f8f2df";
  ctx.fillText(label, toScreenX(entity.x) + 16, py - 1);
}

function drawStructure(structure) {
  const px = toScreenX(structure.x);
  const py = toScreenY(structure.y);
  if (px < -tile * 4 || px > canvas.width + tile * 4 || py < -tile * 4 || py > canvas.height + tile * 4) return;

  if (structure.type === "mineshaft") {
    ctx.fillStyle = "#5a351f";
    ctx.fillRect(px, py, tile * 5, tile * 2);
    ctx.fillStyle = "#d6b071";
    ctx.fillRect(px + 14, py + 14, tile * 4, 8);
    labelAt("Mineshaft", structure.x + 2, structure.y);
  }

  if (structure.type === "village") {
    ctx.fillStyle = "#b77a3e";
    roundedRect(px, py + tile, tile * 2, tile * 2, 4);
    roundedRect(px + tile * 3, py + tile, tile * 2, tile * 2, 4);
    ctx.fillStyle = "#9de7ff";
    roundedRect(px + 10, py + tile + 12, 13, 13, 2);
    roundedRect(px + tile * 4 + 5, py + tile + 12, 13, 13, 2);
    ctx.fillStyle = "#4f2e1b";
    roundedRect(px + tile + 6, py + tile + 26, 14, 34, 3);
    ctx.fillStyle = "#7b4a28";
    ctx.beginPath();
    ctx.moveTo(px - 4, py + tile + 4);
    ctx.lineTo(px + tile, py);
    ctx.lineTo(px + tile * 2 + 4, py + tile + 4);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(px + tile * 3 - 4, py + tile + 4);
    ctx.lineTo(px + tile * 4, py);
    ctx.lineTo(px + tile * 5 + 4, py + tile + 4);
    ctx.fill();
    labelAt("Village", structure.x + 2, structure.y);
  }

  if (structure.type === "ruinedPortal") {
    ctx.fillStyle = "#22133f";
    roundedRect(px, py + tile, tile, tile * 3, 4);
    roundedRect(px + tile * 2, py, tile, tile * 4, 4);
    roundedRect(px + tile, py, tile, tile, 4);
    ctx.fillStyle = "#b83bd6";
    roundedRect(px + tile + 6, py + tile + 8, 12, tile * 2, 5);
    ctx.fillStyle = "#f1c232";
    roundedRect(px + tile * 3 + 8, py + tile * 2, 18, 18, 4);
    labelAt("Ruined Portal", structure.x + 2, structure.y);
  }

  if (structure.type === "bed") {
    ctx.fillStyle = "#d33b2f";
    roundedRect(px, py + 14, tile * 2, 18, 4);
    ctx.fillStyle = "#f8f2df";
    roundedRect(px + 4, py + 17, 16, 12, 3);
    labelAt("Bed", structure.x, structure.y);
  }

  if (structure.type === "couch") {
    ctx.fillStyle = "#5b4bd6";
    roundedRect(px, py + 12, tile * 2, 20, 7);
    ctx.fillStyle = "#403275";
    roundedRect(px + 4, py + 2, tile * 2 - 8, 15, 6);
    ctx.fillStyle = "#d8c879";
    roundedRect(px + 8, py + 18, 8, 8, 3);
    labelAt("Couch", structure.x, structure.y);
  }

  if (structure.type === "chest") {
    ctx.fillStyle = "#b77a3e";
    roundedRect(px, py + 9, tile, 22, 4);
    ctx.fillStyle = "#f1c232";
    roundedRect(px + 12, py + 16, 8, 7, 2);
    labelAt("Chest", structure.x, structure.y);
  }

  if (structure.type === "door") {
    ctx.fillStyle = "#7b4a28";
    roundedRect(px, py - 14, 22, 46, 4);
    ctx.fillStyle = "#f1c232";
    roundedRect(px + 15, py + 8, 4, 4, 2);
    labelAt("Exit", structure.x, structure.y);
  }


  if (structure.type === "stronghold") {
    ctx.fillStyle = strongholdRevealed ? "#294f3f" : "#1c1c1c";
    ctx.fillRect(px, py, tile * 5, tile * 3);
    ctx.fillStyle = "#66d483";
    ctx.fillRect(px + 44, py + 28, tile, tile);
    labelAt(strongholdRevealed ? "Stronghold" : "???", structure.x + 2, structure.y);
  }

  if (structure.type === "fortress") {
    ctx.fillStyle = "#3b1412";
    ctx.fillRect(px, py, tile * 6, tile * 3);
    ctx.fillStyle = "#8f2e26";
    ctx.fillRect(px + 16, py - 16, tile * 5, tile);
    labelAt("Fortress", structure.x + 3, structure.y);
  }

  if (structure.type === "bastion") {
    ctx.fillStyle = "#1f1711";
    ctx.fillRect(px, py, tile * 7, tile * 3);
    ctx.fillStyle = "#b7833f";
    ctx.fillRect(px + tile, py + tile, tile * 5, tile);
    labelAt("Bastion", structure.x + 3, structure.y);
  }

  if (structure.type === "portal") {
    ctx.fillStyle = "#22133f";
    ctx.fillRect(px, py, tile * 2, tile * 3);
    ctx.fillStyle = "#b83bd6";
    ctx.fillRect(px + 10, py + 10, tile + 12, tile * 2);
    labelAt("End Spawn", structure.x + 1, structure.y);
  }

  if (structure.type === "endCity") {
    ctx.fillStyle = "#6d4aa0";
    ctx.fillRect(px, py, tile * 5, tile * 4);
    ctx.fillStyle = "#b692e6";
    ctx.fillRect(px + tile, py - tile, tile * 3, tile);
    ctx.fillRect(px + tile * 2, py - tile * 2, tile, tile);
    labelAt("End City", structure.x + 2, structure.y);
  }
}

function drawHouse() {
  if (!houseBuilt || dimension !== "overworld") return;
  const x = 44;
  const y = 5;
  ctx.fillStyle = "#7b4a28";
  ctx.fillRect(toScreenX(x), toScreenY(y), tile * 5, tile * 3);
  ctx.fillStyle = "#b77a3e";
  ctx.fillRect(toScreenX(x + 1), toScreenY(y + 1), tile, tile);
  ctx.fillStyle = "#9de7ff";
  ctx.fillRect(toScreenX(x + 3), toScreenY(y + 1), tile, tile);
  ctx.fillStyle = "#5a2d1a";
  ctx.fillRect(toScreenX(x - 1), toScreenY(y - 1), tile * 7, tile);
}

function drawMob(mob) {
  if (!mob.alive || (mob.nightOnly && !isNight())) return;
  const px = toScreenX(mob.x) + 4;
  const attackBob = mob.attackFrame ? Math.sin(mob.attackFrame) * 5 : 0;
  const py = toScreenY(mob.y) - 16 - attackBob;
  if (px < -tile || px > canvas.width + tile || py < -tile || py > canvas.height + tile) return;

  const colors = {
    zombie: "#3f9c2f",
    skeleton: "#d8d8d8",
    enderman: "#050308",
    blaze: "#f1a42d",
    dragon: "#16101f",
    hoglin: "#8d4d42",
    piglin: "#cf8f78",
    "zombified piglin": mob.angry ? "#96c069" : "#8fb58b",
    ghast: "#f7f1e8",
    "wither skeleton": "#202020",
    player: "#8f8f8f",
    wemmbu: "#7b2bd6",
  };
  ctx.fillStyle = colors[mob.type];
  const width = mob.type === "dragon" ? 90 : mob.type === "ghast" ? 46 : mob.type === "hoglin" ? 34 : 24;
  const height = mob.type === "dragon" ? 48 : mob.type === "enderman" ? 60 : mob.type === "ghast" ? 36 : 42;
  roundedRect(px, py, width, height, mob.type === "dragon" || mob.type === "ghast" ? 12 : 5);
  ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
  roundedRect(px + 5, py + 5, Math.max(8, width - 16), 5, 2);
  ctx.fillStyle = mob.type === "dragon" || mob.type === "enderman" ? "#b83bd6" : "#111";
  roundedRect(px + 7, py + 12, 5, 5, 2);
  roundedRect(px + 16, py + 12, 5, 5, 2);
  ctx.fillStyle = "#080807";
  if (mob.type !== "ghast" && mob.type !== "dragon") {
    roundedRect(px + 5, py + height - 8, 6, 10, 2);
    roundedRect(px + width - 11, py + height - 8, 6, 10, 2);
  }
  if (mob.type === "dragon") {
    ctx.fillStyle = "#b83bd6";
    ctx.beginPath();
    ctx.moveTo(px + 22, py + 4);
    ctx.lineTo(px - 16, py + 22);
    ctx.lineTo(px + 22, py + 27);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(px + 66, py + 4);
    ctx.lineTo(px + 110, py + 22);
    ctx.lineTo(px + 66, py + 27);
    ctx.fill();
    ctx.fillStyle = "#f8f2df";
    roundedRect(px + 35, py + 30, 20, 4, 2);
  }
  if (mob.type === "ghast") {
    ctx.fillStyle = "#d8d8d8";
    for (let i = 0; i < 4; i += 1) roundedRect(px + 7 + i * 9, py + 32, 4, 12, 2);
  }
  if (mob.type === "blaze") {
    ctx.fillStyle = "#ffd35a";
    roundedRect(px - 4, py + 10, 7, 22, 3);
    roundedRect(px + width + 1, py + 10, 7, 22, 3);
    ctx.fillStyle = "#df3b24";
    roundedRect(px + 9, py + 28, 8, 8, 4);
  }
  if (mob.type === "hoglin") {
    ctx.fillStyle = "#f1d6bd";
    roundedRect(px - 3, py + 15, 7, 5, 2);
    roundedRect(px + width - 2, py + 15, 7, 5, 2);
    ctx.fillStyle = "#5b2f2a";
    roundedRect(px + 10, py + 24, 14, 5, 3);
  }
  if (mob.type === "piglin" || mob.type === "zombified piglin") {
    ctx.fillStyle = "#6b3b2c";
    roundedRect(px - 3, py + 12, 5, 18, 2);
    roundedRect(px + width - 2, py + 12, 5, 18, 2);
    ctx.fillStyle = "#f1c232";
    roundedRect(px + 8, py + 28, 8, 6, 2);
  }
  if (mob.type === "skeleton" || mob.type === "wither skeleton") {
    ctx.fillStyle = mob.type === "skeleton" ? "#f8f2df" : "#555";
    roundedRect(px - 4, py + 16, 4, 18, 2);
    roundedRect(px + width, py + 16, 4, 18, 2);
    roundedRect(px + 8, py + 25, 8, 3, 2);
  }
  if (mob.type === "zombie") {
    ctx.fillStyle = "#315f2a";
    roundedRect(px - 4, py + 16, 5, 16, 2);
    roundedRect(px + width - 1, py + 16, 5, 16, 2);
    ctx.fillStyle = "#274f89";
    roundedRect(px + 5, py + 30, 14, 8, 3);
  }
  if (mob.type === "enderman") {
    ctx.fillStyle = "#b83bd6";
    roundedRect(px + 6, py + 20, 14, 3, 2);
    ctx.fillStyle = "#050308";
    roundedRect(px - 3, py + 25, 4, 28, 2);
    roundedRect(px + width - 1, py + 25, 4, 28, 2);
  }
  labelAt(mob.type, mob.x + (mob.type === "dragon" ? 1 : 0), mob.y - 1);
}

function drawFireball(fireball) {
  const px = toScreenX(fireball.x);
  const py = toScreenY(fireball.y);
  if (px < -tile || px > canvas.width + tile || py < -tile || py > canvas.height + tile) return;
  ctx.fillStyle = "#ffdf55";
  ctx.fillRect(px + 8, py + 8, 16, 16);
  ctx.fillStyle = "#df3b24";
  ctx.fillRect(px + 13, py + 13, 10, 10);
}

function drawAnimal(animal) {
  if (dimension !== "overworld") return;
  const px = toScreenX(animal.x) + 6;
  const py = toScreenY(animal.y) + 4;
  if (px < -tile || px > canvas.width + tile || py < -tile || py > canvas.height + tile) return;
  const colors = {
    fox: "#d36b2d",
    wolf: "#b8b8ad",
    cat: "#d99a56",
    cow: "#9a6b4c",
    fish: "#e38d4f",
    fish: "#e38d4f",
    cow: "#9a6b4c",
    camel: "#c99a58",
    panda: "#f6f0df",
    penguin: "#232323",
    crab: "#d84a35",
    frog: "#55a84f",
    turtle: "#3d8f66",
    mooshroom: "#d84545",
    horse: "#8b5631",
    parrot: "#2f9ad6",
  };
  ctx.fillStyle = colors[animal.type];
  roundedRect(px, py, 24, 16, 7);
  ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
  roundedRect(px + 5, py + 3, 12, 4, 2);
  ctx.fillStyle = animal.type === "panda" ? "#111" : "#fff";
  roundedRect(px + 5, py + 5, 4, 4, 2);
  ctx.fillStyle = "#111";
  roundedRect(px + 14, py + 5, 3, 3, 2);
  ctx.fillStyle = "#7a3f36";
  roundedRect(px + 9, py + 11, 7, 2, 1);
  ctx.fillStyle = colors[animal.type];
  roundedRect(px + 2, py + 14, 5, 7, 2);
  roundedRect(px + 17, py + 14, 5, 7, 2);
  ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
  roundedRect(px + 4, py + 20, 4, 3, 1);
  roundedRect(px + 18, py + 20, 4, 3, 1);
  if (animal.type === "camel") {
    ctx.fillStyle = colors[animal.type];
    roundedRect(px + 8, py - 5, 9, 8, 4);
  }
  if (animal.type === "crab") {
    ctx.fillStyle = "#f1d6bd";
    roundedRect(px - 4, py + 4, 5, 5, 2);
    roundedRect(px + 23, py + 4, 5, 5, 2);
  }
  if (animal.type === "penguin") {
    ctx.fillStyle = "#f8f2df";
    roundedRect(px + 8, py + 5, 8, 9, 4);
  }
  if (animal.type === "frog") {
    ctx.fillStyle = "#d6f2a3";
    roundedRect(px + 3, py - 2, 6, 6, 3);
    roundedRect(px + 15, py - 2, 6, 6, 3);
  }
  if (animal.type === "turtle") {
    ctx.fillStyle = "#245f41";
    roundedRect(px + 5, py + 3, 14, 12, 6);
    ctx.fillStyle = "#6fd090";
    roundedRect(px + 22, py + 6, 7, 7, 4);
  }
  if (animal.type === "mooshroom") {
    ctx.fillStyle = "#f8f2df";
    roundedRect(px + 4, py + 3, 5, 5, 2);
    roundedRect(px + 15, py + 8, 5, 5, 2);
    ctx.fillStyle = "#d33b2f";
    roundedRect(px + 8, py - 6, 8, 7, 3);
  }
  if (animal.type === "horse") {
    ctx.fillStyle = "#3c2a1e";
    roundedRect(px + 19, py - 2, 5, 14, 2);
    ctx.fillStyle = "#c9905d";
    roundedRect(px + 22, py + 3, 8, 8, 3);
  }
  if (animal.type === "cow") {
    ctx.fillStyle = "#f8f2df";
    roundedRect(px + 5, py + 3, 6, 6, 2);
    roundedRect(px + 15, py + 8, 6, 6, 2);
    ctx.fillStyle = "#f1d6bd";
    roundedRect(px + 22, py + 7, 8, 7, 3);
  }
  if (animal.type === "fish") {
    ctx.fillStyle = "#f1c232";
    roundedRect(px + 17, py + 6, 8, 5, 3);
    ctx.fillStyle = "#9de7ff";
    roundedRect(px + 5, py + 2, 10, 3, 2);
  }
  if (animal.type === "parrot") {
    ctx.fillStyle = "#f1c232";
    roundedRect(px + 17, py + 6, 7, 5, 2);
    ctx.fillStyle = "#d33b2f";
    roundedRect(px + 4, py - 4, 9, 8, 4);
  }
  labelAt(animal.type, animal.x, animal.y);
}

function labelAt(text, x, y) {
  ctx.font = "14px Impact, Arial";
  ctx.textAlign = "center";
  ctx.fillStyle = "#080807";
  ctx.fillText(text, toScreenX(x) + 18, toScreenY(y) + 1);
  ctx.fillStyle = "#f8f2df";
  ctx.fillText(text, toScreenX(x) + 16, toScreenY(y) - 1);
}

function drawPlayer() {
  const bob = actionPulse > 0 ? Math.sin(actionPulse) * 3 : 0;
  drawCharacter({ ...player, y: player.y + bob / tile, hair: "#143454" }, "You");
  drawHeldItem(bob);
  if (actionPulse > 0) actionPulse -= 1;
}

function drawHeldItem(bob = 0) {
  if (!selectedInventoryItem || inventory[selectedInventoryItem] < 1) return;
  const handOffset = player.facing === "right" ? 26 : -4;
  const px = toScreenX(player.x) + handOffset;
  const py = toScreenY(player.y) + 15 + bob;
  if (px < -tile || px > canvas.width + tile || py < -tile || py > canvas.height + tile) return;

  if (placeableItems.has(selectedInventoryItem)) {
    ctx.fillStyle = tileColor(selectedInventoryItem);
    roundedRect(px, py, 14, 14, 3);
    ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
    roundedRect(px + 3, py + 3, 8, 3, 2);
    return;
  }

  if (selectedInventoryItem.includes("Pickaxe") || selectedInventoryItem === "pickaxe" || selectedInventoryItem === "adriTool") {
    ctx.fillStyle = "#7b4a28";
    roundedRect(px + 5, py, 4, 22, 2);
    ctx.fillStyle = "#d8d8d8";
    roundedRect(px - 1, py, 16, 5, 2);
    return;
  }

  if (selectedInventoryItem === "sword") {
    ctx.fillStyle = "#d8d8d8";
    roundedRect(px + 5, py - 2, 5, 24, 2);
    ctx.fillStyle = "#7b4a28";
    roundedRect(px + 1, py + 16, 13, 5, 2);
    return;
  }

  ctx.fillStyle = "#f1c232";
  roundedRect(px, py, 13, 13, 6);
}

function drawWorld() {
  if (firstPersonMode && dimension !== "build") {
    drawFirstPersonWorld();
    return;
  }
  updateCamera();
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const colors = getBackgroundColors();
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, colors[0]);
  gradient.addColorStop(0.65, colors[1]);
  gradient.addColorStop(1, colors[2]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (dimension === "overworld") {
    ctx.fillStyle = isNight() ? "#f4f0bf" : "#ffe36e";
    ctx.fillRect(668, isNight() ? 56 : 28, 56, 56);
    ctx.fillStyle = "#eef6ff";
    ctx.fillRect(52, 56, 72, 20);
    ctx.fillRect(82, 36, 58, 40);
  }

  world.forEach((row, y) => row.forEach((type, x) => drawBlock(x, y, type)));
  if (buildMode) drawBuildScene();
  structures[dimension].forEach(drawStructure);
  if (dimension === "overworld") ghastPods.forEach(drawGhastPod);
  if (dimension === "challenge") challengeTraders.forEach((trader) => drawCharacter(trader, trader.name));
  drawHouse();
  characters
    .filter((character) => character.dimension === dimension && (character.name !== "Adri" || player.y > 18 || adriRewarded))
    .forEach((character) => drawCharacter(character, character.name));
  if (dimension === "server") serverActors.forEach(drawServerActor);
  animals.forEach(drawAnimal);
  mobs[dimension].forEach(drawMob);
  if (dimension === "nether" || activeServer === "Portal Run") fireballs.forEach(drawFireball);
  drawPlayer();
  drawOverlay();
}

function drawFirstPersonWorld() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const colors = getBackgroundColors();
  const horizon = canvas.height * 0.5;
  const gradient = ctx.createLinearGradient(0, 0, 0, horizon);
  gradient.addColorStop(0, colors[0]);
  gradient.addColorStop(1, colors[1]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, horizon);
  ctx.fillStyle = colors[2];
  ctx.fillRect(0, horizon, canvas.width, canvas.height - horizon);

  const dir = player.facing === "right" ? 1 : -1;
  for (let distance = 6; distance >= 1; distance -= 1) {
    drawFirstPersonTile(player.x + dir * distance, distance, horizon);
  }
  drawFirstPersonEntities(horizon, dir);
  drawFirstPersonHand();
  drawCrosshair();
  drawOverlay();
}

function drawFirstPersonTile(x, distance, horizon) {
  if (x < 0 || x >= world[0].length) return;
  const depth = 1 - distance / 7;
  const width = 160 + depth * 410;
  const height = 42 + depth * 78;
  const left = (canvas.width - width) / 2;
  const top = horizon + distance * 22;
  const floorType = world[player.y + 1]?.[x] || world[player.y]?.[x] || "air";
  ctx.fillStyle = tileColor(floorType);
  roundedRect(left, top, width, height, 8);
  ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
  roundedRect(left + 10, top + 8, Math.max(18, width - 42), 5, 3);

  const wallType = world[player.y]?.[x];
  if (blocking.has(wallType) && wallType !== "water") {
    ctx.fillStyle = tileColor(wallType);
    roundedRect(left + width * 0.18, top - height * 1.5, width * 0.64, height * 1.7, 8);
    ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
    roundedRect(left + width * 0.62, top - height * 1.35, width * 0.05, height * 1.35, 3);
  }
}

function drawFirstPersonEntities(horizon, dir) {
  const entities = [
    ...animals.filter((animal) => dimension === "overworld").map((animal) => ({ ...animal, kind: "animal" })),
    ...ghastPods.filter((pod) => dimension === "overworld").map((pod) => ({ ...pod, kind: "ghast", name: pod.happy ? "happy ghast" : "dried ghast" })),
    ...characters.filter((character) => character.dimension === dimension).map((character) => ({ ...character, kind: "character" })),
    ...(mobs[dimension] || []).filter((mob) => mob.alive && (!mob.nightOnly || isNight())).map((mob) => ({ ...mob, kind: "mob" })),
    ...(structures[dimension] || []).map((structure) => ({ ...structure, kind: "structure", name: structure.type })),
  ];

  entities
    .map((entity) => ({ entity, distance: (entity.x - player.x) * dir, side: entity.y - player.y }))
    .filter(({ distance, side }) => distance > 0 && distance <= 10 && Math.abs(side) <= 4)
    .sort((a, b) => b.distance - a.distance)
    .forEach(({ entity, distance, side }) => {
      const scale = 1.35 / distance;
      const x = canvas.width / 2 + side * 90 * scale;
      const y = horizon + 168 - distance * 6;
      if (entity.kind === "animal") drawFirstPersonAnimal(entity, x, y, scale);
      else if (entity.kind === "ghast") drawFirstPersonGhast(entity, x, y, scale);
      else if (entity.kind === "mob") drawFirstPersonMob(entity, x, y, scale);
      else if (entity.kind === "structure") drawFirstPersonStructure(entity, x, y, scale);
      else drawFirstPersonPerson(entity, x, y, scale);
    });
}

function updateGhastPods() {
  ghastPods.forEach((pod) => {
    if (!pod.happy && Date.now() >= pod.readyAt) pod.happy = true;
  });
}

function drawGhastPod(pod) {
  updateGhastPods();
  const px = toScreenX(pod.x) + 2;
  const py = toScreenY(pod.y) - 18;
  ctx.fillStyle = pod.happy ? "#f7f1e8" : "#d8c8ae";
  roundedRect(px, py, 30, 28, 9);
  ctx.fillStyle = pod.happy ? "#4fb7ff" : "#6f5d52";
  roundedRect(px + 7, py + 10, 5, 5, 2);
  roundedRect(px + 18, py + 10, 5, 5, 2);
  labelAt(pod.happy ? "Happy Ghast" : "Dried Ghast", pod.x, pod.y - 1);
}

function drawFirstPersonGhast(pod, x, y, scale) {
  updateGhastPods();
  ctx.save();
  ctx.translate(x, y - 30 * scale);
  ctx.scale(scale, scale);
  ctx.fillStyle = pod.happy ? "#f7f1e8" : "#d8c8ae";
  roundedRect(-52, -64, 104, 78, 18);
  ctx.fillStyle = pod.happy ? "#4fb7ff" : "#6f5d52";
  roundedRect(-25, -35, 12, 12, 5);
  roundedRect(13, -35, 12, 12, 5);
  ctx.fillStyle = pod.happy ? "#7a3f36" : "#6f5d52";
  roundedRect(-12, -10, 24, 5, 3);
  ctx.restore();
}

function drawFirstPersonPerson(entity, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = entity.color || "#4fb7ff";
  roundedRect(-20, -45, 40, 58, 8);
  ctx.fillStyle = "#c9905d";
  roundedRect(-18, -82, 36, 36, 10);
  ctx.fillStyle = entity.hair || "#3c2a1e";
  roundedRect(-18, -83, 36, 12, 6);
  ctx.fillStyle = "#111";
  roundedRect(-9, -68, 6, 6, 3);
  roundedRect(5, -68, 6, 6, 3);
  ctx.restore();
  ctx.font = "18px Impact, Arial";
  ctx.textAlign = "center";
  ctx.fillStyle = "#080807";
  ctx.fillText(entity.name || "Player", x + 2, y - 92 * scale + 2);
  ctx.fillStyle = "#f8f2df";
  ctx.fillText(entity.name || "Player", x, y - 92 * scale);
}

function drawFirstPersonMob(mob, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const colors = { zombie: "#3f9c2f", skeleton: "#d8d8d8", enderman: "#050308", hoglin: "#8d4d42", piglin: "#cf8f78", dragon: "#16101f" };
  ctx.fillStyle = colors[mob.type] || "#8f2e26";
  roundedRect(-28, -70, 56, 70, mob.type === "enderman" ? 4 : 10);
  ctx.fillStyle = mob.type === "enderman" || mob.type === "dragon" ? "#b83bd6" : "#111";
  roundedRect(-14, -48, 8, 8, 4);
  roundedRect(8, -48, 8, 8, 4);
  ctx.restore();
}

function drawFirstPersonStructure(structure, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = structure.type === "ruinedPortal" ? "#22133f" : structure.type === "village" ? "#b77a3e" : "#5a351f";
  roundedRect(-48, -80, 96, 80, 8);
  ctx.fillStyle = structure.type === "ruinedPortal" ? "#b83bd6" : "#7b4a28";
  roundedRect(-18, -46, 36, 46, 5);
  ctx.restore();
}

function drawFirstPersonAnimal(animal, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const colors = {
    wolf: "#b8b8ad",
    cat: "#d99a56",
    fox: "#d36b2d",
    camel: "#c99a58",
    panda: "#f6f0df",
    penguin: "#232323",
    crab: "#d84a35",
    frog: "#55a84f",
    turtle: "#3d8f66",
    mooshroom: "#d84545",
    horse: "#8b5631",
    parrot: "#2f9ad6",
  };
  ctx.fillStyle = colors[animal.type] || "#8b5631";
  roundedRect(-42, -36, 84, 38, 16);
  roundedRect(24, -54, 34, 32, 12);
  ctx.fillStyle = "#111";
  roundedRect(34, -44, 6, 6, 3);
  roundedRect(48, -44, 6, 6, 3);
  ctx.fillStyle = "#7a3f36";
  roundedRect(39, -32, 12, 3, 2);
  ctx.fillStyle = colors[animal.type] || "#8b5631";
  roundedRect(-28, -2, 10, 26, 4);
  roundedRect(18, -2, 10, 26, 4);
  if (animal.tamed) {
    ctx.fillStyle = "#d33b2f";
    roundedRect(20, -24, 40, 5, 3);
    ctx.fillStyle = "#f8f2df";
    ctx.font = "18px Impact, Arial";
    ctx.textAlign = "center";
    ctx.fillText("FRIEND", 0, -62);
  }
  if (animal.type === "parrot") {
    ctx.fillStyle = "#d33b2f";
    roundedRect(-52, -30, 22, 30, 8);
    ctx.fillStyle = "#f1c232";
    roundedRect(54, -42, 15, 8, 4);
  }
  if (animal.type === "cat" || animal.type === "wolf" || animal.type === "fox") {
    ctx.beginPath();
    ctx.moveTo(26, -52);
    ctx.lineTo(34, -72);
    ctx.lineTo(42, -52);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(45, -52);
    ctx.lineTo(53, -72);
    ctx.lineTo(60, -52);
    ctx.fill();
  }
  ctx.restore();
}

function drawFirstPersonHand() {
  ctx.fillStyle = "#c9905d";
  roundedRect(canvas.width - 190, canvas.height - 112, 90, 48, 18);
  if (!selectedInventoryItem || inventory[selectedInventoryItem] < 1) return;
  ctx.fillStyle = placeableItems.has(selectedInventoryItem) ? tileColor(selectedInventoryItem) : "#d8d8d8";
  roundedRect(canvas.width - 128, canvas.height - 150, 46, 46, 8);
}

function drawCrosshair() {
  ctx.fillStyle = "rgba(248, 242, 223, 0.9)";
  ctx.fillRect(canvas.width / 2 - 14, canvas.height / 2, 28, 3);
  ctx.fillRect(canvas.width / 2 - 1, canvas.height / 2 - 13, 3, 28);
}

function drawServerActor(actor) {
  drawCharacter(actor, actor.name);
  const px = toScreenX(actor.x) + 6;
  const py = toScreenY(actor.y) + 10;
  if (px < -tile || px > canvas.width + tile || py < -tile || py > canvas.height + tile) return;

  if (actor.armor === "iron") {
    ctx.fillStyle = "#d8d8d8";
    roundedRect(px + 2, py + 4, 18, 16, 4);
    ctx.fillStyle = "#f8f2df";
    roundedRect(px + 6, py + 7, 10, 4, 2);
    ctx.fillStyle = "#9ea3a8";
    roundedRect(px - 2, py + 13, 5, 12, 2);
    roundedRect(px + 19, py + 13, 5, 12, 2);
  }

  if (actor.task === "torch") {
    ctx.fillStyle = "#ffd35a";
    roundedRect(px + 24, py + 16, 5, 17, 2);
    ctx.fillStyle = "#ff8a1f";
    roundedRect(px + 22, py + 11, 9, 8, 4);
  }

  if (actor.task === "fight") {
    ctx.fillStyle = "#cfd7df";
    roundedRect(px + 25, py + 8, 5, 28, 2);
    ctx.fillStyle = "#7f8a94";
    roundedRect(px + 22, py + 32, 11, 4, 2);
  }
}

function drawBuildScene() {
  if (!buildOpponent) return;
  drawCharacter({ ...buildOpponent, x: 15, y: 9 }, buildOpponent.name);
}

function getBackgroundColors() {
  if (dimension === "challenge") {
    if (challengeMode === "2B2T") return ["#3b1412", "#8f2e26", "#160807"];
    if (challengeMode === "Oneblock" || challengeMode === "Skyblock") return ["#8cc8ed", "#b9e0ff", "#446f9f"];
    if (challengeMode === "WEMBUU THE GREAT") return ["#4d2b73", "#7b2bd6", "#1b1027"];
    return ["#7ec0ee", "#a7d7f4", "#10222d"];
  }
  if (dimension === "house") return ["#3d2b1f", "#5a351f", "#1b120c"];
  if (dimension === "server") {
    if (activeServer === "Deep Mines") return ["#090b10", "#151719", "#050506"];
    if (activeServer === "Portal Run") return ["#5a110f", "#8f2e26", "#1c0706"];
    return ["#8cc8ed", "#b9e0ff", "#395d36"];
  }
  if (dimension === "nether") {
    const biome = getNetherBiome(player.x);
    if (biome === "sand valley") return ["#5f3f35", "#82604a", "#1c0706"];
    if (biome === "blue forest") return ["#123d48", "#188b88", "#08191b"];
    if (biome === "red forest") return ["#58142b", "#7f1735", "#1c0706"];
    if (biome === "lava pools") return ["#5a110f", "#c93b18", "#1c0706"];
    return ["#5a110f", "#8f2e26", "#1c0706"];
  }
  if (dimension === "end") return ["#160f22", "#282033", "#0b0712"];
  if (dimension === "build") return ["#8cc8ed", "#b9e0ff", "#395d36"];
  if (isNight()) return ["#13223f", "#213253", "#07101f"];
  const biome = getOverworldBiome(player.x);
  if (biome === "desert") return ["#9bd0ef", "#e8d18b", "#9d7442"];
  if (biome === "jungle") return ["#80c8e8", "#69b45f", "#123f26"];
  if (biome === "snowy") return ["#b7d5ec", "#e7f7ff", "#586d7c"];
  if (biome === "beach") return ["#8cc8ed", "#d8c879", "#315f83"];
  if (biome === "swamp") return ["#719c86", "#627f4f", "#26351f"];
  if (biome === "sea") return ["#8cc8ed", "#2d7bc4", "#123f66"];
  if (biome === "savannah") return ["#9bd0ef", "#c7b75b", "#6a7f32"];
  if (biome === "mushroom island") return ["#b89fd0", "#8d7495", "#3a243f"];
  return ["#7ec0ee", "#a7d7f4", "#10222d"];
}

function drawOverlay() {
  if (dimension === "server" && activeServer === "Deep Mines") {
    ctx.fillStyle = "rgba(0, 0, 0, 0.48)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(255, 211, 90, 0.26)";
    world.forEach((row, y) => {
      row.forEach((type, x) => {
        if (type === "torch") {
          ctx.beginPath();
          ctx.arc(toScreenX(x) + 16, toScreenY(y) + 16, 42, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    });
    return;
  }
  if (dimension === "overworld" && isNight()) {
    ctx.fillStyle = "rgba(5, 8, 25, 0.35)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#f8f2df";
    for (let i = 0; i < 18; i += 1) {
      ctx.fillRect((i * 73 + cameraX * 11) % canvas.width, (i * 37) % 150, 3, 3);
    }
  }
}

function totalOres() {
  return [...oreTypes].reduce((sum, ore) => sum + inventory[ore], 0);
}

function updateInventory() {
  const entries = [
    ["wood", "Wood"],
    ["planks", "Planks"],
    ["sticks", "Sticks"],
    ["craftingTable", "Table"],
    ["stone", "Stone"],
    ["coal", "Coal"],
    ["iron", "Iron"],
    ["gold", "Gold"],
    ["redstone", "Redstone"],
    ["emerald", "Emerald"],
    ["diamond", "Diamond"],
    ["obsidian", "Obsidian"],
    ["blazeRod", "Blaze Rod"],
    ["eye", "Eye"],
    ["sword", "Sword"],
    ["pickaxe", "Pickaxe"],
    ["ironPickaxe", "Iron Pick"],
    ["diamondPickaxe", "Diamond Pick"],
    ["torch", "Torch"],
    ["furnace", "Furnace"],
    ["boat", "Boat"],
    ["ice", "Ice"],
    ["lavaBucket", "Lava"],
    ["goldTools", "Gold Tools"],
    ["bones", "Bones"],
    ["seeds", "Seeds"],
    ["fish", "Fish"],
    ["rawFood", "Raw Food"],
    ["cookedFood", "Cooked Food"],
    ["leather", "Leather"],
    ["saddle", "Saddle"],
    ["driedGhast", "Dried Ghast"],
    ["house", "House"],
    ["adriTool", "Adri Tool"],
    ["wings", "Wings"],
  ];
  if (selectedInventoryItem && inventory[selectedInventoryItem] < 1) selectedInventoryItem = null;

  inventoryList.innerHTML = entries
    .map(
      ([key, label]) =>
        `<button class="inventory-item${selectedInventoryItem === key ? " selected" : ""}" type="button" data-item="${key}">${label}: <strong>${inventory[key] || 0}</strong></button>`,
    )
    .join("");
  inventoryList.querySelectorAll(".inventory-item").forEach((button) => {
    button.addEventListener("click", () => {
      if (!inventory[button.dataset.item]) {
        selectedInventoryItem = null;
        craftingHint.textContent = getRecipeHint(button.dataset.item);
        updateInventory();
        return;
      }
      selectedInventoryItem = button.dataset.item;
      craftingHint.textContent = `Selected ${button.textContent.split(":")[0]}. Tap a crafting slot.`;
      updateInventory();
    });
  });
  updateHotbar(entries);
  updateCraftingGrid();
}

function getRecipeHint(item) {
  const hints = {
    wood: "Wood: chop trees in the overworld.",
    planks: "Planks: put 1 wood in the 2x2 grid, then Craft.",
    sticks: "Sticks: put 2 planks in the crafting grid.",
    craftingTable: "Table: put 4 planks in the 2x2 grid to unlock 3x3 crafting.",
    torch: "Torch: with a table, craft 1 plank + 1 coal.",
    furnace: "Furnace: craft with 9 stone. Hold raw food and Use to cook with coal.",
    boat: "Boat: with a table, craft 6 planks in a boat shape.",
    bones: "Bones: defeat skeletons. Wolves love them.",
    seeds: "Seeds: break grass or leaves. Parrots and many animals like them.",
    fish: "Fish: find it in village chests. Cats love fish.",
    rawFood: "Raw Food: kill animals. Eat it for 1 hunger bar or cook it in a furnace.",
    cookedFood: "Cooked Food: cook raw food with coal. Eat it for 4 hunger bars.",
    leather: "Leather: cows drop it. Use leather to craft a saddle.",
    saddle: "Saddle: craft with 3 leather. Ride horses, camels, and penguins.",
    driedGhast: "Dried Ghast: mine it in Nether sand valleys, then place it in overworld water.",
    ice: "Ice: Skyblock chest item. Use with lava to make stone.",
    lavaBucket: "Lava: Skyblock chest item. Use with ice to make infinite stone.",
    sword: "Sword: craft 2 planks + 1 stick, or with a table craft 2 iron + 1 stick.",
    pickaxe: "Wood Pickaxe: craft 3 planks + 2 sticks.",
    ironPickaxe: "Iron Pick: with a table, craft 2 sticks + 3 iron, or ask Reggie after 5 ores.",
    diamondPickaxe: "Diamond Pick: with a table, craft 2 sticks + 3 diamonds.",
    eye: "Eye: craft with 1 blaze rod + 1 emerald.",
    blazeRod: "Blaze Rod: defeat a blaze in the Nether fortress.",
    obsidian: "Obsidian: mine very deep with a diamond pickaxe or Adri's tool.",
    wings: "Wings: find the purple End City in the End.",
    goldTools: "Gold Tools: loot ruined portal chests.",
    house: "House: bring Raya 6 wood and 4 stone.",
    adriTool: "Adri Tool: help secret Adri defeat 3 zombies.",
    stone: "Stone: mine stone with a pickaxe.",
    coal: "Coal: mine coal ore with a pickaxe.",
    iron: "Iron: mine iron ore with a pickaxe.",
    gold: "Gold: mine gold with an iron pickaxe or better.",
    redstone: "Redstone: mine redstone with an iron pickaxe or better.",
    emerald: "Emerald: mine emerald ore with an iron pickaxe or better.",
    diamond: "Diamond: mine diamond ore with an iron pickaxe or better.",
  };
  return hints[item] || "No recipe. Find it while exploring.";
}

function updateHotbar(entries) {
  const filled = entries.filter(([key]) => inventory[key] > 0).slice(0, 8);
  const slots = Array.from({ length: 8 }, (_, index) => {
    const item = filled[index];
    return item
      ? `<button class="hotbar-slot${selectedInventoryItem === item[0] ? " selected" : ""}" type="button" data-hotbar-item="${item[0]}" aria-label="Hold ${item[1]}">${item[1]}<br>${inventory[item[0]]}</button>`
      : "<span></span>";
  });
  hotbar.innerHTML = `${slots.join("")}<button type="button" id="hotbar-more">...</button>`;
  hotbar.querySelectorAll("[data-hotbar-item]").forEach((button) => {
    button.addEventListener("click", () => holdItem(button.dataset.hotbarItem));
  });
  document.querySelector("#hotbar-more")?.addEventListener("click", () => {
    const isOpen = inventoryDrawer.classList.toggle("is-open");
    inventoryDrawer.setAttribute("aria-hidden", String(!isOpen));
  });
}

function holdItem(item) {
  if (!inventory[item]) return;
  selectedInventoryItem = selectedInventoryItem === item ? null : item;
  craftingHint.textContent = selectedInventoryItem
    ? `Holding ${item}. Use places blocks, or tap crafting slots to craft.`
    : "Hands empty.";
  updateInventory();
  drawWorld();
}

function updateCraftingGrid() {
  const size = inventory.craftingTable > 0 ? 9 : 4;
  if (craftingSlots.length !== size) craftingSlots = Array(size).fill(null);
  craftingGrid.classList.toggle("table", size === 9);
  craftingGridTitle.textContent = size === 9 ? "3x3 Crafting" : "2x2 Crafting";
  craftingGrid.innerHTML = craftingSlots
    .map((item, index) => `<button class="crafting-slot" type="button" data-slot="${index}">${item || ""}</button>`)
    .join("");
  craftingGrid.querySelectorAll(".crafting-slot").forEach((slot) => {
    slot.addEventListener("click", () => placeCraftingItem(Number(slot.dataset.slot)));
  });
}

function placeCraftingItem(index) {
  const current = craftingSlots[index];
  if (current) {
    inventory[current] += 1;
    craftingSlots[index] = null;
    updateInventory();
    return;
  }
  if (!selectedInventoryItem || inventory[selectedInventoryItem] < 1) {
    craftingHint.textContent = "Select an inventory item first.";
    return;
  }
  inventory[selectedInventoryItem] -= 1;
  craftingSlots[index] = selectedInventoryItem;
  if (inventory[selectedInventoryItem] <= 0) selectedInventoryItem = null;
  updateInventory();
}

function craftFromGrid() {
  const size = inventory.craftingTable > 0 ? 9 : 4;
  const filled = craftingSlots.filter(Boolean);
  const counts = filled.reduce((items, item) => {
    items[item] = (items[item] || 0) + 1;
    return items;
  }, {});

  const make = (item, amount, message) => {
    inventory[item] += amount;
    craftingSlots = Array(size).fill(null);
    craftingHint.textContent = message;
    updateInventory();
  };

  if (filled.length === 1 && counts.wood === 1) return make("planks", 4, "Crafted 4 planks.");
  if (filled.length === 2 && counts.planks === 2) return make("sticks", 4, "Crafted 4 sticks.");
  if (size >= 4 && filled.length === 4 && counts.planks === 4 && inventory.craftingTable < 1) {
    return make("craftingTable", 1, "Crafted a table. 3x3 crafting unlocked.");
  }
  if (size === 9 && filled.length === 2 && counts.planks === 1 && counts.coal === 1) return make("torch", 4, "Crafted 4 torches.");
  if (size === 9 && filled.length === 9 && counts.stone === 9) return make("furnace", 1, "Crafted a furnace. Use raw food with coal to cook.");
  if (filled.length === 3 && counts.planks === 2 && counts.sticks === 1) return make("sword", 1, "Crafted a wooden sword.");
  if (filled.length === 5 && counts.planks === 3 && counts.sticks === 2) return make("pickaxe", 1, "Crafted a wooden pickaxe.");
  if (size === 9 && filled.length === 6 && counts.planks === 6) return make("boat", 1, "Crafted a boat. You can cross sea water now.");
  if (filled.length === 3 && counts.leather === 3) return make("saddle", 1, "Crafted a saddle. You can ride horses, camels, and penguins.");
  if (filled.length === 3 && counts.planks === 2 && counts.sticks === 1) return make("sword", 1, "Crafted a sword.");
  if (size === 9 && filled.length === 3 && counts.iron === 2 && counts.sticks === 1) return make("sword", 1, "Crafted an iron sword.");
  if (size === 9 && filled.length === 5 && counts.sticks === 2 && counts.iron === 3) return make("ironPickaxe", 1, "Crafted an iron pickaxe.");
  if (size === 9 && filled.length === 5 && counts.sticks === 2 && counts.diamond === 3) return make("diamondPickaxe", 1, "Crafted a diamond pickaxe.");

  craftingHint.textContent = "No recipe matches those items.";
}

function updateHealth() {
  healthCount.textContent = Math.max(0, player.health);
  hungerCount.textContent = "|".repeat(Math.max(0, player.hunger)) || "empty";
  daysCount.textContent = daysPlayed;
}

function changeHunger(amount) {
  player.hunger = Math.max(0, Math.min(10, player.hunger + amount));
  updateHealth();
  if (player.hunger <= 0) damagePlayer(200, "You starved.");
}

function eatHeldFood() {
  if (!["rawFood", "cookedFood"].includes(selectedInventoryItem) || inventory[selectedInventoryItem] < 1) return false;
  const amount = selectedInventoryItem === "cookedFood" ? 4 : 1;
  inventory[selectedInventoryItem] -= 1;
  changeHunger(amount);
  say(`You ate ${selectedInventoryItem === "cookedFood" ? "cooked" : "raw"} food and restored ${amount} hunger bar(s).`);
  updateInventory();
  drawWorld();
  return true;
}

function cookHeldFood() {
  if (selectedInventoryItem !== "rawFood") return false;
  if (inventory.furnace < 1) return false;
  if (inventory.coal < 1) {
    say("The furnace needs coal to cook raw food.");
    return true;
  }
  if (inventory.rawFood < 1) return false;
  inventory.rawFood -= 1;
  inventory.coal -= 1;
  inventory.cookedFood += 1;
  updateInventory();
  say("Cooked raw food into cooked food.");
  drawWorld();
  return true;
}

function isNight() {
  const eightMinuteCycle = 480000;
  return ((Date.now() - cycleStart) % eightMinuteCycle) >= eightMinuteCycle / 2;
}

function updateDayNightProgress() {
  const nightNow = isNight();
  if (nightNow && !lastNightState) {
    daysPlayed += 1;
    say(`Night ${daysPlayed} has fallen in this world.`);
  }
  lastNightState = nightNow;
  updateHealth();
}

function advanceTime() {
  drawWorld();
}

function damagePlayer(amount, reason) {
  player.health = Math.max(0, player.health - amount);
  updateHealth();
  say(`${reason} You took ${amount} damage. Health: ${player.health}/200.`);
  if (player.health <= 0) {
    showDeathScreen();
  }
}

function showDeathScreen() {
  isDead = true;
  deathScreen.classList.add("is-open");
  deathScreen.setAttribute("aria-hidden", "false");
}

function respawn() {
  isDead = false;
  deathScreen.classList.remove("is-open");
  deathScreen.setAttribute("aria-hidden", "true");
  dimension = "overworld";
  world = worlds.overworld;
  player.x = 2;
  player.y = 7;
  player.health = 200;
  player.hunger = 10;
  mountedAnimal = null;
  player.justJumped = false;
  fireballs = [];
  updateHealth();
  say("Respawned at Adam's Realm with 200 health.");
  drawWorld();
}

function isBlocked(x, y) {
  if (x < 0 || x >= world[0].length || y < 0 || y >= world.length) return true;
  if (world[y][x] === "water" && inventory.boat > 0) return false;
  return blocking.has(world[y][x]);
}

function isGrounded() {
  return isBlocked(player.x, player.y + 1);
}

function applyGravity() {
  if (player.justJumped) {
    player.justJumped = false;
    return;
  }
  if (inventory.boat > 0 && world[player.y + 1]?.[player.x] === "water") return;
  let drops = 0;
  while (!isBlocked(player.x, player.y + 1) && drops < 2) {
    player.y += 1;
    drops += 1;
  }
  checkVoidDeath();
}

function checkVoidDeath() {
  if (dimension !== "challenge") return;
  if (player.y >= world.length - 2 || !world[player.y + 1]) {
    damagePlayer(200, "You fell into the void.");
  }
}

function movePlayer(dx, dy) {
  if (isDead) return;
  if (firstPersonMode && dimension !== "build") {
    if (dx !== 0) {
      player.facing = dx > 0 ? "right" : "left";
      say(`Facing ${player.facing}. Press up to walk forward.`);
      drawWorld();
      return;
    }
    if (dy !== 0) {
      const forward = player.facing === "right" ? 1 : -1;
      return movePlayerStep(forward * (dy < 0 ? 1 : -1), 0);
    }
  }
  return movePlayerStep(dx, dy);
}

function movePlayerStep(dx, dy) {
  if (isDead) return;
  if (dy < 0 && !isGrounded()) {
    say("You can only jump from the ground.");
    return;
  }
  const nextX = player.x + dx;
  const nextY = player.y + dy;
  const rideBoost = mountedAnimal ? 3 : 1;
  if (dx > 0) player.facing = "right";
  if (dx < 0) player.facing = "left";

  for (let stepIndex = 0; stepIndex < rideBoost; stepIndex += 1) {
    const stepX = player.x + Math.sign(dx);
    const stepY = player.y + Math.sign(dy);
    if (isBlocked(stepX, stepY)) break;
    advanceTime();
    player.x = stepX;
    player.y = stepY;
    if (mountedAnimal) {
      mountedAnimal.x = player.x;
      mountedAnimal.y = player.y;
    }
    if (dy < 0) {
      player.justJumped = true;
      actionPulse = 8;
    } else {
      applyGravity();
    }
    followTamedAnimals();
    extendWorldIfNeeded();
    advanceMobs();
    if (player.health > 0) say(`${dimensionName()}: explore, mine, use structures, and talk to characters.`);
  }
  checkVoidDeath();
  drawWorld();
}

function followTamedAnimals() {
  if (dimension !== "overworld") return;
  animals
    .filter((animal) => animal.tamed)
    .forEach((animal, index) => {
      const targetX = player.x - (player.facing === "right" ? 2 + index : -2 - index);
      const targetY = player.y;
      if (Math.abs(animal.x - player.x) + Math.abs(animal.y - player.y) > 8) {
        animal.x = targetX;
        animal.y = targetY;
        return;
      }
      animal.x += Math.sign(targetX - animal.x);
      animal.y += Math.sign(targetY - animal.y);
    });
}

function advanceAnimals() {
  if (dimension !== "overworld") return;
  animals.forEach((animal) => {
    if (animal === mountedAnimal || animal.tamed) return;
    animal.wanderCooldown = Math.max(0, (animal.wanderCooldown || 0) - 1);
    if (animal.wanderCooldown > 0) return;
    const direction = seededChance(Math.floor(Date.now() / 1000) + animal.x, animal.y, 0.5) ? 1 : -1;
    const nextX = animal.x + direction;
    if (nextX < 1 || nextX >= world[0].length - 1) return;
    const currentTile = world[animal.y]?.[animal.x];
    const nextTile = world[animal.y]?.[nextX];
    const nextGround = world[animal.y + 1]?.[nextX];
    if (animal.type === "fish") {
      if (nextTile === "water" || nextGround === "water") animal.x = nextX;
    } else if (nextTile === "air" && nextGround && nextGround !== "air" && nextGround !== "water") {
      animal.x = nextX;
    }
    animal.wanderCooldown = 2 + Math.floor(seededRandom(animal.x, animal.y + Date.now()) * 3);
  });
}

function nearestBreakable() {
  const offsets = [
    [0, 1],
    [player.facing === "right" ? 1 : -1, 0],
    [0, -1],
    [1, 0],
    [-1, 0],
  ];
  return offsets
    .map(([dx, dy]) => ({ x: player.x + dx, y: player.y + dy }))
    .find(({ x, y }) => x >= 0 && x < world[0].length && y >= 0 && y < world.length && breakable.has(world[y][x]));
}

function collect(type) {
  if (oreTypes.has(type)) {
    inventory[type] += 1;
    finds += 1;
    findsCount.textContent = finds;
    if (type === "diamond" && inventory.diamond >= 3 && inventory.diamondPickaxe < 1) {
      inventory.diamond -= 3;
      inventory.diamondPickaxe = 1;
      return "You shaped 3 diamonds into a diamond pickaxe.";
    }
    return `You mined ${type}.`;
  }
  if (type === "wood" || type === "leaves") {
    if (type === "leaves" && Math.random() < 0.45) {
      inventory.seeds += 1;
      return "Leaves dropped seeds.";
    }
    inventory.wood += type === "wood" ? 1 : 0;
    return type === "wood" ? "You collected wood." : "Leaves broke into air.";
  }
  if (surfaceBlocks.has(type) && Math.random() < 0.25) {
    inventory.seeds += 1;
    return `You broke ${type} and found seeds.`;
  }
  if (type === "stone" || type === "dirt") inventory[type] += 1;
  if (type === "quartz") {
    inventory.diamond += 1;
    return "Nether quartz sparkled into a diamond-like shard.";
  }
  if (type === "driedGhastBlock") {
    inventory.driedGhast += 1;
    return "You mined a dried ghast. Bring it to overworld water.";
  }
  return `You broke ${type}.`;
}

function breakBlock(target = nearestBreakable()) {
  if (isDead) return;
  if (dimension === "challenge" && challengeMode === "Oneblock") return breakOneBlock();
  if (!target) {
    say("Move next to a block, then break it.");
    return;
  }
  const type = world[target.y][target.x];
  if (!breakable.has(type)) return;
  if (!canMine(type)) return;
  world[target.y][target.x] = "air";
  actionPulse = 10;
  advanceTime();
  broken += 1;
  blocksBroken.textContent = broken;
  say(collect(type));
  handleChallengeBreak(type);
  updateInventory();
  drawWorld();
}

function handleChallengeBreak(type) {
  if (dimension !== "challenge") return;
  if (challengeMode === "DonutSMP") {
    challengeCoins += oreTypes.has(type) ? 10 : 2;
    say(`Sold ${type}. Coins: ${challengeCoins}. AI traders are shopping too.`);
  }
}

function breakOneBlock() {
  const blockX = 8;
  const blockY = 8;
  const type = world[blockY][blockX];
  if (type === "air") return;
  challengeBreaks += 1;
  collect(type);
  world[blockY][blockX] = getOneBlockNextBlock();
  blocksBroken.textContent = challengeBreaks;
  say(`Oneblock break ${challengeBreaks}. New block: ${world[blockY][blockX]}.`);
  updateInventory();
  drawWorld();
}

function getOneBlockNextBlock() {
  if (challengeBreaks <= 10) return Math.random() < 0.5 ? "dirt" : "wood";
  if (challengeBreaks <= 40) return ["iron", "wood", "stone"][Math.floor(Math.random() * 3)];
  return ["diamond", "obsidian", "emerald", "gold", "redstone", "coal"][Math.floor(Math.random() * 6)];
}

function placeHeldItem() {
  if (!selectedInventoryItem || !placeableItems.has(selectedInventoryItem) || inventory[selectedInventoryItem] < 1) return false;
  const targetX = player.x + (player.facing === "right" ? 1 : -1);
  const targetY = player.y;
  if (!world[targetY] || targetX < 0 || targetX >= world[0].length) {
    say("You cannot place a block there.");
    return true;
  }
  if (world[targetY][targetX] !== "air") {
    if (selectedInventoryItem === "driedGhast" && dimension === "overworld" && world[targetY + 1]?.[targetX] === "water") {
      inventory.driedGhast -= 1;
      ghastPods.push({ x: targetX, y: targetY, readyAt: Date.now() + 300000, happy: false });
      say("The dried ghast is soaking. It will become happy in 5 minutes.");
      updateInventory();
      drawWorld();
      return true;
    }
    say("That spot is already full.");
    return true;
  }

  if (selectedInventoryItem === "driedGhast") {
    if (dimension !== "overworld" || world[targetY + 1]?.[targetX] !== "water") {
      say("Place the dried ghast above an overworld water pool.");
      return true;
    }
    inventory.driedGhast -= 1;
    ghastPods.push({ x: targetX, y: targetY, readyAt: Date.now() + 300000, happy: false });
    say("The dried ghast is soaking. It will become happy in 5 minutes.");
    updateInventory();
    drawWorld();
    return true;
  }

  world[targetY][targetX] = selectedInventoryItem;
  inventory[selectedInventoryItem] -= 1;
  actionPulse = 10;
  say(`Placed ${selectedInventoryItem}.`);
  updateInventory();
  drawWorld();
  return true;
}

function canMine(type) {
  const requirements = {
    stone: ["pickaxe", "ironPickaxe", "diamondPickaxe", "adriTool"],
    coal: ["pickaxe", "ironPickaxe", "diamondPickaxe", "adriTool"],
    iron: ["pickaxe", "ironPickaxe", "diamondPickaxe", "adriTool"],
    gold: ["ironPickaxe", "diamondPickaxe", "adriTool"],
    redstone: ["ironPickaxe", "diamondPickaxe", "adriTool"],
    emerald: ["ironPickaxe", "diamondPickaxe", "adriTool"],
    diamond: ["ironPickaxe", "diamondPickaxe", "adriTool"],
    obsidian: ["diamondPickaxe", "adriTool"],
  };
  const needed = requirements[type];
  if (!needed) return true;
  if (needed.some((tool) => inventory[tool] > 0)) return true;
  say(`${type} needs ${needed[0].replace("Pickaxe", " pickaxe")}.`);
  return false;
}

function canPay(cost) {
  return Object.entries(cost).every(([item, amount]) => (inventory[item] || 0) >= amount);
}

function pay(cost) {
  Object.entries(cost).forEach(([item, amount]) => {
    inventory[item] -= amount;
  });
}

function craft(item) {
  const recipe = recipes[item];
  if (!recipe) return;
  if (!canPay(recipe.cost)) {
    const needed = Object.entries(recipe.cost)
      .map(([material, amount]) => `${amount} ${material}`)
      .join(", ");
    say(`${recipe.label} needs ${needed}.`);
    return;
  }
  pay(recipe.cost);
  recipe.make();
  updateInventory();
  drawWorld();
}

function buildHouse(message) {
  if (houseBuilt) {
    say("The house is already built. Raya says it needs flowers next.");
    return;
  }
  houseBuilt = true;
  inventory.house = 1;
  say(message);
}

function reggieCraft() {
  if (reggieCrafted) {
    say("Reggie: That pickaxe should do the job. Go find the rare stuff.");
    return;
  }
  if (totalOres() < 5) {
    say(`Reggie: Bring me 5 ores. You have ${totalOres()} right now.`);
    return;
  }
  let owed = 5;
  [...oreTypes].forEach((ore) => {
    const used = Math.min(inventory[ore], owed);
    inventory[ore] -= used;
    owed -= used;
  });
  inventory.pickaxe += 1;
  inventory.ironPickaxe += 1;
  reggieCrafted = true;
  say("Reggie: I took 5 ores and crafted you an iron pickaxe. Beautiful work.");
  updateInventory();
}

function rayaBuild() {
  if (houseBuilt) {
    say("Raya: The house is ready. Now we need a garden.");
    return;
  }
  if (inventory.wood < 6 || inventory.stone < 4) {
    say(`Raya: Bring me 6 wood and 4 stone. You have ${inventory.wood} wood and ${inventory.stone} stone.`);
    return;
  }
  inventory.wood -= 6;
  inventory.stone -= 4;
  buildHouse("Raya: I used your supplies and made a house. Home base is alive.");
  updateInventory();
  drawWorld();
}

function freddiePortal() {
  if (inventory.obsidian < 4) {
    say(`Freddie: Bring me 4 obsidian from very low underground. You have ${inventory.obsidian}.`);
    return;
  }
  inventory.obsidian -= 4;
  updateInventory();
  changeDimension("nether", 4, 7, "Freddie opens the portal. Welcome to the Nether. Find the fortress.");
}

function talk() {
  const closeCharacter = characters.find(
    (character) =>
      character.dimension === dimension &&
      Math.abs(character.x - player.x) + Math.abs(character.y - player.y) <= 2 &&
      (character.name !== "Adri" || player.y > 18 || adriRewarded),
  );

  if (!closeCharacter) {
    say("Walk close to a character, then press Talk.");
    return;
  }

  if (closeCharacter.name === "Reggie") return reggieCraft();
  if (closeCharacter.name === "Raya") return rayaBuild();
  if (closeCharacter.name === "Freddie") return freddiePortal();
  if (closeCharacter.name === "Adri") return adriTalk();
  say(closeCharacter.line);
}

function adriTalk() {
  const defeated = mobs.overworld.filter((mob) => mob.type === "zombie" && !mob.alive).length;
  if (adriRewarded) {
    say("Adri: The secret tool is yours. Use it wisely.");
    return;
  }
  if (defeated < 3) {
    say(`Adri: Help me beat 3 zombies. You have beaten ${defeated}.`);
    return;
  }
  inventory.adriTool = 1;
  inventory.pickaxe += 1;
  adriRewarded = true;
  updateInventory();
  say("Adri: You saved me. Take this secret tool and an upgraded pickaxe.");
}

function nearestStructure() {
  return structures[dimension].find((structure) => Math.abs(structure.x - player.x) + Math.abs(structure.y - player.y) <= 4);
}

function nearestMob() {
  return mobs[dimension].find((mob) => mob.alive && Math.abs(mob.x - player.x) + Math.abs(mob.y - player.y) <= 4);
}

function nearestAnimal() {
  if (dimension !== "overworld") return null;
  return animals.find((animal) => Math.abs(animal.x - player.x) + Math.abs(animal.y - player.y) <= 4);
}

function nearestGhastPod() {
  if (dimension !== "overworld") return null;
  updateGhastPods();
  return ghastPods.find((pod) => Math.abs(pod.x - player.x) + Math.abs(pod.y - player.y) <= 4);
}

function useHappyGhast(pod) {
  if (!pod) return false;
  if (!pod.happy) {
    const minutes = Math.max(1, Math.ceil((pod.readyAt - Date.now()) / 60000));
    say(`The dried ghast is still soaking. About ${minutes} minute(s) left.`);
    return true;
  }
  player.x = Math.min(world[0].length - 6, player.x + (player.facing === "right" ? 35 : -35));
  player.y = 4;
  applyGravity();
  say("You rode the happy ghast super fast through the sky.");
  drawWorld();
  return true;
}

function tameAnimal(animal) {
  if (!animal || animal.tamed) return false;
  const food = getTamingFood(animal.type);
  if (!selectedInventoryItem || selectedInventoryItem !== food) {
    say(`${animal.type} wants ${food}. Hold ${food} and use it nearby.`);
    return true;
  }
  if (inventory[food] < 1) {
    say(`You need ${food} to befriend the ${animal.type}.`);
    return true;
  }
  inventory[food] -= 1;
  animal.tamed = true;
  animal.name = `${animal.type} friend`;
  updateInventory();
  say(`The ${animal.type} trusts you now and will follow you.`);
  drawWorld();
  return true;
}

function attackAnimal(animal) {
  if (!animal || animal.tamed || selectedInventoryItem !== "sword") return false;
  const drops = getAnimalDrops(animal.type);
  drops.forEach(([item, amount]) => {
    inventory[item] += amount;
  });
  animals = animals.filter((item) => item !== animal);
  updateInventory();
  say(`You hunted a ${animal.type}. Drops: ${drops.map(([item, amount]) => `${amount} ${item}`).join(", ")}.`);
  drawWorld();
  return true;
}

function getAnimalDrops(type) {
  if (type === "cow") return [["rawFood", 3], ["leather", 2]];
  if (type === "horse" || type === "camel") return [["rawFood", 2], ["leather", 1]];
  if (type === "penguin" || type === "crab" || type === "turtle") return [["rawFood", 2]];
  return [["rawFood", 1]];
}

function rideAnimal(animal) {
  if (!animal || !["horse", "camel", "penguin"].includes(animal.type)) return false;
  if (inventory.saddle < 1) {
    say(`${animal.type} needs a saddle before you can ride.`);
    return true;
  }
  mountedAnimal = mountedAnimal === animal ? null : animal;
  if (mountedAnimal) {
    animal.tamed = true;
    say(`You mounted the ${animal.type}. Move to travel faster.`);
  } else {
    say(`You dismounted the ${animal.type}.`);
  }
  drawWorld();
  return true;
}

function getTamingFood(type) {
  if (type === "wolf") return "bones";
  if (type === "parrot") return "seeds";
  if (type === "cat") return "fish";
  if (type === "fox" || type === "panda" || type === "horse" || type === "camel" || type === "frog" || type === "turtle" || type === "mooshroom") return "seeds";
  return "seeds";
}

function isAggressive(mob) {
  return (
    mob.type === "player" ||
    mob.type === "wemmbu" ||
    mob.type === "hoglin" ||
    mob.type === "piglin" ||
    mob.type === "wither skeleton" ||
    mob.type === "blaze" ||
    mob.type === "ghast" ||
    mob.type === "dragon" ||
    mob.type === "zombie" ||
    mob.type === "skeleton" ||
    mob.type === "enderman" ||
    (mob.type === "zombified piglin" && mob.angry)
  );
}

function advanceMobs() {
  if (dimension !== "challenge" && dimension !== "nether" && dimension !== "end" && !(dimension === "overworld" && isNight())) return;

  mobs[dimension].forEach((mob) => {
    if (!mob.alive || !isAggressive(mob)) return;
    if (mob.nightOnly && !isNight()) return;
    const distance = Math.abs(mob.x - player.x) + Math.abs(mob.y - player.y);

    if (mob.type === "ghast") {
      mob.cooldown = (mob.cooldown || 0) - 1;
      if (distance < 12 && mob.cooldown <= 0) {
        fireballs.push({
          x: mob.x,
          y: mob.y,
          dx: Math.sign(player.x - mob.x) || -1,
          dy: Math.sign(player.y - mob.y),
        });
        mob.cooldown = 3;
      }
      return;
    }

    if (distance <= 1) {
      mob.attackFrame = 8;
      damagePlayer(mob.type === "wither skeleton" ? 30 : 20, `${mob.type} hit you.`);
      mob.moveCooldown = 3;
      return;
    }

    if (distance <= 16) {
      mob.moveCooldown = Math.max(0, (mob.moveCooldown || 0) - 1);
      if (mob.moveCooldown > 0) return;
      mob.attackFrame = 6;
      moveMobTowardPlayer(mob);
      mob.moveCooldown = getMobMoveCooldown(mob);
    }
  });

  if (dimension !== "nether") return;
  fireballs = fireballs
    .map((fireball) => ({ ...fireball, x: fireball.x + fireball.dx, y: fireball.y + fireball.dy }))
    .filter((fireball) => {
      if (Math.abs(fireball.x - player.x) + Math.abs(fireball.y - player.y) <= 1) {
        damagePlayer(20, "A ghast fireball exploded.");
        return false;
      }
      return fireball.x >= 0 && fireball.x < world[0].length && fireball.y >= 0 && fireball.y < world.length;
    });
}

function getMobMoveCooldown(mob) {
  if (mob.type === "dragon" || mob.type === "wither skeleton") return 3;
  if (mob.type === "zombie" || mob.type === "skeleton" || mob.type === "enderman") return 2;
  return 2;
}

function moveMobTowardPlayer(mob) {
  const deltaX = player.x - mob.x;
  const deltaY = player.y - mob.y;
  const horizontalFirst = Math.abs(deltaX) >= Math.abs(deltaY);
  const steps = horizontalFirst
    ? [
        { x: Math.sign(deltaX), y: 0 },
        { x: 0, y: Math.sign(deltaY) },
      ]
    : [
        { x: 0, y: Math.sign(deltaY) },
        { x: Math.sign(deltaX), y: 0 },
      ];

  const step = steps.find((option) => {
    if (option.x === 0 && option.y === 0) return false;
    const nextX = mob.x + option.x;
    const nextY = mob.y + option.y;
    return world[nextY] && !blocking.has(world[nextY][nextX]);
  });

  if (step) {
    mob.x += step.x;
    mob.y += step.y;
  }
}

function useOrAttack() {
  if (isDead) return;
  if (useChallengeItem()) return;
  if (cookHeldFood()) return;
  if (eatHeldFood()) return;
  if (placeHeldItem()) return;
  const ghastPod = nearestGhastPod();
  if (ghastPod && useHappyGhast(ghastPod)) return;
  const animal = nearestAnimal();
  if (animal && selectedInventoryItem === "sword" && attackAnimal(animal)) return;
  if (animal && selectedInventoryItem === "saddle" && rideAnimal(animal)) return;
  if (animal && tameAnimal(animal)) return;
  const mob = nearestMob();
  if (mob) return attackMob(mob);

  const structure = nearestStructure();
  if (structure) return useStructure(structure);

  if (dimension === "overworld" && inventory.eye > 0 && !strongholdRevealed) {
    strongholdRevealed = true;
    say("The Eye of Ender flies east and points to a stronghold deep underground.");
    drawWorld();
    return;
  }

  say("Nothing nearby to use. Try a structure, mob, or Eye of Ender.");
}

function useChallengeItem() {
  if (dimension !== "challenge") return false;
  if (challengeMode === "Skyblock" && (selectedInventoryItem === "ice" || selectedInventoryItem === "lavaBucket")) {
    const targetX = player.x + (player.facing === "right" ? 1 : -1);
    const targetY = player.y;
    if (selectedInventoryItem === "lavaBucket" && inventory.lavaBucket > 0 && world[targetY]?.[targetX] === "air") {
      world[targetY][targetX] = "lava";
      say("Placed lava. Put ice nearby to make stone.");
      drawWorld();
      return true;
    }
    if (inventory.ice > 0 && inventory.lavaBucket > 0) {
      inventory.stone += 16;
      say("Ice melted into water, lava touched it, and infinite stone formed. +16 stone.");
      updateInventory();
      return true;
    }
    say("Skyblock needs both ice and lava.");
    return true;
  }
  return false;
}

function attackMob(mob) {
  if (isDead) return;
  advanceTime();
  actionPulse = 10;
  if (mob.type === "zombie") {
    mob.alive = false;
    say("Zombie defeated. Adri will like that.");
  } else if (mob.type === "skeleton") {
    inventory.bones += 1 + Math.floor(Math.random() * 2);
    mob.alive = false;
    say("Skeleton defeated. You got bones for taming wolves.");
  } else if (mob.type === "enderman") {
    mob.alive = false;
    say(`${mob.type} defeated. Night gets a little safer.`);
  } else if (mob.type === "hoglin" || mob.type === "piglin" || mob.type === "wither skeleton") {
    mob.alive = false;
    say(`${mob.type} defeated.`);
  } else if (mob.type === "player") {
    mob.alive = false;
    say("Armoured player defeated.");
  } else if (mob.type === "wemmbu") {
    mob.hp = (mob.hp || 6) - 1;
    if (mob.hp <= 0) {
      mob.alive = false;
      say("WEMBUU: this isnt over");
    } else {
      say(`You hit WEMBUU. ${mob.hp} hits left.`);
    }
  } else if (mob.type === "zombified piglin") {
    if (!mob.angry) {
      mob.angry = true;
      damagePlayer(20, "You angered a zombified piglin.");
      drawWorld();
      return;
    }
    mob.alive = false;
    say("Zombified piglin defeated.");
  } else if (mob.type === "ghast") {
    mob.alive = false;
    say("Ghast defeated before another fireball could launch.");
  } else if (mob.type === "blaze") {
    if (inventory.sword < 1) {
      say("The blaze is too dangerous. Find the sword in the mineshaft first.");
      return;
    }
    mob.alive = false;
    inventory.blazeRod += 1;
    say("Blaze defeated. You got a blaze rod.");
  } else if (mob.type === "dragon") {
    if (inventory.sword < 1 || inventory.eye < 1) {
      say("The dragon needs a sword and Ender courage. Bring a sword and an Eye.");
      return;
    }
    mob.hp -= 1;
    say(`You hit the Ender Dragon. ${mob.hp} hits left.`);
    if (mob.hp <= 0) {
      mob.alive = false;
      dragonDefeated = true;
      say("The Ender Dragon is defeated. You beat the game.");
    }
  }
  updateInventory();
  advanceMobs();
  drawWorld();
}

function useStructure(structure) {
  if (dimension === "challenge" && structure.type === "chest") {
    lootChallengeChest(structure);
    return;
  }
  if (structure.type === "mineshaft") {
    if (structure.used) {
      say("The mineshaft chest is empty, but the rails still creak.");
      return;
    }
    structure.used = true;
    inventory.sword = 1;
    updateInventory();
    say("You found a sword in the mineshaft chest.");
    return;
  }

  if (structure.type === "village") {
    enterVillageHouse(structure);
    return;
  }

  if (structure.type === "bed") {
    cycleStart = Date.now();
    lastNightState = false;
    say("You used the bed. Night skipped to morning.");
    drawWorld();
    return;
  }

  if (structure.type === "couch") {
    const eightMinuteCycle = 480000;
    cycleStart = Date.now() - eightMinuteCycle / 2;
    updateDayNightProgress();
    say("You used the couch. Day skipped forward into night.");
    drawWorld();
    return;
  }

  if (structure.type === "chest") {
    lootVillageChest(structure);
    return;
  }

  if (structure.type === "door") {
    leaveVillageHouse();
    return;
  }

  if (structure.type === "ruinedPortal") {
    lootRuinedPortal(structure);
    return;
  }

  if (structure.type === "stronghold") {
    if (!strongholdRevealed) {
      say("This strange stone maze is sealed. Use an Eye of Ender first.");
      return;
    }
    if (inventory.eye < 1) {
      say("The End portal needs an Eye of Ender.");
      return;
    }
    inventory.eye -= 1;
    updateInventory();
    changeDimension("end", 4, 8, "The portal opens. You enter the End. Find the dragon.");
    return;
  }

  if (structure.type === "fortress") {
    say("Nether fortress found. A blaze is guarding the bridge.");
    return;
  }

  if (structure.type === "bastion") {
    say("Bastion found. Piglins are charging to defend their gold.");
    mobs.nether
      .filter((mob) => mob.type === "piglin" && Math.abs(mob.x - structure.x) < 10)
      .forEach((mob) => {
        mob.angry = true;
      });
    advanceMobs();
    drawWorld();
    return;
  }

  if (structure.type === "portal") {
    if (dimension === "nether") {
      changeDimension("overworld", 58, 7, "You step back through Freddie's portal into the overworld.");
      return;
    }
    say(dragonDefeated ? "The portal hums. The realm is safe." : "The End is silent. The dragon is still here.");
  }

  if (structure.type === "endCity") {
    if (structure.used) {
      say("The End City chest is empty. Your wings are already yours.");
      return;
    }
    structure.used = true;
    inventory.wings = 1;
    updateInventory();
    say("You found wings in the purple End City. You can glide across the islands now.");
  }
}

function lootChallengeChest(chest) {
  if (chest.used) {
    say("Challenge chest is empty.");
    return;
  }
  chest.used = true;
  if (challengeMode === "Zombie Horde") {
    inventory.sword = 1;
    say("You grabbed a sword. The horde is coming.");
  } else if (challengeMode === "Skyblock") {
    inventory.ice = 1;
    inventory.lavaBucket = 1;
    inventory.planks = 6;
    say("Skyblock chest: ice, lava, and planks. Make stone and bridge outward.");
  } else if (challengeMode === "DonutSMP") {
    inventory.wood += 5;
    inventory.stone += 5;
    challengeCoins += 10;
    say("Shop starter kit found. Coins: 10.");
  } else {
    inventory.torch += 2;
    say("Challenge chest looted.");
  }
  updateInventory();
}

function enterVillageHouse(structure) {
  villageReturn = { x: player.x, y: player.y };
  currentVillageHouse = structure;
  dimension = "house";
  world = makeVillageHouse();
  worlds.house = world;
  structures.house = [
    { type: "bed", x: 5, y: 9, used: false },
    { type: "couch", x: 10, y: 9, used: false },
    { type: "chest", x: 15, y: 9, used: structure.looted },
    { type: "door", x: 21, y: 9, used: false },
  ];
  mobs.house = [];
  player.x = 3;
  player.y = 9;
  cameraX = 0;
  cameraY = 0;
  say("You entered a villager house. Use the bed or open the chest.");
  drawWorld();
}

function leaveVillageHouse() {
  dimension = "overworld";
  world = worlds.overworld;
  player.x = villageReturn?.x || currentVillageHouse?.x || 2;
  player.y = villageReturn?.y || 7;
  villageReturn = null;
  currentVillageHouse = null;
  say("You stepped back into the village.");
  drawWorld();
}

function lootVillageChest(chest) {
  if (chest.used) {
    say("The village chest is empty.");
    return;
  }
  chest.used = true;
  if (currentVillageHouse) currentVillageHouse.looted = true;
  const loot = [
    ["wood", 2 + Math.floor(Math.random() * 5)],
    ["planks", 2 + Math.floor(Math.random() * 6)],
    ["coal", Math.floor(Math.random() * 3)],
    ["fish", Math.random() < 0.5 ? 1 + Math.floor(Math.random() * 3) : 0],
    ["seeds", Math.random() < 0.6 ? 1 + Math.floor(Math.random() * 4) : 0],
    ["emerald", Math.random() < 0.25 ? 1 : 0],
    ["torch", 1 + Math.floor(Math.random() * 4)],
  ].filter(([, amount]) => amount > 0);
  loot.forEach(([item, amount]) => {
    inventory[item] += amount;
  });
  updateInventory();
  say(`Chest loot: ${loot.map(([item, amount]) => `${amount} ${item}`).join(", ")}.`);
}

function lootRuinedPortal(structure) {
  if (structure.used) {
    say("The ruined portal chest is empty.");
    return;
  }
  structure.used = true;
  inventory.obsidian += 1 + Math.floor(Math.random() * 3);
  inventory.goldTools += 1;
  if (Math.random() < 0.4) inventory.gold += 1;
  updateInventory();
  say("Ruined portal looted. You found obsidian and gold tools.");
}

function changeDimension(nextDimension, x, y, message) {
  dimension = nextDimension;
  world = worlds[dimension];
  if (dimension !== "nether") fireballs = [];
  player.x = x;
  player.y = y;
  cameraX = 0;
  cameraY = 0;
  say(message);
  drawWorld();
}

function dimensionName() {
  if (dimension === "challenge") return challengeMode || "Challenge";
  if (dimension === "house") return "Villager House";
  if (dimension === "server") return activeServer || "Server";
  if (dimension === "build") return "Build Battle";
  return dimension === "overworld" ? "Overworld" : dimension === "nether" ? "Nether" : "The End";
}

function clickCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = Math.floor(((event.clientX - rect.left) * scaleX) / tile + cameraX);
  const y = Math.floor(((event.clientY - rect.top) * scaleY) / tile + cameraY);
  const distance = Math.abs(player.x - x) + Math.abs(player.y - y);
  if (buildMode) {
    placeBuildBlock(x, y);
  } else if (dimension === "challenge" && actionMode === "place") {
    placeClickedBlock(x, y);
  } else if (dimension === "challenge" && actionMode === "break") {
    breakBlock({ x, y });
  } else if (distance <= 4 && world[y] && breakable.has(world[y][x])) {
    breakBlock({ x, y });
  } else {
    say("Click a nearby block to break it.");
  }
}

function placeClickedBlock(x, y) {
  if (!selectedInventoryItem || !placeableItems.has(selectedInventoryItem) || inventory[selectedInventoryItem] < 1) {
    say("Hold a placeable block first.");
    return;
  }
  if (!world[y] || world[y][x] !== "air") {
    say("Pick an empty spot.");
    return;
  }
  if (challengeMode === "Skyblock" && selectedInventoryItem === "lavaBucket") {
    world[y][x] = "lava";
    say("Placed lava.");
    drawWorld();
    return;
  }
  world[y][x] = selectedInventoryItem;
  inventory[selectedInventoryItem] -= 1;
  updateInventory();
  drawWorld();
}

function startGame() {
  firstPersonMode = true;
  buildMode = false;
  buildStarted = false;
  buildResultShown = false;
  buildOpponentPlan = [];
  buildOpponentStep = 0;
  lastOpponentBuildAt = 0;
  buildPicker.classList.remove("is-open");
  buildPicker.setAttribute("aria-hidden", "true");
  challengePicker.classList.remove("is-open");
  challengePicker.setAttribute("aria-hidden", "true");
  challengeShop.classList.remove("is-open");
  buildTools.classList.remove("is-open");
  serverPanel.classList.remove("is-open");
  if (buildTimer) {
    window.clearInterval(buildTimer);
    buildTimer = null;
  }
  if (challengeTimer) {
    window.clearInterval(challengeTimer);
    challengeTimer = null;
  }
  challengeMode = null;
  stopServerAi();
  if (!started) {
    makeWorlds();
    started = true;
  }
  if (!timeTimer) {
    timeTimer = window.setInterval(() => {
      updateDayNightProgress();
      if (gameSection.classList.contains("is-open")) drawWorld();
    }, 1000);
  }
  if (!hungerTimer) {
    hungerTimer = window.setInterval(() => {
      if (!isDead && gameSection.classList.contains("is-open")) changeHunger(-1);
    }, 120000);
  }
  if (!mobTimer) {
    mobTimer = window.setInterval(() => {
      if (!isDead && gameSection.classList.contains("is-open") && !buildMode) {
        advanceMobs();
        drawWorld();
      }
    }, 1000);
  }
  if (!animalTimer) {
    animalTimer = window.setInterval(() => {
      if (!isDead && gameSection.classList.contains("is-open") && dimension === "overworld") {
        advanceAnimals();
        drawWorld();
      }
    }, 1400);
  }
  gameSection.classList.add("is-open");
  say("Teleported. Find the mineshaft sword, deep obsidian, Freddie's portal, a blaze rod, the stronghold, and the dragon.");
  updateInventory();
  updateHealth();
  drawWorld();
  gameSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

function startOgGame() {
  firstPersonMode = false;
  startGame();
  firstPersonMode = false;
  modeTitle.textContent = "OG";
  modeMessage.textContent = messages.OG;
  say("OG 2D view is back. Arrows move like the classic realm.");
  drawWorld();
}

function openBuildPicker() {
  gameSection.classList.add("is-open");
  serverPanel.classList.remove("is-open");
  stopServerAi();
  buildPicker.classList.add("is-open");
  buildPicker.setAttribute("aria-hidden", "false");
  buildCharacterList.innerHTML = characters
    .filter((character) => character.name !== "Adri")
    .map((character) => `<button type="button" data-build-character="${character.name}">${character.name}</button>`)
    .join("");
  buildCharacterList.querySelectorAll("[data-build-character]").forEach((button) => {
    button.addEventListener("click", () => startBuildBattle(button.dataset.buildCharacter));
  });
  say("Choose who you want to build against.");
  gameSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

function openServers() {
  gameSection.classList.add("is-open");
  buildPicker.classList.remove("is-open");
  buildPicker.setAttribute("aria-hidden", "true");
  buildTools.classList.remove("is-open");
  serverPanel.classList.add("is-open");
  renderServers();
  say(activeServer ? `Connected to ${activeServer}.` : "Pick a server to join. This is a local lobby for now.");
  gameSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

function openChallenges() {
  gameSection.classList.add("is-open");
  challengeShop.classList.remove("is-open");
  challengePicker.classList.add("is-open");
  challengePicker.setAttribute("aria-hidden", "false");
  const names = ["DonutSMP", "Oneblock", "Skyblock", "2B2T", "Zombie Horde", "WEMBUU THE GREAT"];
  challengeList.innerHTML = names.map((name) => `<button type="button" data-challenge="${name}">${name}</button>`).join("");
  challengeList.querySelectorAll("[data-challenge]").forEach((button) => {
    button.addEventListener("click", () => startChallenge(button.dataset.challenge));
  });
  say("Choose a challenge.");
  gameSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

function startChallenge(name) {
  firstPersonMode = false;
  challengeMode = name;
  challengeCoins = 0;
  challengeBreaks = 0;
  challengeTraders = [];
  shopOpen = false;
  actionMode = "break";
  challengePicker.classList.remove("is-open");
  challengePicker.setAttribute("aria-hidden", "true");
  dimension = "challenge";
  world = makeChallengeWorld(name);
  worlds.challenge = world;
  structures.challenge = makeChallengeStructures(name);
  mobs.challenge = makeChallengeMobs(name);
  challengeTraders = makeChallengeTraders(name);
  resetChallengeInventory(name);
  player.x = name === "Oneblock" ? 8 : 5;
  player.y = name === "Oneblock" ? 7 : name === "Skyblock" ? 7 : 8;
  player.health = 200;
  cameraX = 0;
  cameraY = 0;
  challengeStartedAt = Date.now();
  challengeShop.classList.toggle("is-open", name === "DonutSMP");
  renderChallengeShop();
  if (challengeTimer) window.clearInterval(challengeTimer);
  challengeTimer = window.setInterval(updateChallenge, 1000);
  updateInventory();
  updateHealth();
  say(`${name} started. Break mode selected.`);
  drawWorld();
}

function makeChallengeWorld(name) {
  if (name === "Oneblock") {
    return Array.from({ length: 14 }, (_, y) => Array.from({ length: 24 }, (_, x) => (x === 8 && y === 8 ? "grass" : "air")));
  }
  if (name === "Skyblock") {
    return Array.from({ length: 18 }, (_, y) =>
      Array.from({ length: 36 }, (_, x) => {
        if (x >= 5 && x < 13 && y === 8) return "grass";
        if (x >= 5 && x < 13 && (y === 9 || y === 10)) return (x + y) % 5 === 0 ? "iron" : "stone";
        if ((x === 7 || x === 8) && (y === 6 || y === 7)) return "wood";
        if (x >= 6 && x <= 9 && y === 5) return "leaves";
        return "air";
      }),
    );
  }
  if (name === "2B2T") {
    return Array.from({ length: 18 }, (_, y) =>
      Array.from({ length: 70 }, (_, x) => {
        if (y < 9) return "air";
        if ((x + y) % 9 === 0) return "lava";
        if (y > 14) return "obsidian";
        return (x + y) % 4 === 0 ? "netherrack" : "stone";
      }),
    );
  }
  if (name === "DonutSMP") return makeDonutWorld(120);
  if (name === "Zombie Horde" || name === "WEMBUU THE GREAT") return makeBuildWorld();
  return makeBuildWorld();
}

function makeDonutWorld(width) {
  return Array.from({ length: 28 }, (_, y) =>
    Array.from({ length: width }, (_, x) => {
      if (y < 8) return "air";
      if (y === 8) return "grass";
      if (y < 12) return (x + y) % 5 === 0 ? "stone" : "dirt";
      if ((x * 7 + y * 11) % 41 === 0) return "diamond";
      if ((x * 5 + y * 13) % 31 === 0) return "gold";
      if ((x * 3 + y * 17) % 23 === 0) return "iron";
      if ((x + y) % 17 === 0) return "coal";
      if ((x + y) % 11 === 0 && y > 15) return "air";
      return "stone";
    }),
  );
}

function makeChallengeStructures(name) {
  if (name === "Skyblock") return [{ type: "chest", x: 8, y: 7, used: false }];
  if (name === "Zombie Horde") return [{ type: "chest", x: 7, y: 8, used: false }];
  if (name === "DonutSMP") return [{ type: "chest", x: 14, y: 8, used: false }];
  return [];
}

function makeChallengeMobs(name) {
  if (name === "2B2T") {
    return Array.from({ length: 7 }, (_, index) => ({ type: "player", x: 14 + index * 6, y: 8, alive: true, hp: 2 }));
  }
  if (name === "Zombie Horde") {
    return Array.from({ length: 12 }, (_, index) => ({ type: "zombie", x: 15 + index * 3, y: 8, alive: true }));
  }
  if (name === "WEMBUU THE GREAT") {
    return [{ type: "wemmbu", x: 18, y: 8, alive: true, hp: 8, moveCooldown: 5 }];
  }
  return [];
}

function makeChallengeTraders(name) {
  if (name !== "DonutSMP") return [];
  return [
    { name: "Trader Ava", x: 12, y: 8, color: "#3b8edb", hair: "#6b4a2f", dir: 1, route: [8, 28] },
    { name: "Trader Max", x: 34, y: 8, color: "#d68635", hair: "#24201c", dir: -1, route: [24, 48] },
    { name: "Trader Lux", x: 58, y: 8, color: "#44bd32", hair: "#3c2a1e", dir: 1, route: [50, 76] },
  ];
}

function resetChallengeInventory(name) {
  Object.keys(inventory).forEach((key) => {
    inventory[key] = 0;
  });
  if (name === "WEMBUU THE GREAT") {
    inventory.sword = 1;
    inventory.goldTools = 1;
  }
  if (name === "Skyblock") {
    inventory.ice = 1;
    inventory.lavaBucket = 1;
  }
}

function updateChallenge() {
  if (dimension !== "challenge") return;
  if (challengeMode === "DonutSMP" && Math.random() < 0.35) {
    challengeCoins += 1 + Math.floor(Math.random() * 8);
    say(`AI bought supplies from your shop. Coins: ${challengeCoins}.`);
    renderChallengeShop();
  }
  if (challengeMode === "DonutSMP") {
    advanceChallengeTraders();
    extendDonutWorld();
  }
  if (challengeMode === "2B2T" && Date.now() - challengeStartedAt >= 300000) {
    say("2B2T survived for 5 minutes. You win.");
    window.clearInterval(challengeTimer);
  }
  if (challengeMode === "Zombie Horde" && mobs.challenge.every((mob) => !mob.alive)) {
    comingSoonButton.hidden = false;
    say("Zombie Horde cleared. Secret Coming Soon button unlocked.");
    window.clearInterval(challengeTimer);
  }
  if (challengeMode === "WEMBUU THE GREAT") {
    const wemmbu = mobs.challenge.find((mob) => mob.type === "wemmbu" && mob.alive);
    if (wemmbu && Date.now() - challengeStartedAt > 5000 && Math.random() < 0.35) {
      damagePlayer(wemmbuFlying ? 50 : 20, wemmbuFlying ? "WEMBUU dives with wings." : "WEMBUU slashes you.");
      wemmbuFlying = !wemmbuFlying;
    }
  }
  drawWorld();
}

function advanceChallengeTraders() {
  challengeTraders.forEach((trader) => {
    trader.x += trader.dir;
    if (trader.x <= trader.route[0] || trader.x >= trader.route[1]) trader.dir *= -1;
    if (Math.abs(trader.x - player.x) <= 3 && Math.random() < 0.25) {
      const offer = ["wood", "stone", "iron"][Math.floor(Math.random() * 3)];
      say(`${trader.name}: I will buy ${offer}, or sell food and tools at the shop.`);
    }
  });
}

function extendDonutWorld() {
  if (player.x < world[0].length - 18) return;
  const start = world[0].length;
  world.forEach((row, y) => {
    for (let x = start; x < start + 60; x += 1) {
      row.push(makeDonutWorld(start + 60)[y][x]);
    }
  });
  challengeTraders.push({ name: "Trader New", x: start + 16, y: 8, color: "#b83bd6", hair: "#53235f", dir: 1, route: [start + 8, start + 36] });
  say("DonutSMP expanded with more caves, ores, and traders.");
}

function renderChallengeShop() {
  if (challengeMode !== "DonutSMP") {
    shopList.innerHTML = "";
    return;
  }
  shopToggle.textContent = `Coins: ${challengeCoins}`;
  shopList.innerHTML = shopOpen
    ? `
      <div class="server-card"><strong>Sell Wood</strong><span>+2 coins each</span><button type="button" data-shop="sellWood">Sell</button></div>
      <div class="server-card"><strong>Sell Stone</strong><span>+2 coins each</span><button type="button" data-shop="sellStone">Sell</button></div>
      <div class="server-card"><strong>Sell Ore</strong><span>+10 coins each</span><button type="button" data-shop="sellOre">Sell</button></div>
      <div class="server-card"><strong>Buy Food</strong><span>8 coins</span><button type="button" data-shop="buyFood">Buy</button></div>
      <div class="server-card"><strong>Buy Pickaxe</strong><span>20 coins</span><button type="button" data-shop="buyPickaxe">Buy</button></div>
    `
    : "";
  shopList.querySelectorAll("[data-shop]").forEach((button) => {
    button.addEventListener("click", () => useShop(button.dataset.shop));
  });
}

function useShop(action) {
  if (action === "sellWood" && inventory.wood > 0) {
    challengeCoins += inventory.wood * 2;
    inventory.wood = 0;
  } else if (action === "sellStone" && inventory.stone > 0) {
    challengeCoins += inventory.stone * 2;
    inventory.stone = 0;
  } else if (action === "sellOre" && totalOres() > 0) {
    challengeCoins += totalOres() * 10;
    [...oreTypes].forEach((ore) => {
      inventory[ore] = 0;
    });
  } else if (action === "buyFood" && challengeCoins >= 8) {
    challengeCoins -= 8;
    inventory.cookedFood += 2;
  } else if (action === "buyPickaxe" && challengeCoins >= 20) {
    challengeCoins -= 20;
    inventory.pickaxe += 1;
  } else {
    say("Shop trade failed. Check coins or items.");
    return;
  }
  updateInventory();
  renderChallengeShop();
  say(`Trade complete. Coins: ${challengeCoins}.`);
}

function renderServers() {
  friendlyFireToggle.textContent = `Friendly Fire: ${friendlyFire ? "On" : "Off"}`;
  friendlyFireToggle.classList.toggle("off", !friendlyFire);
  friendlyFireToggle.setAttribute("aria-pressed", String(friendlyFire));
  serverList.innerHTML = multiplayerServers
    .map(
      (server) => `
        <div class="server-card${activeServer === server.name ? " active" : ""}">
          <div>
            <strong>${server.name}</strong>
            <span>${server.biome} - ${server.players.length + 1}/8 players - ${server.ping}</span>
            <span>${server.players.join(", ")}${activeServer === server.name ? ", You" : ""}</span>
          </div>
          <button type="button" data-server="${server.name}">${activeServer === server.name ? "Joined" : "Join"}</button>
        </div>
      `,
    )
    .join("");
  serverList.querySelectorAll("[data-server]").forEach((button) => {
    button.addEventListener("click", () => joinServer(button.dataset.server));
  });
}

function joinServer(name) {
  activeServer = name;
  teleportToServer(name);
  renderServers();
  say(`${name}: ${serverIntro(name)} Friendly fire is ${friendlyFire ? "on" : "off"}.`);
}

function serverIntro(name) {
  if (name === "Oak Spawn") return "Adam and Raya are walking around and building houses.";
  if (name === "Deep Mines") return "Reggie and Julian are placing torches through the dark mine.";
  return "Freddie and Sebastian are wearing iron armor and fighting piglins and hoglins.";
}

function teleportToServer(name) {
  buildMode = false;
  buildStarted = false;
  buildTools.classList.remove("is-open");
  dimension = "server";
  world = makeServerWorld(name);
  structures.server = [];
  mobs.server = makeServerMobs(name);
  fireballs = [];
  serverActors = makeServerActors(name);
  serverBuildPlan = name === "Oak Spawn" ? makeServerBuildPlan() : [];
  serverBuildStep = 0;
  serverAiTick = 0;
  player.x = name === "Portal Run" ? 5 : 4;
  player.y = name === "Deep Mines" ? 10 : 9;
  player.health = 200;
  player.hunger = 10;
  cameraX = 0;
  cameraY = 0;
  gameSection.classList.add("is-open");
  updateHealth();
  startServerAi();
  drawWorld();
}

function makeServerWorld(name) {
  if (name === "Deep Mines") {
    return Array.from({ length: 18 }, (_, y) =>
      Array.from({ length: 70 }, (_, x) => {
        if (y >= 4 && y <= 11) return "air";
        if (y === 12) return x % 9 === 0 ? "coal" : "stone";
        return "stone";
      }),
    );
  }

  if (name === "Portal Run") {
    return Array.from({ length: 16 }, (_, y) =>
      Array.from({ length: 76 }, (_, x) => {
        if (y < 9) return "air";
        if (y === 10 && x > 32 && x < 43) return "lava";
        return y === 9 ? "netherrack" : x % 11 === 0 ? "quartz" : "netherrack";
      }),
    );
  }

  const map = makeBuildWorld();
  [7, 13, 34, 43].forEach((x) => addTree(map, x));
  return map;
}

function makeServerActors(name) {
  const actorMap = {
    "Oak Spawn": [
      { name: "Adam", x: 12, y: 9, color: "#44bd32", hair: "#3c2a1e", route: [9, 18], dir: 1, task: "build" },
      { name: "Raya", x: 31, y: 9, color: "#d68635", hair: "#24201c", route: [27, 39], dir: -1, task: "build" },
    ],
    "Deep Mines": [
      { name: "Reggie", x: 14, y: 10, color: "#b77038", hair: "#8e552c", route: [8, 28], dir: 1, task: "torch" },
      { name: "Julian", x: 35, y: 10, color: "#3b8edb", hair: "#6b4a2f", route: [30, 55], dir: -1, task: "torch" },
    ],
    "Portal Run": [
      { name: "Freddie", x: 16, y: 8, color: "#5b4bd6", hair: "#403275", route: [10, 35], dir: 1, task: "fight", armor: "iron" },
      { name: "Sebastian", x: 25, y: 8, color: "#b83bd6", hair: "#53235f", route: [19, 49], dir: 1, task: "fight", armor: "iron" },
    ],
  };
  return actorMap[name].map((actor) => ({ ...actor, tick: 0 }));
}

function makeServerMobs(name) {
  if (name !== "Portal Run") return [];
  return [
    { type: "hoglin", x: 30, y: 8, alive: true, hp: 2 },
    { type: "piglin", x: 39, y: 8, alive: true, hp: 2 },
    { type: "hoglin", x: 48, y: 8, alive: true, hp: 2 },
    { type: "piglin", x: 56, y: 8, alive: true, hp: 2 },
  ];
}

function makeServerBuildPlan() {
  const houses = [
    { x: 11, rows: [" ppp ", "wwwww", "w p w", "w   w"] },
    { x: 32, rows: ["  s  ", " sps ", "wwwww", "w p w", "w   w"] },
  ];
  const key = { w: "wood", p: "planks", s: "stone" };
  const blocks = [];
  houses.forEach((house) => {
    house.rows.forEach((row, rowIndex) => {
      [...row].forEach((symbol, colIndex) => {
        if (key[symbol]) blocks.push({ x: house.x + colIndex, y: 9 - house.rows.length + 1 + rowIndex, type: key[symbol] });
      });
    });
  });
  return blocks.sort((a, b) => b.y - a.y || a.x - b.x);
}

function startServerAi() {
  stopServerAi();
  serverAiTimer = window.setInterval(() => {
    advanceServerAi();
    drawWorld();
  }, 700);
}

function stopServerAi() {
  if (!serverAiTimer) return;
  window.clearInterval(serverAiTimer);
  serverAiTimer = null;
}

function advanceServerAi() {
  if (dimension !== "server") return;
  serverAiTick += 1;
  serverActors.forEach((actor) => {
    actor.tick += 1;
    if (actor.tick % 2 === 0) {
      actor.x += actor.dir;
      if (actor.x <= actor.route[0] || actor.x >= actor.route[1]) actor.dir *= -1;
    }
    if (actor.task === "torch" && serverAiTick % 3 === 0) placeServerTorch(actor);
    if (actor.task === "fight" && serverAiTick % 2 === 0) actorFightMob(actor);
  });
  if (activeServer === "Oak Spawn") advanceServerBuild();
}

function advanceServerBuild() {
  if (serverBuildStep >= serverBuildPlan.length) return;
  for (let i = 0; i < 2 && serverBuildStep < serverBuildPlan.length; i += 1) {
    const block = serverBuildPlan[serverBuildStep];
    if (world[block.y]?.[block.x] === "air") world[block.y][block.x] = block.type;
    serverBuildStep += 1;
  }
}

function placeServerTorch(actor) {
  const x = actor.x + actor.dir;
  const y = actor.y;
  if (world[y]?.[x] === "air") world[y][x] = "torch";
}

function actorFightMob(actor) {
  const target = mobs.server.find((mob) => mob.alive && Math.abs(mob.x - actor.x) <= 5);
  if (!target) return;
  actor.dir = Math.sign(target.x - actor.x) || actor.dir;
  if (Math.abs(target.x - actor.x) > 1) {
    actor.x += actor.dir;
    return;
  }
  actor.attackFrame = 8;
  target.attackFrame = 8;
  target.hp -= 1;
  if (target.hp <= 0) {
    target.alive = false;
    say(`${actor.name} defeated a ${target.type}.`);
  }
}

function toggleFriendlyFire() {
  friendlyFire = !friendlyFire;
  renderServers();
  say(`Friendly fire is now ${friendlyFire ? "on" : "off"}.`);
}

function startBuildBattle(name) {
  if (buildTimer) {
    window.clearInterval(buildTimer);
    buildTimer = null;
  }
  buildOpponent = characters.find((character) => character.name === name);
  buildPicker.classList.remove("is-open");
  buildPicker.setAttribute("aria-hidden", "true");
  buildMode = true;
  buildStarted = false;
  buildResultShown = false;
  buildOpponentPlan = getOpponentBuildPlan(name);
  buildOpponentStep = 0;
  lastOpponentBuildAt = 0;
  buildMaterial = "wood";
  buildInventory = { wood: 64, planks: 64, stone: 64 };
  buildTools.classList.add("is-open");
  dimension = "build";
  world = makeBuildWorld();
  structures.build = [];
  mobs.build = [];
  player.x = 6;
  player.y = 9;
  player.health = 200;
  cameraX = 0;
  cameraY = 0;
  updateBuildButtons();
  drawWorld();
  runBuildCountdown(3);
}

function runBuildCountdown(number) {
  if (number <= 0) {
    buildStarted = true;
    buildEndAt = Date.now() + 180000;
    lastOpponentBuildAt = Date.now();
    say(`${buildOpponent.name}: Build! You have 3 minutes. You can place up to 10 blocks away.`);
    buildTimer = window.setInterval(updateBuildTimer, 1000);
    return;
  }
  say(`${buildOpponent.name}: ${number}...`);
  window.setTimeout(() => runBuildCountdown(number - 1), 1000);
}

function updateBuildTimer() {
  if (!buildMode || !buildStarted) return;
  advanceOpponentBuild();
  const remaining = Math.max(0, Math.ceil((buildEndAt - Date.now()) / 1000));
  if (remaining <= 0) {
    window.clearInterval(buildTimer);
    buildTimer = null;
    endBuildBattle();
    return;
  }
  const minutes = Math.floor(remaining / 60);
  const seconds = String(remaining % 60).padStart(2, "0");
  modeMessage.textContent = `Build battle vs ${buildOpponent.name}: ${minutes}:${seconds}`;
}

function endBuildBattle() {
  if (buildResultShown) return;
  buildResultShown = true;
  const wins = Math.random() > 0.5;
  say(`${buildOpponent.name}: Time! Your build ${wins ? "wins" : "loses"} this round.`);
  modeMessage.textContent = wins ? "Your build wins." : "Your build loses.";
}

function getOpponentBuildPlan(name) {
  const base = {
    Adam: [
      "  www  ",
      " wpppw ",
      "wpppppw",
      "sspsss ",
      "s  p s ",
      "s    s ",
    ],
    Reggie: [
      "  sss  ",
      " sppps ",
      "sppppps",
      "ww p ww",
      "w  p  w",
      "w     w",
    ],
    Julian: [
      "  s  ",
      " sps ",
      "sppps",
      "s p s",
      "s p s",
      "s   s",
      "s   s",
    ],
    Raya: [
      " ppppp ",
      "ppwwwpp",
      "w  p  w",
      "w  p  w",
      "w     w",
    ],
    Freddie: [
      "sssss",
      "sppps",
      "s p s",
      "s p s",
      "s   s",
      "wwwww",
    ],
    Sebastian: [
      "s   s",
      "sssss",
      "sppps",
      "s p s",
      "s p s",
      "s   s",
    ],
  };
  const rows = base[name] || base.Adam;
  const startX = 16;
  const groundY = 9;
  const key = { w: "wood", p: "planks", s: "stone" };
  const blocks = [];
  rows.forEach((row, rowIndex) => {
    [...row].forEach((symbol, colIndex) => {
      if (key[symbol]) {
        blocks.push({ x: startX + colIndex, y: groundY - rows.length + 1 + rowIndex, type: key[symbol] });
      }
    });
  });
  return blocks.sort((a, b) => b.y - a.y || a.x - b.x);
}

function advanceOpponentBuild() {
  if (!buildOpponentPlan.length || buildOpponentStep >= buildOpponentPlan.length) return;
  if (Date.now() - lastOpponentBuildAt < 1800) return;
  for (let i = 0; i < 2 && buildOpponentStep < buildOpponentPlan.length; i += 1) {
    const block = buildOpponentPlan[buildOpponentStep];
    if (world[block.y] && world[block.y][block.x] === "air") world[block.y][block.x] = block.type;
    buildOpponentStep += 1;
  }
  lastOpponentBuildAt = Date.now();
  drawWorld();
}

function placeBuildBlock(x = player.x + (player.facing === "right" ? 1 : -1), y = player.y) {
  if (!buildMode || !buildStarted) {
    say("Wait for the countdown.");
    return;
  }
  if (Math.abs(player.x - x) + Math.abs(player.y - y) > 10) {
    say("Move within 10 blocks to place that.");
    return;
  }
  if (!world[y] || world[y][x] !== "air" || buildInventory[buildMaterial] < 1) {
    say("Pick an empty nearby spot and a material you still have.");
    return;
  }
  world[y][x] = buildMaterial;
  buildInventory[buildMaterial] -= 1;
  updateBuildButtons();
  actionPulse = 10;
  drawWorld();
}

function updateBuildButtons() {
  buildMaterialButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.buildMaterial === buildMaterial);
    button.textContent = `${button.dataset.buildMaterial}: ${buildInventory[button.dataset.buildMaterial] || 0}`;
  });
}

buttons.forEach((button) => {
  button.addEventListener("click", () => {
    const mode = button.dataset.mode;
    buttons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    modeTitle.textContent = mode;
    modeMessage.textContent = messages[mode];
    if (mode === "Play") startGame();
    if (mode === "OG") startOgGame();
    if (mode === "Build") openBuildPicker();
    if (mode === "Servers") openServers();
    if (mode === "Challenges") openChallenges();
  });
});

document.querySelectorAll(".nav-challenge").forEach((button) => {
  button.addEventListener("click", () => {
    modeTitle.textContent = "Challenges";
    modeMessage.textContent = messages.Challenges;
    openChallenges();
  });
});

controlButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.dataset.action;
    if (action === "up") movePlayer(0, -1);
    if (action === "left") movePlayer(-1, 0);
    if (action === "down") movePlayer(0, 1);
    if (action === "right") movePlayer(1, 0);
    if (action === "break") {
      actionMode = "break";
      if (dimension === "challenge") say("Break mode selected. Click blocks to break.");
      else breakBlock();
    }
    if (action === "place") {
      actionMode = "place";
      say("Place mode selected. Click an empty spot with a held block.");
    }
    if (action === "talk") talk();
    if (action === "use") useOrAttack();
  });
});

respawnButton.addEventListener("click", respawn);
craftGridButton.addEventListener("click", craftFromGrid);

craftButtons.forEach((button) => {
  button.addEventListener("click", () => craft(button.dataset.craft));
});

buildMaterialButtons.forEach((button) => {
  button.addEventListener("click", () => {
    buildMaterial = button.dataset.buildMaterial;
    updateBuildButtons();
  });
});

placeBlockButton.addEventListener("click", () => placeBuildBlock());
friendlyFireToggle.addEventListener("click", toggleFriendlyFire);
shopToggle.addEventListener("click", () => {
  shopOpen = !shopOpen;
  renderChallengeShop();
});

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const actions = {
    arrowup: () => movePlayer(0, -1),
    w: () => movePlayer(0, -1),
    arrowleft: () => movePlayer(-1, 0),
    a: () => movePlayer(-1, 0),
    arrowdown: () => movePlayer(0, 1),
    s: () => movePlayer(0, 1),
    arrowright: () => movePlayer(1, 0),
    d: () => movePlayer(1, 0),
    " ": breakBlock,
    e: talk,
    f: useOrAttack,
    c: () => craft("eye"),
  };
  if (actions[key]) {
    event.preventDefault();
    actions[key]();
  }
});

canvas.addEventListener("click", clickCanvas);
makeWorlds();
updateInventory();
updateHealth();
drawWorld();
