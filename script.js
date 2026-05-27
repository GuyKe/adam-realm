const messages = {
  Play: "Teleporting into the expanded adventure realm.",
  Chat: "Open the campfire talk. Plan the next quest with the team.",
  Build: "Place blocks, raise towers, and make the realm legendary.",
};

const buttons = document.querySelectorAll(".realm-button");
const modeTitle = document.querySelector("#mode-title");
const modeMessage = document.querySelector("#mode-message");
const gameSection = document.querySelector("#game");
const canvas = document.querySelector("#realm-canvas");
const ctx = canvas.getContext("2d");
const dialogue = document.querySelector("#dialogue");
const healthCount = document.querySelector("#health-count");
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
const controlButtons = document.querySelectorAll("[data-action]");
const craftButtons = document.querySelectorAll("[data-craft]");
const buildMaterialButtons = document.querySelectorAll("[data-build-material]");

const tile = 32;
const worldCols = 76;
const worldRows = 32;
const viewCols = canvas.width / tile;
const viewRows = canvas.height / tile;
const oreTypes = new Set(["coal", "iron", "gold", "redstone", "emerald", "diamond", "obsidian"]);
const breakable = new Set([
  "grass",
  "jungleGrass",
  "sand",
  "snow",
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
  "netherrack",
  "soulSand",
  "crimsonNylium",
  "warpedNylium",
  "lava",
  "quartz",
  "endstone",
]);
const blocking = new Set([
  "grass",
  "jungleGrass",
  "sand",
  "snow",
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
  "endstone",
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
  house: 0,
  adriTool: 0,
  wings: 0,
};

const player = {
  x: 2,
  y: 7,
  health: 200,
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
  { type: "fox", x: 35, y: 7 },
  { type: "camel", x: 53, y: 7 },
  { type: "panda", x: 86, y: 7 },
  { type: "penguin", x: 128, y: 7 },
  { type: "crab", x: 168, y: 7 },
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
  worlds = {
    overworld: makeOverworld(),
    nether: makeNether(),
    end: makeEnd(),
  };
  world = worlds[dimension];
}

function makeOverworld() {
  const map = Array.from({ length: worldRows }, (_, y) =>
    Array.from({ length: worldCols }, (_, x) => generateOverworldTile(x, y)),
  );

  [4, 22, 39, 51, 63].forEach((x) => addTree(map, x));
  carveRoom(map, 27, 15, 8, 4);
  carveRoom(map, 8, 22, 11, 4);
  carveRoom(map, 63, 18, 8, 4);
  return map;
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
    if (biome === "desert" || biome === "beach") return "sand";
    if (biome === "snowy") return "snow";
    if (biome === "jungle") return "jungleGrass";
    return "grass";
  }
  if (y < 12) return biome === "desert" || biome === "beach" ? "sand" : (x + y) % 8 === 0 ? "stone" : "dirt";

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

function getOverworldBiome(x) {
  const biomes = ["forest", "desert", "jungle", "snowy", "beach"];
  return biomes[Math.floor(x / 40) % biomes.length];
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
  const generator = dimension === "overworld" ? generateOverworldTile : generateNetherTile;
  world.forEach((row, y) => {
    for (let x = startX; x < startX + 40; x += 1) {
      row.push(generator(x, y));
    }
  });

  if (dimension === "overworld") {
    [startX + 8, startX + 24].forEach((x) => addTree(world, x));
    animals.push(makeAnimalForBiome(startX + 18));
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

function makeAnimalForBiome(x) {
  const animalByBiome = {
    forest: "fox",
    desert: "camel",
    jungle: "panda",
    snowy: "penguin",
    beach: "crab",
  };
  return { type: animalByBiome[getOverworldBiome(x)], x, y: 7 };
}

function tileColor(type) {
  const colors = {
    air: "#7ec0ee",
    grass: "#4b9e35",
    jungleGrass: "#1f8f39",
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
    netherrack: "#8f2e26",
    soulSand: "#82604a",
    crimsonNylium: "#7f1735",
    warpedNylium: "#188b88",
    lava: "#ff6a1f",
    quartz: "#f2e2cf",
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
    ctx.fillStyle = type === "coal" ? "#777" : "#f8ffff";
    roundedRect(px + 8, py + 8, 7, 7, 3);
    roundedRect(px + 18, py + 17, 7, 7, 3);
  }

  if (type === "lava") {
    ctx.fillStyle = "#ffd35a";
    roundedRect(px + 5, py + 12, 8, 6, 3);
    roundedRect(px + 18, py + 7, 9, 7, 3);
  }
}

function drawCharacter(entity, label) {
  const px = toScreenX(entity.x) + 4;
  const py = toScreenY(entity.y) - 20;
  if (px < -tile || px > canvas.width + tile || py < -tile || py > canvas.height + tile) return;

  ctx.fillStyle = entity.color;
  roundedRect(px + 2, py + 28, 20, 24, 5);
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
    camel: "#c99a58",
    panda: "#f6f0df",
    penguin: "#232323",
    crab: "#d84a35",
  };
  ctx.fillStyle = colors[animal.type];
  roundedRect(px, py, 24, 16, 7);
  ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
  roundedRect(px + 5, py + 3, 12, 4, 2);
  ctx.fillStyle = animal.type === "panda" ? "#111" : "#fff";
  roundedRect(px + 5, py + 5, 4, 4, 2);
  ctx.fillStyle = "#111";
  roundedRect(px + 14, py + 5, 3, 3, 2);
  ctx.fillStyle = colors[animal.type];
  roundedRect(px + 2, py + 14, 5, 7, 2);
  roundedRect(px + 17, py + 14, 5, 7, 2);
  if (animal.type === "camel") {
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
  if (actionPulse > 0) actionPulse -= 1;
}

function drawWorld() {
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
  drawHouse();
  characters
    .filter((character) => character.dimension === dimension && (character.name !== "Adri" || player.y > 18 || adriRewarded))
    .forEach((character) => drawCharacter(character, character.name));
  animals.forEach(drawAnimal);
  mobs[dimension].forEach(drawMob);
  if (dimension === "nether") fireballs.forEach(drawFireball);
  drawPlayer();
  drawOverlay();
}

function drawBuildScene() {
  if (!buildOpponent) return;
  drawCharacter({ ...buildOpponent, x: 15, y: 9 }, buildOpponent.name);
}

function getBackgroundColors() {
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
  return ["#7ec0ee", "#a7d7f4", "#10222d"];
}

function drawOverlay() {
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
    ["house", "House"],
    ["adriTool", "Adri Tool"],
    ["wings", "Wings"],
  ];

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
    sword: "Sword: craft 2 planks + 1 stick, or with a table craft 2 iron + 1 stick.",
    pickaxe: "Wood Pickaxe: craft 3 planks + 2 sticks.",
    ironPickaxe: "Iron Pick: with a table, craft 2 sticks + 3 iron, or ask Reggie after 5 ores.",
    diamondPickaxe: "Diamond Pick: with a table, craft 2 sticks + 3 diamonds.",
    eye: "Eye: craft with 1 blaze rod + 1 emerald.",
    blazeRod: "Blaze Rod: defeat a blaze in the Nether fortress.",
    obsidian: "Obsidian: mine very deep with a diamond pickaxe or Adri's tool.",
    wings: "Wings: find the purple End City in the End.",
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
    return item ? `<span>${item[1]}<br>${inventory[item[0]]}</span>` : "<span></span>";
  });
  hotbar.innerHTML = `${slots.join("")}<button type="button" id="hotbar-more">...</button>`;
  document.querySelector("#hotbar-more")?.addEventListener("click", () => {
    const isOpen = inventoryDrawer.classList.toggle("is-open");
    inventoryDrawer.setAttribute("aria-hidden", String(!isOpen));
  });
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
  if (filled.length === 3 && counts.planks === 2 && counts.sticks === 1) return make("sword", 1, "Crafted a wooden sword.");
  if (filled.length === 5 && counts.planks === 3 && counts.sticks === 2) return make("pickaxe", 1, "Crafted a wooden pickaxe.");
  if (size === 9 && filled.length === 3 && counts.iron === 2 && counts.sticks === 1) return make("sword", 1, "Crafted an iron sword.");
  if (size === 9 && filled.length === 5 && counts.sticks === 2 && counts.iron === 3) return make("ironPickaxe", 1, "Crafted an iron pickaxe.");
  if (size === 9 && filled.length === 5 && counts.sticks === 2 && counts.diamond === 3) return make("diamondPickaxe", 1, "Crafted a diamond pickaxe.");

  craftingHint.textContent = "No recipe matches those items.";
}

function updateHealth() {
  healthCount.textContent = Math.max(0, player.health);
}

function isNight() {
  const eightMinuteCycle = 480000;
  return ((Date.now() - cycleStart) % eightMinuteCycle) >= eightMinuteCycle / 2;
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
  player.justJumped = false;
  fireballs = [];
  updateHealth();
  say("Respawned at Adam's Realm with 200 health.");
  drawWorld();
}

function isBlocked(x, y) {
  if (x < 0 || x >= world[0].length || y < 0 || y >= world.length) return true;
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
  let drops = 0;
  while (!isBlocked(player.x, player.y + 1) && drops < 2) {
    player.y += 1;
    drops += 1;
  }
}

function movePlayer(dx, dy) {
  if (isDead) return;
  if (dy < 0 && !isGrounded()) {
    say("You can only jump from the ground.");
    return;
  }
  const nextX = player.x + dx;
  const nextY = player.y + dy;
  if (dx > 0) player.facing = "right";
  if (dx < 0) player.facing = "left";

  if (!isBlocked(nextX, nextY)) {
    advanceTime();
    player.x = nextX;
    player.y = nextY;
    if (dy < 0) {
      player.justJumped = true;
      actionPulse = 8;
    } else {
      applyGravity();
    }
    extendWorldIfNeeded();
    advanceMobs();
    if (player.health > 0) say(`${dimensionName()}: explore, mine, use structures, and talk to characters.`);
    drawWorld();
  }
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
    inventory.wood += type === "wood" ? 1 : 0;
    return type === "wood" ? "You collected wood." : "Leaves broke into air.";
  }
  if (type === "stone" || type === "dirt") inventory[type] += 1;
  if (type === "quartz") {
    inventory.diamond += 1;
    return "Nether quartz sparkled into a diamond-like shard.";
  }
  return `You broke ${type}.`;
}

function breakBlock(target = nearestBreakable()) {
  if (isDead) return;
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
  updateInventory();
  drawWorld();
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

function isAggressive(mob) {
  return (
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
  if (dimension !== "nether" && !(dimension === "overworld" && isNight())) return;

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
      return;
    }

    if (distance <= 8) {
      mob.attackFrame = 6;
      const stepX = Math.sign(player.x - mob.x);
      const stepY = Math.sign(player.y - mob.y);
      if (!blocking.has(world[mob.y]?.[mob.x + stepX])) mob.x += stepX;
      else if (!blocking.has(world[mob.y + stepY]?.[mob.x])) mob.y += stepY;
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

function useOrAttack() {
  if (isDead) return;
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

function attackMob(mob) {
  if (isDead) return;
  advanceTime();
  actionPulse = 10;
  if (mob.type === "zombie") {
    mob.alive = false;
    say("Zombie defeated. Adri will like that.");
  } else if (mob.type === "skeleton" || mob.type === "enderman") {
    mob.alive = false;
    say(`${mob.type} defeated. Night gets a little safer.`);
  } else if (mob.type === "hoglin" || mob.type === "piglin" || mob.type === "wither skeleton") {
    mob.alive = false;
    say(`${mob.type} defeated.`);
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
    if (structure.used) {
      say("The village has already shared supplies.");
      return;
    }
    structure.used = true;
    inventory.wood += 3;
    inventory.stone += 2;
    updateInventory();
    say("Village found. The villagers shared wood and stone.");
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
  } else if (distance <= 4 && world[y] && breakable.has(world[y][x])) {
    breakBlock({ x, y });
  } else {
    say("Click a nearby block to break it.");
  }
}

function startGame() {
  buildMode = false;
  buildStarted = false;
  buildResultShown = false;
  buildOpponentPlan = [];
  buildOpponentStep = 0;
  lastOpponentBuildAt = 0;
  buildPicker.classList.remove("is-open");
  buildPicker.setAttribute("aria-hidden", "true");
  buildTools.classList.remove("is-open");
  if (buildTimer) {
    window.clearInterval(buildTimer);
    buildTimer = null;
  }
  if (!started) {
    makeWorlds();
    started = true;
  }
  if (!timeTimer) {
    timeTimer = window.setInterval(() => {
      if (gameSection.classList.contains("is-open")) drawWorld();
    }, 1000);
  }
  gameSection.classList.add("is-open");
  say("Teleported. Find the mineshaft sword, deep obsidian, Freddie's portal, a blaze rod, the stronghold, and the dragon.");
  updateInventory();
  updateHealth();
  drawWorld();
  gameSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

function openBuildPicker() {
  gameSection.classList.add("is-open");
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
    if (mode === "Build") openBuildPicker();
  });
});

controlButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.dataset.action;
    if (action === "up") movePlayer(0, -1);
    if (action === "left") movePlayer(-1, 0);
    if (action === "down") movePlayer(0, 1);
    if (action === "right") movePlayer(1, 0);
    if (action === "break") breakBlock();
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
