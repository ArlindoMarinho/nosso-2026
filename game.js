/**
 * game.js — Motor 2D 16-Bit estilo Stardew Valley para "Nosso 2026"
 * Inclui: transições orgânicas de grama/terra, 4 estações, cercas, poço, arbustos floridos,
 * prédios 16-bit com telhas/madeira, Brilhinho + Mini Capivara, Ventinho + Macaquinho,
 * diálogos com retratos 16-bit e controles desktop/mobile.
 */

import { CONFIG, MEMORIAS } from './dados.js';
import { createSpriteBank } from './sprites.js';
import { sound } from './audio.js';

const TILE = 32;
const MAP_W = 52;
const MAP_H = 44;

const T_SUMMER = 0;
const T_AUTUMN = 1;
const T_WINTER = 2;
const T_SPRING = 3;
const T_SAND = 4;
const T_WATER = 5;
const T_PATH = 6;
const T_WOOD = 7;
const T_STONE = 8;

const STORAGE_KEY = 'nosso2026_progresso_v1';

const GRASS_EDGE_COLORS = {
  [T_SUMMER]: { main: '#6ec035', light: '#8ed94c', dark: '#3c7a1c' },
  [T_AUTUMN]: { main: '#d98f2b', light: '#f0ae46', dark: '#8f4d11' },
  [T_WINTER]: { main: '#478260', light: '#61a178', dark: '#234a35' },
  [T_SPRING]: { main: '#79c732', light: '#99e04c', dark: '#3e7d18' },
};

function isGrassTile(code) {
  return code === T_SUMMER || code === T_AUTUMN || code === T_WINTER || code === T_SPRING;
}

export class Nosso2026Game {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.callbacks = callbacks;

    this.sprites = createSpriteBank((bank) => {
      this.callbacks.onSpritesReady?.(bank);
    });
    this.map = this.buildMap();
    this.colliders = [];
    this.trees = [];
    this.lamps = [];
    this.buildings = [];
    this.decorations = [];
    this.stardewProps = []; // cercas, poço, tocos, arbustos floridos, caixas

    this.populateWorld();

    this.started = false;
    this.paused = false;
    this.time = 0;
    this.stepSoundTimer = 0;

    this.visited = new Set(this.loadVisited());
    this.finalUnlocked = this.visited.size >= MEMORIAS.length;
    this.finalOpened = false;

    this.leadKey = 'brilhinho';
    const startX = 6.8 * TILE;
    const startY = 36.0 * TILE;

    this.entities = {
      brilhinho: {
        key: 'brilhinho',
        name: CONFIG.casal.ela.nome,
        x: startX,
        y: startY,
        dir: 'right',
        moving: false,
        animTime: 0,
        trail: [],
      },
      ventinho: {
        key: 'ventinho',
        name: CONFIG.casal.ele.nome,
        x: startX - 58,
        y: startY + 6,
        dir: 'right',
        moving: false,
        animTime: 0,
        trail: [],
      },
      capivara: {
        key: 'capivara',
        name: CONFIG.casal.ela.pet,
        owner: 'brilhinho',
        x: startX - 28,
        y: startY - 24,
        dir: 'right',
        moving: false,
        animTime: 0,
        hopOffset: 0,
      },
      macaquinho: {
        key: 'macaquinho',
        name: CONFIG.casal.ele.pet,
        owner: 'ventinho',
        x: startX - 96,
        y: startY + 12,
        dir: 'right',
        moving: false,
        animTime: 0,
        hopOffset: 0,
      },
    };

    this.keys = new Set();
    this.joyVec = { x: 0, y: 0 };
    this.clickTarget = null;
    this.cam = { x: startX, y: startY };

    this.ambientParticles = this.createAmbientParticles();
    this.fxParticles = [];
    this.bubbles = [];
    this.nearbyTarget = null;

    this.bindInputs();
    this.handleResize();
    window.addEventListener('resize', () => this.handleResize());

    this.lastTs = performance.now();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  // ==========================================================================
  // PERSISTÊNCIA
  // ==========================================================================

  loadVisited() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  saveVisited() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...this.visited]));
    } catch {
      // ignora se storage indisponível
    }
  }

  resetProgress() {
    this.visited.clear();
    this.finalUnlocked = false;
    this.finalOpened = false;
    this.saveVisited();
    this.callbacks.onProgressChange?.(this.getProgress());
  }

  getProgress() {
    return {
      visitedIds: [...this.visited],
      count: this.visited.size,
      total: MEMORIAS.length,
      finalUnlocked: this.finalUnlocked,
      leadKey: this.leadKey,
      region: this.getRegionNameAt(this.getLeader().x, this.getLeader().y),
    };
  }

  // ==========================================================================
  // MAPA 16-BIT (52x44 tiles)
  // ==========================================================================

  buildMap() {
    const grid = Array.from({ length: MAP_H }, () => Array(MAP_W).fill(T_SUMMER));

    for (let y = 0; y < MAP_H; y++) {
      for (let x = 0; x < MAP_W; x++) {
        const wX = Math.round(Math.sin(y * 0.45) * 1.4);
        const wY = Math.round(Math.sin(x * 0.35) * 1.1);
        if (y >= 40) {
          grid[y][x] = T_WATER;
        } else if (y >= 36) {
          grid[y][x] = T_SAND;
        } else if (y + wY >= 28) {
          grid[y][x] = x + wX >= 33 ? T_AUTUMN : T_SUMMER;
        } else if (y + wY >= 17) {
          grid[y][x] = x + wX >= 21 ? T_AUTUMN : T_WINTER;
        } else {
          grid[y][x] = x + wX >= 24 ? T_SPRING : T_WINTER;
        }
      }
    }

    for (let x = 0; x < MAP_W; x++) {
      const wave = Math.round(Math.sin(x * 0.35) * 0.8);
      if (wave > 0) grid[35][x] = T_SAND;
      if (wave < 0) grid[39][x] = T_WATER;
    }

    // Rio atravessando o Bosque
    for (let y = 15; y <= 17; y++) {
      for (let x = 0; x <= 23; x++) {
        grid[y][x] = T_WATER;
      }
    }
    // Lago na Primavera
    for (let y = 6; y <= 8; y++) {
      for (let x = 28; x <= 31; x++) {
        grid[y][x] = T_WATER;
      }
    }

    const paintRect = (x1, y1, x2, y2, tile) => {
      for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) {
        for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) {
          if (y >= 0 && y < MAP_H && x >= 0 && x < MAP_W) {
            grid[y][x] = tile;
          }
        }
      }
    };

    // Caminhos de terra dourada estilo fazenda Stardew Valley
    paintRect(5, 35, 31, 36, T_PATH);
    paintRect(18, 36, 20, 41, T_WOOD); // Píer (FEV)
    paintRect(29, 33, 31, 36, T_PATH); // Café (MAR)
    paintRect(30, 33, 41, 34, T_PATH);
    paintRect(39, 22, 41, 34, T_PATH); // Alameda (ABR)
    paintRect(24, 21, 41, 23, T_PATH); // Cine Pipoca (MAI) -> Praça (JUN)
    paintRect(23, 21, 27, 25, T_PATH); // Praça das Lanternas
    paintRect(10, 21, 24, 23, T_PATH); // Cabana (JUL)
    paintRect(10, 12, 12, 22, T_PATH);
    paintRect(10, 14, 12, 18, T_WOOD); // Ponte das Lanternas (AGO)
    paintRect(11, 11, 43, 13, T_PATH); // SET -> OUT -> NOV
    paintRect(42, 7, 44, 13, T_STONE); // Escadaria Dourada
    paintRect(40, 2, 46, 7, T_STONE);  // Mirante de 2026

    return grid;
  }

  populateWorld() {
    this.buildings = [
      {
        type: 'cafe',
        label: 'Café do Pôr do Sol',
        x: 27.6 * TILE,
        y: 28.0 * TILE,
        w: 5.8 * TILE,
        h: 4.5 * TILE,
        solid: { x: 27.9 * TILE, y: 29.6 * TILE, w: 5.2 * TILE, h: 2.7 * TILE },
      },
      {
        type: 'cinema',
        label: 'Cine Pipoca',
        x: 32.8 * TILE,
        y: 16.0 * TILE,
        w: 6.4 * TILE,
        h: 4.6 * TILE,
        solid: { x: 33.0 * TILE, y: 17.6 * TILE, w: 6.0 * TILE, h: 2.8 * TILE },
      },
      {
        type: 'cabin',
        label: 'Cabana da Fogueira',
        x: 4.2 * TILE,
        y: 18.2 * TILE,
        w: 5.5 * TILE,
        h: 4.6 * TILE,
        solid: { x: 4.5 * TILE, y: 20.0 * TILE, w: 4.9 * TILE, h: 2.6 * TILE },
      },
      {
        type: 'gazebo',
        label: 'Mirante de 2026',
        x: 40.2 * TILE,
        y: 1.8 * TILE,
        w: 6.0 * TILE,
        h: 4.2 * TILE,
        solid: null,
      },
    ];

    for (const b of this.buildings) {
      if (b.solid) this.colliders.push(b.solid);
    }

    // Decorações especiais
    this.decorations = [
      { type: 'campfire', x: 15.5 * TILE, y: 20.0 * TILE },
      { type: 'umbrella', x: 13.5 * TILE, y: 37.5 * TILE },
      { type: 'umbrella', x: 24.5 * TILE, y: 37.5 * TILE },
      { type: 'boat', x: 22.8 * TILE, y: 40.9 * TILE },
      { type: 'bench', x: 25.0 * TILE, y: 25.4 * TILE },
      { type: 'picnic', x: 34.5 * TILE, y: 9.0 * TILE },
      { type: 'crops', x: 11.2 * TILE, y: 33.4 * TILE },
      { type: 'crops', x: 13.2 * TILE, y: 33.4 * TILE },
      { type: 'crops', x: 36.2 * TILE, y: 28.4 * TILE },
      { type: 'crops', x: 36.2 * TILE, y: 30.2 * TILE },
      { type: 'sign', x: 6.5 * TILE, y: 34.0 * TILE },
      { type: 'mailbox', x: 10.2 * TILE, y: 22.5 * TILE },
    ];
    this.colliders.push({ x: 15.1 * TILE, y: 19.6 * TILE, w: 0.9 * TILE, h: 0.8 * TILE });

    // Props icônicos de Stardew Valley (poço, cercas, arbustos floridos, tocos, caixas)
    const addProp = (kind, tx, ty, solid = false) => {
      const wx = tx * TILE;
      const wy = ty * TILE;
      this.stardewProps.push({ kind, x: wx, y: wy });
      if (solid) {
        this.colliders.push({ x: wx - 16, y: wy - 14, w: 32, h: 16 });
      }
    };

    // Poço de pedra igual à imagem de referência!
    addProp('well', 21.5, 25.2, true);
    addProp('well', 37.5, 10.2, true);

    // Caixas de entrega e tocos
    addProp('crate', 10.2, 20.2, true);
    addProp('crate', 34.0, 32.0, true);
    addProp('stump', 16.5, 32.5, true);
    addProp('stump', 43.5, 25.5, true);
    addProp('stump', 27.5, 10.0, true);

    // Cercas de madeira estilo fazenda Stardew
    for (let x = 23; x <= 26; x++) addProp('fence', x, 33.2, false);
    for (let x = 29; x <= 32; x++) addProp('fence', x, 19.8, false);
    for (let x = 14; x <= 17; x++) addProp('fence', x, 10.2, false);

    // Arbustos floridos (iguais à imagem de referência!)
    const hedges = [
      [8.5, 33.5], [14.5, 34.2], [22.0, 34.2],
      [22.5, 23.2], [22.5, 24.4], [28.2, 24.4],
      [38.2, 28.0], [38.2, 29.2],
      [30.5, 14.2], [35.5, 14.2], [40.2, 7.2], [45.8, 7.2],
    ];
    for (const [hx, hy] of hedges) addProp('hedge', hx, hy, false);

    // Postes de luz quente
    const lampCoords = [
      [8, 34.5], [17, 34.5], [27, 34.5],
      [38.5, 31], [38.5, 25], [32.6, 20.8], [28, 20.8],
      [23.5, 20.8], [16.5, 20.8], [9.5, 18.2], [12.5, 18.2],
      [9.5, 13.6], [12.5, 13.6], [18, 10.6], [28, 10.6],
      [38.5, 10.6], [41.5, 8], [44.5, 8], [40.5, 5.4], [45.5, 5.4],
    ];
    for (const [tx, ty] of lampCoords) {
      this.lamps.push({ x: tx * TILE, y: ty * TILE });
    }

    // Árvores 16-bit com clusters de folhas
    const candidates = [
      [3, 37, 'treePalm'], [11, 38.2, 'treePalm'], [26, 38, 'treePalm'], [36, 37.5, 'treePalm'], [45, 37.8, 'treePalm'],
      [4, 30.5, 'treeSummer'], [8, 29.5, 'treeSummer'], [13, 31, 'treeSummer'], [18.5, 29.5, 'treeSummer'],
      [23, 30.5, 'treeSummer'], [15, 26.8, 'treeSummer'], [20, 27, 'treeSummer'],
      [34.5, 29.5, 'treeAutumn'], [44.5, 33, 'treeAutumn'], [46.5, 28.5, 'treeAutumn'], [45.5, 23.5, 'treeAutumn'],
      [43.5, 19, 'treeAutumn'], [47.5, 20, 'treeAutumn'], [30.5, 25.8, 'treeAutumn'], [34.5, 26.2, 'treeAutumn'],
      [28.5, 18.2, 'treeAutumn'], [43.5, 27.5, 'treeAutumn'],
      [3, 25, 'treePine'], [6.5, 26.2, 'treePine'], [10.5, 26.2, 'treePine'], [16.5, 25.5, 'treePine'],
      [3, 18.2, 'treePine'], [18.5, 19.2, 'treePine'], [21.5, 18.5, 'treePine'],
      [3, 11, 'treePine'], [6, 10, 'treePine'], [8, 7, 'treePine'], [14, 8, 'treePine'],
      [18.5, 7, 'treePine'], [22.5, 7, 'treePine'], [4, 5, 'treePine'], [11, 4, 'treePine'],
      [26.5, 15.2, 'treeSpring'], [30.5, 15.5, 'treeSpring'], [37.5, 15.2, 'treeSpring'],
      [25.5, 4.5, 'treeSpring'], [33.5, 5, 'treeSpring'], [37.5, 6, 'treeSpring'],
      [47.5, 13, 'treeSpring'], [48.2, 8.8, 'treeSpring'], [48.2, 4.2, 'treeSpring'], [38.2, 3.2, 'treeSpring'],
    ];

    for (const [tx, ty, kind] of candidates) {
      const wx = tx * TILE;
      const wy = ty * TILE;
      this.trees.push({ x: wx, y: wy, kind });
      this.colliders.push({ x: wx - 11, y: wy - 8, w: 22, h: 14 });
    }
  }

  createAmbientParticles() {
    const list = [];
    for (let i = 0; i < 72; i++) {
      const x = Math.random() * MAP_W * TILE;
      const y = Math.random() * MAP_H * TILE;
      const isPetal = x > 24 * TILE && y < 18 * TILE;
      const isLeaf = x > 22 * TILE && y >= 18 * TILE && y < 34 * TILE;
      const isButterfly = i % 7 === 0;
      list.push({
        x,
        y,
        phase: Math.random() * Math.PI * 2,
        speed: 9 + Math.random() * 14,
        type: isButterfly ? 'butterfly' : isPetal ? 'petal' : isLeaf ? 'leaf' : 'firefly',
        color: i % 2 === 0 ? '#ffe57f' : '#ffb8d6',
      });
    }
    return list;
  }

  // ==========================================================================
  // ENTRADAS E CONTROLES
  // ==========================================================================

  bindInputs() {
    window.addEventListener('keydown', (e) => {
      if (!this.started || this.paused) return;
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
        e.preventDefault();
      }
      if (k === 'tab') {
        e.preventDefault();
        this.switchLead();
        return;
      }
      if (k === 'e' || k === ' ' || k === 'enter') {
        this.triggerInteraction();
        return;
      }
      if (k === 'p') {
        this.petAnimals();
        return;
      }
      if (k === 'm') {
        this.callbacks.onToggleAlbum?.();
        return;
      }
      this.keys.add(k);
      this.clickTarget = null;
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.key.toLowerCase());
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      if (!this.started || this.paused) return;
      const rect = this.canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const world = this.screenToWorld(sx, sy);

      const cap = this.entities.capivara;
      if (Math.hypot(world.x - cap.x, world.y - (cap.y - 16)) < 34) {
        this.interactWithPet('capivara');
        return;
      }
      const mac = this.entities.macaquinho;
      if (Math.hypot(world.x - mac.x, world.y - (mac.y - 16)) < 34) {
        this.interactWithPet('macaquinho');
        return;
      }

      for (const mem of MEMORIAS) {
        const mx = (mem.tileX + 0.5) * TILE;
        const my = (mem.tileY + 0.5) * TILE;
        if (Math.hypot(world.x - mx, world.y - my) < 34) {
          const lead = this.getLeader();
          if (Math.hypot(lead.x - mx, lead.y - my) < 76) {
            this.openMemory(mem);
            return;
          }
          this.clickTarget = { x: mx, y: my + 12, autoInteract: mem };
          this.spawnClickRipple(mx, my);
          return;
        }
      }

      const gx = 43.2 * TILE;
      const gy = 4.5 * TILE;
      if (Math.hypot(world.x - gx, world.y - gy) < 42) {
        const lead = this.getLeader();
        if (Math.hypot(lead.x - gx, lead.y - gy) < 85) {
          this.tryOpenFinalLetter();
          return;
        }
        this.clickTarget = { x: gx, y: gy + 16, autoInteractFinal: true };
        this.spawnClickRipple(gx, gy);
        return;
      }

      this.clickTarget = { x: world.x, y: world.y };
      this.spawnClickRipple(world.x, world.y);
    });
  }

  setJoystickVector(vx, vy) {
    this.joyVec.x = vx;
    this.joyVec.y = vy;
    if (Math.hypot(vx, vy) > 0.1) this.clickTarget = null;
  }

  startGame() {
    this.started = true;
    this.paused = false;
    sound.startMusic();
    sound.playMemoryOpen();
    this.callbacks.onDialogue?.({
      speakerKey: 'brilhinho',
      speakerName: CONFIG.casal.ela.nome,
      text: 'Bem-vindo ao Nosso 2026! Vamos passear juntos com a mini capivara e o macaquinho pelas nossas memórias!',
    });
    this.callbacks.onProgressChange?.(this.getProgress());
  }

  setPaused(flag) {
    this.paused = flag;
    if (flag) {
      this.keys.clear();
      this.joyVec = { x: 0, y: 0 };
      this.clickTarget = null;
    }
  }

  getLeader() {
    return this.entities[this.leadKey];
  }

  getPartner() {
    return this.entities[this.leadKey === 'brilhinho' ? 'ventinho' : 'brilhinho'];
  }

  switchLead() {
    this.leadKey = this.leadKey === 'brilhinho' ? 'ventinho' : 'brilhinho';
    const lead = this.getLeader();
    lead.trail = [];
    this.clickTarget = null;
    sound.playSwitch();
    this.spawnHearts(lead.x, lead.y - 44, 6);
    this.callbacks.onDialogue?.({
      speakerKey: this.leadKey,
      speakerName: lead.name,
      text:
        this.leadKey === 'brilhinho'
          ? 'Agora eu guio o passeio! Vem comigo, Ventinho e capivarinha! ✨'
          : 'Deixa que eu guio agora! Vem comigo, Brilhinho e macaquinho! 🌬️',
    });
    this.callbacks.onProgressChange?.(this.getProgress());
  }

  petAnimals() {
    this.interactWithPet('capivara');
    setTimeout(() => this.interactWithPet('macaquinho', false), 260);
  }

  interactWithPet(petKey, showDialogue = true) {
    const pet = this.entities[petKey];
    const lines = CONFIG.falasPets[petKey];
    const text = lines[Math.floor(Math.random() * lines.length)];
    pet.hopOffset = 1;
    if (petKey === 'capivara') sound.playCapybara();
    else sound.playMonkey();
    this.spawnHearts(pet.x, pet.y - 30, 6);
    this.addBubble(pet, text, 3.2);
    if (showDialogue) {
      this.callbacks.onDialogue?.({
        speakerKey: petKey,
        speakerName: pet.name,
        text,
      });
    }
  }

  teleportToMemory(mem) {
    const tx = (mem.tileX + 0.5) * TILE;
    const ty = (mem.tileY + 1.3) * TILE;
    const lead = this.getLeader();
    const partner = this.getPartner();
    lead.x = tx;
    lead.y = ty;
    lead.trail = [];
    partner.x = tx - 56;
    partner.y = ty + 4;
    partner.trail = [];
    this.entities.capivara.x = this.entities.brilhinho.x + 36;
    this.entities.capivara.y = this.entities.brilhinho.y + 6;
    this.entities.macaquinho.x = this.entities.ventinho.x - 36;
    this.entities.macaquinho.y = this.entities.ventinho.y + 6;
    this.clickTarget = null;
    this.cam.x = tx;
    this.cam.y = ty;
    const reg = this.getRegionNameAt(tx, ty);
    this._lastRegion = reg;
    this.callbacks.onRegionChange?.(reg);
    this.updateNearbyTarget();
    this.spawnHearts(tx, ty - 34, 8);
    this.openMemory(mem);
  }

  unlockFinalPreview() {
    this.finalUnlocked = true;
    this.callbacks.onProgressChange?.(this.getProgress());
    this.tryOpenFinalLetter();
  }

  triggerInteraction() {
    if (!this.nearbyTarget) {
      this.petAnimals();
      return;
    }
    if (this.nearbyTarget.type === 'memory') {
      this.openMemory(this.nearbyTarget.memory);
    } else if (this.nearbyTarget.type === 'final') {
      this.tryOpenFinalLetter();
    }
  }

  openMemory(mem) {
    const isNew = !this.visited.has(mem.id);
    if (isNew) {
      this.visited.add(mem.id);
      this.saveVisited();
      this.spawnHearts((mem.tileX + 0.5) * TILE, (mem.tileY + 0.2) * TILE, 10);
      if (this.visited.size >= MEMORIAS.length && !this.finalUnlocked) {
        this.finalUnlocked = true;
        this.callbacks.onDialogue?.({
          speakerKey: 'ventinho',
          speakerName: CONFIG.casal.ele.nome,
          text: 'Todas as 12 memórias foram encontradas! Suba até o Mirante de 2026 para ler a nossa carta final! 💌',
        });
      }
      this.callbacks.onProgressChange?.(this.getProgress());
    }
    sound.playMemoryOpen();
    this.setPaused(true);
    this.callbacks.onOpenMemory?.(mem, isNew);
  }

  tryOpenFinalLetter() {
    if (!this.finalUnlocked) {
      const falta = MEMORIAS.length - this.visited.size;
      sound.playSwitch();
      this.callbacks.onDialogue?.({
        speakerKey: this.leadKey,
        speakerName: this.getLeader().name,
        text: `Faltam ${falta} memória${falta > 1 ? 's' : ''} no mapa para abrir a nossa carta no Mirante! 💌`,
      });
      return;
    }
    sound.playFanfare();
    this.finalOpened = true;
    this.spawnConfetti(43.2 * TILE, 4 * TILE, 42);
    this.setPaused(true);
    this.callbacks.onOpenFinalLetter?.(CONFIG.cartaFinal);
  }

  // ==========================================================================
  // FÍSICA E MOVIMENTO
  // ==========================================================================

  isWalkable(wx, wy) {
    const tx = Math.floor(wx / TILE);
    const ty = Math.floor(wy / TILE);
    if (tx < 1 || ty < 1 || tx >= MAP_W - 1 || ty >= MAP_H - 1) return false;
    if (this.map[ty][tx] === T_WATER) return false;
    for (const c of this.colliders) {
      if (wx >= c.x && wx <= c.x + c.w && wy >= c.y && wy <= c.y + c.h) return false;
    }
    return true;
  }

  getRegionNameAt(wx, wy) {
    const tx = Math.floor(wx / TILE);
    const ty = Math.floor(wy / TILE);
    if (ty >= 35) return 'Costa Dourada · Verão';
    if (ty >= 28 && tx < 33) return 'Costa Dourada · Verão';
    if (ty >= 17 && tx >= 21) return 'Vila do Outono';
    if (tx < 24) return 'Bosque das Luzes · Inverno';
    if (tx >= 39 && ty <= 8) return 'Mirante de 2026';
    return 'Jardim da Primavera';
  }

  update(dt) {
    this.time += dt;
    this.updateAmbientParticles(dt);
    this.updateFxParticles(dt);
    this.updateBubbles(dt);

    if (!this.started || this.paused) {
      this.updateCamera(dt);
      return;
    }

    const lead = this.getLeader();
    const partner = this.getPartner();

    let dx = this.joyVec.x;
    let dy = this.joyVec.y;
    if (this.keys.has('w') || this.keys.has('arrowup')) dy -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) dy += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) dx -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) dx += 1;

    if (dx === 0 && dy === 0 && this.clickTarget) {
      const tx = this.clickTarget.x - lead.x;
      const ty = this.clickTarget.y - lead.y;
      const dist = Math.hypot(tx, ty);
      if (dist < 10) {
        const autoMem = this.clickTarget.autoInteract;
        const autoFinal = this.clickTarget.autoInteractFinal;
        this.clickTarget = null;
        if (autoMem) this.openMemory(autoMem);
        else if (autoFinal) this.tryOpenFinalLetter();
      } else {
        dx = tx / dist;
        dy = ty / dist;
      }
    }

    const len = Math.hypot(dx, dy);
    const speed = 162;

    if (len > 0.08) {
      const nx = dx / len;
      const ny = dy / len;
      const moveX = nx * speed * dt;
      const moveY = ny * speed * dt;

      let moved = false;
      if (this.isWalkable(lead.x + moveX, lead.y)) {
        lead.x += moveX;
        moved = true;
      }
      if (this.isWalkable(lead.x, lead.y + moveY)) {
        lead.y += moveY;
        moved = true;
      }
      if (!moved && this.clickTarget) this.clickTarget = null;

      lead.moving = moved;
      if (Math.abs(nx) > Math.abs(ny)) lead.dir = nx > 0 ? 'right' : 'left';
      else lead.dir = ny > 0 ? 'down' : 'up';

      if (moved) {
        lead.animTime += dt * 7.5;
        this.stepSoundTimer -= dt;
        if (this.stepSoundTimer <= 0) {
          sound.playStep();
          this.stepSoundTimer = 0.27;
        }
      }
    } else {
      lead.moving = false;
      lead.animTime = 0;
    }

    this.followTarget(partner, lead, 60, 155, dt);
    this.followPet(this.entities.capivara, this.entities.brilhinho, 42, 148, dt, -18);
    this.followPet(this.entities.macaquinho, this.entities.ventinho, 42, 160, dt, 18);

    this.updateNearbyTarget();
    this.updateCamera(dt);

    const region = this.getRegionNameAt(lead.x, lead.y);
    if (region !== this._lastRegion) {
      this._lastRegion = region;
      this.callbacks.onRegionChange?.(region);
    }
  }

  followTarget(follower, target, keepDist, maxSpeed, dt) {
    const dx = target.x - follower.x;
    const dy = target.y - follower.y;
    const dist = Math.hypot(dx, dy);

    if (dist > keepDist) {
      const pull = Math.min(maxSpeed, (dist - keepDist) * 5.2 + 45);
      follower.x += (dx / dist) * pull * dt;
      follower.y += (dy / dist) * pull * dt;
      follower.moving = true;
      follower.animTime += dt * 7.2;
      if (Math.abs(dx) > Math.abs(dy)) follower.dir = dx > 0 ? 'right' : 'left';
      else follower.dir = dy > 0 ? 'down' : 'up';
    } else {
      follower.moving = false;
      follower.animTime = 0;
    }
  }

  followPet(pet, owner, keepDist, maxSpeed, dt, sideBias) {
    let offX = 0;
    let offY = 0;
    if (owner.dir === 'right') { offX = -keepDist; offY = sideBias * 0.65; }
    else if (owner.dir === 'left') { offX = keepDist; offY = sideBias * 0.65; }
    else if (owner.dir === 'up') { offX = sideBias; offY = keepDist; }
    else { offX = sideBias; offY = -keepDist * 0.85; }

    const dx = owner.x + offX - pet.x;
    const dy = owner.y + offY - pet.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 6) {
      const pull = Math.min(maxSpeed, dist * 4.8 + 26);
      pet.x += (dx / dist) * pull * dt;
      pet.y += (dy / dist) * pull * dt;
      pet.moving = true;
      pet.animTime += dt * (pet.key === 'macaquinho' ? 10 : 7.5);
      if (Math.abs(dx) > 2) pet.dir = dx > 0 ? 'right' : 'left';
    } else {
      pet.moving = false;
      pet.animTime = 0;
    }

    if (pet.hopOffset > 0) pet.hopOffset = Math.max(0, pet.hopOffset - dt * 3.2);
  }

  updateNearbyTarget() {
    const lead = this.getLeader();
    let best = null;
    let bestDist = 68;

    for (const mem of MEMORIAS) {
      const mx = (mem.tileX + 0.5) * TILE;
      const my = (mem.tileY + 0.5) * TILE;
      const d = Math.hypot(lead.x - mx, lead.y - my);
      if (d < bestDist) {
        bestDist = d;
        best = {
          type: 'memory',
          memory: mem,
          label: `${mem.mes} · ${mem.titulo}`,
          visited: this.visited.has(mem.id),
        };
      }
    }

    const gx = 43.2 * TILE;
    const gy = 4.6 * TILE;
    if (Math.hypot(lead.x - gx, lead.y - gy) < 76) {
      best = {
        type: 'final',
        label: this.finalUnlocked
          ? 'Abrir Carta de 2026 💌'
          : `Mirante de 2026 (${this.visited.size}/${MEMORIAS.length})`,
      };
    }

    const prevKey = this.nearbyTarget ? this.nearbyTarget.label : null;
    const nextKey = best ? best.label : null;
    this.nearbyTarget = best;
    if (prevKey !== nextKey) this.callbacks.onNearbyChange?.(best);
  }

  updateCamera(dt) {
    const lead = this.getLeader();
    const lerp = 1 - Math.exp(-6.5 * dt);
    this.cam.x += (lead.x - this.cam.x) * lerp;
    this.cam.y += (lead.y - this.cam.y) * lerp;

    const halfW = this.viewW / 2;
    const halfH = this.viewH / 2;
    this.cam.x = Math.max(halfW, Math.min(MAP_W * TILE - halfW, this.cam.x));
    this.cam.y = Math.max(halfH, Math.min(MAP_H * TILE - halfH, this.cam.y));
  }

  // ==========================================================================
  // PARTÍCULAS E BALÕES
  // ==========================================================================

  updateAmbientParticles(dt) {
    for (const p of this.ambientParticles) {
      p.phase += dt * 2.2;
      if (p.type === 'firefly') {
        p.x += Math.cos(p.phase * 0.7) * 9 * dt;
        p.y += Math.sin(p.phase * 1.1) * 7 * dt;
      } else if (p.type === 'butterfly') {
        p.x += Math.cos(p.phase * 0.9) * 18 * dt;
        p.y += Math.sin(p.phase * 1.6) * 12 * dt;
      } else {
        p.x += (Math.sin(p.phase) * 14 - 8) * dt;
        p.y += p.speed * dt;
        if (p.y > MAP_H * TILE) p.y = 0;
        if (p.x < 0) p.x = MAP_W * TILE;
      }
    }
  }

  spawnHearts(x, y, count = 6) {
    for (let i = 0; i < count; i++) {
      this.fxParticles.push({
        type: 'heart',
        x: x + (Math.random() - 0.5) * 30,
        y: y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 28,
        vy: -30 - Math.random() * 26,
        life: 1.2 + Math.random() * 0.5,
        maxLife: 1.6,
        color: i % 2 === 0 ? '#e6485e' : '#ffcf56',
      });
    }
  }

  spawnConfetti(x, y, count = 36) {
    const colors = ['#e6485e', '#ffcf56', '#f28b3c', '#79c732', '#4da8db', '#ff9ec4'];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 42 + Math.random() * 92;
      this.fxParticles.push({
        type: 'confetti',
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 48,
        life: 1.7 + Math.random() * 0.8,
        maxLife: 2.3,
        color: colors[i % colors.length],
      });
    }
  }

  spawnClickRipple(x, y) {
    this.fxParticles.push({
      type: 'ripple',
      x,
      y,
      vx: 0,
      vy: 0,
      life: 0.45,
      maxLife: 0.45,
      color: '#fff1a8',
    });
  }

  updateFxParticles(dt) {
    for (let i = this.fxParticles.length - 1; i >= 0; i--) {
      const p = this.fxParticles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.fxParticles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.type === 'confetti') p.vy += 90 * dt;
    }
  }

  addBubble(entity, text, duration = 3) {
    this.bubbles = this.bubbles.filter((b) => b.entity !== entity);
    this.bubbles.push({ entity, text, life: duration, maxLife: duration });
  }

  updateBubbles(dt) {
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      this.bubbles[i].life -= dt;
      if (this.bubbles[i].life <= 0) this.bubbles.splice(i, 1);
    }
  }

  // ==========================================================================
  // RENDERIZAÇÃO 16-BIT ESTILO STARDEW VALLEY
  // ==========================================================================

  handleResize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.viewW = w;
    this.viewH = h;
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = false;
  }

  screenToWorld(sx, sy) {
    return {
      x: sx + (this.cam.x - this.viewW / 2),
      y: sy + (this.cam.y - this.viewH / 2),
    };
  }

  render() {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;

    const camLeft = Math.round(this.cam.x - this.viewW / 2);
    const camTop = Math.round(this.cam.y - this.viewH / 2);

    ctx.fillStyle = '#2d4f38';
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    ctx.save();
    ctx.translate(-camLeft, -camTop);

    const startCol = Math.max(0, Math.floor(camLeft / TILE) - 1);
    const endCol = Math.min(MAP_W - 1, Math.ceil((camLeft + this.viewW) / TILE) + 1);
    const startRow = Math.max(0, Math.floor(camTop / TILE) - 1);
    const endRow = Math.min(MAP_H - 1, Math.ceil((camTop + this.viewH) / TILE) + 1);

    const waterFrame = Math.abs(Math.floor(this.time * 2.5)) % 3;

    // 1. Terreno base
    for (let ty = startRow; ty <= endRow; ty++) {
      for (let tx = startCol; tx <= endCol; tx++) {
        const code = this.map[ty][tx];
        const variant = (tx * 7 + ty * 13) % 3;
        let img;
        switch (code) {
          case T_SUMMER: img = this.sprites.tiles.grassSummer[variant]; break;
          case T_AUTUMN: img = this.sprites.tiles.grassAutumn[variant]; break;
          case T_WINTER: img = this.sprites.tiles.grassWinter[variant]; break;
          case T_SPRING: img = this.sprites.tiles.grassSpring[variant]; break;
          case T_SAND: img = this.sprites.tiles.sand[variant % 2]; break;
          case T_WATER: img = this.sprites.tiles.water[waterFrame]; break;
          case T_PATH: img = this.sprites.tiles.path[variant]; break;
          case T_WOOD: img = this.sprites.tiles.wood; break;
          case T_STONE: img = this.sprites.tiles.stone; break;
          default: img = this.sprites.tiles.grassSummer[0];
        }
        ctx.drawImage(img, tx * TILE, ty * TILE);

        // Bordas orgânicas de grama caindo sobre a terra/areia (assinatura Stardew Valley!)
        if (code === T_PATH || code === T_SAND) {
          this.drawStardewGrassEdges(ctx, tx, ty);
        }

        // Margem de terra + espuma suave na água
        if (code === T_WATER && ty > 0 && this.map[ty - 1][tx] !== T_WATER && this.map[ty - 1][tx] !== T_WOOD) {
          ctx.fillStyle = '#8c5a2b';
          ctx.fillRect(tx * TILE, ty * TILE, TILE, 3);
          const foam = Math.sin(this.time * 3 + tx) > 0 ? 4 : 2;
          ctx.fillStyle = 'rgba(255, 249, 232, 0.72)';
          ctx.fillRect(tx * TILE, ty * TILE + 3, TILE, foam);
        }
      }
    }

    // 2. Decorações planas de chão (piquenique, canteiros de plantinhas)
    for (const d of this.decorations) {
      if (d.type === 'picnic') this.drawPicnic(ctx, d.x, d.y);
      else if (d.type === 'crops') this.drawCrops(ctx, d.x, d.y);
    }

    // 3. Y-Sorted Objects
    const drawList = [];

    for (const b of this.buildings) {
      drawList.push({
        y: b.y + b.h - 4,
        draw: () => this.drawBuilding(ctx, b),
      });
    }

    for (const t of this.trees) {
      drawList.push({
        y: t.y,
        draw: () => {
          const img = this.sprites.props[t.kind];
          ctx.drawImage(img, Math.round(t.x - img.width / 2), Math.round(t.y - img.height + 12));
        },
      });
    }

    for (const sp of this.stardewProps) {
      drawList.push({
        y: sp.y,
        draw: () => {
          const img = this.sprites.props[sp.kind];
          ctx.drawImage(img, Math.round(sp.x - img.width / 2), Math.round(sp.y - img.height + 8));
        },
      });
    }

    for (const l of this.lamps) {
      drawList.push({
        y: l.y,
        draw: () => {
          const img = this.sprites.props.lamp;
          ctx.drawImage(img, Math.round(l.x - img.width / 2), Math.round(l.y - img.height + 6));
        },
      });
    }

    for (const d of this.decorations) {
      if (d.type === 'picnic' || d.type === 'crops') continue;
      drawList.push({
        y: d.y,
        draw: () => this.drawDecoration(ctx, d),
      });
    }

    for (const mem of MEMORIAS) {
      const mx = (mem.tileX + 0.5) * TILE;
      const my = (mem.tileY + 0.5) * TILE;
      drawList.push({
        y: my,
        draw: () => this.drawMemoryMarker(ctx, mem, mx, my),
      });
    }

    drawList.push({
      y: 4.5 * TILE,
      draw: () => this.drawFinalShrine(ctx, 43.2 * TILE, 4.5 * TILE),
    });

    for (const ent of Object.values(this.entities)) {
      drawList.push({
        y: ent.y,
        draw: () => this.drawEntity(ctx, ent),
      });
    }

    drawList.sort((a, b) => a.y - b.y);
    for (const item of drawList) item.draw();

    // 4. Luzes quentes de fim de tarde
    this.drawWarmLights(ctx);

    // 5. Partículas & balões
    this.drawParticles(ctx);
    this.drawBubbles(ctx);

    ctx.restore();

    // 6. Iluminação dourada suave de fim de tarde Stardew Valley (sutil, preservando cores vivas!)
    const grad = ctx.createLinearGradient(0, 0, 0, this.viewH);
    grad.addColorStop(0, 'rgba(255, 196, 110, 0.08)');
    grad.addColorStop(0.65, 'rgba(255, 180, 100, 0.03)');
    grad.addColorStop(1, 'rgba(72, 34, 24, 0.10)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    if (this.started && !this.paused) {
      this.drawGuidePointer(ctx, camLeft, camTop);
    }
  }

  /**
   * Desenha bordas irregulares de tufos de grama sobre a terra (estilo Stardew Valley!).
   */
  drawStardewGrassEdges(ctx, tx, ty) {
    const px = tx * TILE;
    const py = ty * TILE;

    // Topo: grama acima caindo sobre a terra
    if (ty > 0 && isGrassTile(this.map[ty - 1][tx])) {
      const c = GRASS_EDGE_COLORS[this.map[ty - 1][tx]];
      const pattern = [6, 4, 8, 5, 7, 4, 6, 5];
      for (let i = 0; i < 8; i++) {
        const h = pattern[(i + tx) % 8];
        ctx.fillStyle = 'rgba(130, 74, 20, 0.42)';
        ctx.fillRect(px + i * 4, py + h, 4, 2);
        ctx.fillStyle = c.dark;
        ctx.fillRect(px + i * 4, py + h - 2, 4, 2);
        ctx.fillStyle = i % 2 === 0 ? c.main : c.light;
        ctx.fillRect(px + i * 4, py, 4, Math.max(2, h - 2));
      }
    }
    // Base: grama abaixo
    if (ty < MAP_H - 1 && isGrassTile(this.map[ty + 1][tx])) {
      const c = GRASS_EDGE_COLORS[this.map[ty + 1][tx]];
      const pattern = [4, 6, 3, 5, 4, 6, 5, 3];
      for (let i = 0; i < 8; i++) {
        const h = pattern[(i + tx) % 8];
        ctx.fillStyle = c.light;
        ctx.fillRect(px + i * 4, py + TILE - h, 4, 2);
        ctx.fillStyle = c.main;
        ctx.fillRect(px + i * 4, py + TILE - h + 2, 4, Math.max(0, h - 2));
      }
    }
    // Esquerda
    if (tx > 0 && isGrassTile(this.map[ty][tx - 1])) {
      const c = GRASS_EDGE_COLORS[this.map[ty][tx - 1]];
      for (let i = 0; i < 8; i++) {
        const w = (i + ty) % 2 === 0 ? 5 : 3;
        ctx.fillStyle = c.dark;
        ctx.fillRect(px + w, py + i * 4, 2, 4);
        ctx.fillStyle = c.main;
        ctx.fillRect(px, py + i * 4, w, 4);
      }
    }
    // Direita
    if (tx < MAP_W - 1 && isGrassTile(this.map[ty][tx + 1])) {
      const c = GRASS_EDGE_COLORS[this.map[ty][tx + 1]];
      for (let i = 0; i < 8; i++) {
        const w = (i + ty) % 2 === 0 ? 5 : 3;
        ctx.fillStyle = c.dark;
        ctx.fillRect(px + TILE - w - 2, py + i * 4, 2, 4);
        ctx.fillStyle = c.main;
        ctx.fillRect(px + TILE - w, py + i * 4, w, 4);
      }
    }
  }

  drawEntity(ctx, ent) {
    const isPet = ent.key === 'capivara' || ent.key === 'macaquinho';
    const frameIdx = ent.moving ? (Math.floor(ent.animTime) % 2) + 1 : 0;

    let sprite;
    if (isPet) {
      const dir = ent.dir === 'left' ? 'left' : 'right';
      sprite = this.sprites[ent.key][dir][frameIdx];
    } else {
      sprite = this.sprites[ent.key][ent.dir][frameIdx];
    }

    // Sombra suave Stardew no chão
    ctx.fillStyle = 'rgba(38, 22, 12, 0.30)';
    const sw = isPet ? 32 : 36;
    ctx.beginPath();
    ctx.ellipse(Math.round(ent.x), Math.round(ent.y + 1), sw / 2, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    let bounce = 0;
    let sway = 0;
    if (isPet && ent.hopOffset > 0) {
      bounce = Math.sin(ent.hopOffset * Math.PI) * 16;
    } else if (ent.moving) {
      bounce = Math.abs(Math.sin(ent.animTime * Math.PI * 0.5)) * (ent.key === 'macaquinho' ? 6 : 3);
      sway = Math.sin(ent.animTime * Math.PI * 0.5) * (isPet ? 0.05 : 0.028);
    }

    const drawX = Math.round(ent.x - sprite.width / 2);
    const drawY = Math.round(ent.y - sprite.height + 4 - bounce);

    if (Math.abs(sway) > 0.001) {
      ctx.save();
      ctx.translate(Math.round(ent.x), Math.round(ent.y));
      ctx.rotate(sway);
      ctx.drawImage(sprite, Math.round(-sprite.width / 2), Math.round(-sprite.height + 4 - bounce));
      ctx.restore();
    } else {
      ctx.drawImage(sprite, drawX, drawY);
    }

    if (!isPet && ent.key === this.leadKey) {
      const tagY = drawY - 4;
      ctx.font = 'bold 9px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      const label = `★ ${ent.name}`;
      const tw = ctx.measureText(label).width + 10;
      ctx.fillStyle = '#4a210b';
      ctx.fillRect(Math.round(ent.x - tw / 2 - 2), tagY - 12, Math.round(tw + 4), 16);
      ctx.fillStyle = '#fce4b0';
      ctx.fillRect(Math.round(ent.x - tw / 2), tagY - 10, Math.round(tw), 12);
      ctx.fillStyle = '#4a210b';
      ctx.fillText(label, Math.round(ent.x), tagY);
    }
  }

  drawMemoryMarker(ctx, mem, x, y) {
    const visited = this.visited.has(mem.id);
    const bob = Math.sin(this.time * 3 + mem.tileX) * 4;
    const isNear = this.nearbyTarget?.type === 'memory' && this.nearbyTarget.memory.id === mem.id;

    const pulse = 0.25 + Math.sin(this.time * 3.5 + mem.tileY) * 0.1;
    ctx.fillStyle = visited
      ? `rgba(121, 199, 50, ${pulse})`
      : `rgba(255, 212, 92, ${pulse + 0.14})`;
    ctx.beginPath();
    ctx.ellipse(x, y + 6, isNear ? 24 : 18, isNear ? 11 : 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pedestal de madeira Stardew
    ctx.fillStyle = '#4a210b';
    ctx.fillRect(x - 11, y - 3, 22, 11);
    ctx.fillStyle = '#b86d32';
    ctx.fillRect(x - 9, y - 1, 18, 7);
    ctx.fillStyle = '#e09953';
    ctx.fillRect(x - 9, y - 1, 18, 2);

    // Moldura polaroid dourada flutuante
    const py = Math.round(y - 30 + bob);
    ctx.fillStyle = '#4a210b';
    ctx.fillRect(x - 13, py - 2, 26, 25);
    ctx.fillStyle = visited ? '#e6fad9' : '#fff8e8';
    ctx.fillRect(x - 11, py, 22, 21);

    ctx.fillStyle = visited ? '#5cb828' : '#e05a5a';
    ctx.fillRect(x - 9, py + 2, 18, 13);

    // Coraçãozinho 16-bit
    ctx.fillStyle = '#fff9f0';
    ctx.fillRect(x - 4, py + 5, 3, 3);
    ctx.fillRect(x + 1, py + 5, 3, 3);
    ctx.fillRect(x - 3, py + 8, 6, 2);
    ctx.fillRect(x - 1, py + 10, 2, 2);

    // Plaquinha de madeira com o mês
    ctx.font = 'bold 9px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    const badge = visited ? `${mem.mes} ✓` : mem.mes;
    const bw = ctx.measureText(badge).width + 12;
    ctx.fillStyle = '#4a210b';
    ctx.fillRect(Math.round(x - bw / 2 - 2), py - 20, Math.round(bw + 4), 17);
    ctx.fillStyle = visited ? '#4b8f29' : '#b55e24';
    ctx.fillRect(Math.round(x - bw / 2), py - 18, Math.round(bw), 13);
    ctx.fillStyle = '#fff5d6';
    ctx.fillText(badge, x, py - 7);
  }

  drawFinalShrine(ctx, x, y) {
    const bob = Math.sin(this.time * 2.8) * 5;
    const glow = this.finalUnlocked ? 0.42 : 0.18;

    ctx.fillStyle = `rgba(255, 206, 92, ${glow})`;
    ctx.beginPath();
    ctx.ellipse(x, y + 6, 30, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    const cy = Math.round(y - 28 + bob);
    ctx.fillStyle = '#4a210b';
    ctx.fillRect(x - 16, cy - 2, 32, 22);
    ctx.fillStyle = this.finalUnlocked ? '#ffe7a6' : '#d6c3aa';
    ctx.fillRect(x - 14, cy, 28, 18);
    ctx.fillStyle = this.finalUnlocked ? '#e69b45' : '#ad9982';
    ctx.fillRect(x - 12, cy + 2, 24, 3);
    ctx.fillRect(x - 8, cy + 5, 16, 3);
    ctx.fillRect(x - 4, cy + 8, 8, 3);
    ctx.fillStyle = this.finalUnlocked ? '#d93d54' : '#7a665f';
    ctx.fillRect(x - 3, cy + 8, 6, 5);

    ctx.font = 'bold 9px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    const txt = this.finalUnlocked ? 'CARTA 2026 💌' : `MIRANTE ${this.visited.size}/${MEMORIAS.length}`;
    const tw = ctx.measureText(txt).width + 14;
    ctx.fillStyle = '#4a210b';
    ctx.fillRect(Math.round(x - tw / 2 - 2), cy - 22, Math.round(tw + 4), 18);
    ctx.fillStyle = this.finalUnlocked ? '#c95232' : '#7d441e';
    ctx.fillRect(Math.round(x - tw / 2), cy - 20, Math.round(tw), 14);
    ctx.fillStyle = '#fff5d6';
    ctx.fillText(txt, x, cy - 9);
  }

  /**
   * Prédios 16-bit no estilo da fazenda Stardew Valley da imagem de referência!
   */
  drawBuilding(ctx, b) {
    const { x, y, w, h, type } = b;
    // Sombra base
    ctx.fillStyle = 'rgba(42, 22, 12, 0.28)';
    ctx.fillRect(x + 8, y + h - 8, w, 14);

    if (type === 'cabin') {
      // CABANA ESTILO FAZENDA STARDEW VALLEY (inspirada diretamente na imagem anexada!)
      // Parede de tábuas verticais douradas
      ctx.fillStyle = '#451f0c';
      ctx.fillRect(x, y + 36, w, h - 54);
      for (let px = x + 4; px < x + w - 6; px += 8) {
        ctx.fillStyle = (px / 8) % 2 === 0 ? '#d98f46' : '#c77c36';
        ctx.fillRect(px, y + 38, 6, h - 58);
        ctx.fillStyle = '#eda95f';
        ctx.fillRect(px, y + 38, 2, h - 58);
        ctx.fillStyle = '#8c4c1b';
        ctx.fillRect(px + 6, y + 38, 2, h - 58);
      }

      // Pilha de lenha à esquerda (igual à imagem de referência!)
      ctx.fillStyle = '#47210d';
      ctx.fillRect(x + 4, y + 48, 44, 52);
      for (let ly = 0; ly < 6; ly++) {
        for (let lx = 0; lx < 5; lx++) {
          ctx.fillStyle = (lx + ly) % 2 === 0 ? '#b86a30' : '#964e1e';
          ctx.fillRect(x + 6 + lx * 8, y + 50 + ly * 8, 7, 7);
          ctx.fillStyle = '#e09a52';
          ctx.fillRect(x + 8 + lx * 8, y + 52 + ly * 8, 3, 3);
        }
      }

      // Varanda de madeira + escadinha + tapete vermelho + vaso de flores!
      ctx.fillStyle = '#451f0c';
      ctx.fillRect(x - 4, y + h - 22, w + 8, 22);
      ctx.fillStyle = '#b86b2e';
      ctx.fillRect(x, y + h - 18, w, 14);
      ctx.fillStyle = '#db8e46';
      ctx.fillRect(x, y + h - 18, w, 4);
      // Escadinha central
      ctx.fillStyle = '#451f0c';
      ctx.fillRect(x + w / 2 - 22, y + h - 14, 44, 18);
      ctx.fillStyle = '#cf823c';
      ctx.fillRect(x + w / 2 - 18, y + h - 10, 36, 5);
      ctx.fillRect(x + w / 2 - 18, y + h - 3, 36, 5);
      // Tapetinho vermelho
      ctx.fillStyle = '#b52b2b';
      ctx.fillRect(x + w / 2 - 14, y + h - 22, 28, 6);

      // Porta de madeira com maçaneta
      ctx.fillStyle = '#451f0c';
      ctx.fillRect(x + w / 2 - 14, y + h - 62, 28, 40);
      ctx.fillStyle = '#c47435';
      ctx.fillRect(x + w / 2 - 10, y + h - 58, 20, 36);
      ctx.fillStyle = '#f0cb8b';
      ctx.fillRect(x + w / 2 - 7, y + h - 54, 14, 14);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(x + w / 2 + 5, y + h - 38, 3, 3);

      // Janela quadriculada com venezianas verdes (como na referência!)
      const wx = x + 54;
      const wy = y + 56;
      ctx.fillStyle = '#3b5c24';
      ctx.fillRect(wx - 8, wy, 8, 24);
      ctx.fillRect(wx + 24, wy, 8, 24);
      ctx.fillStyle = '#451f0c';
      ctx.fillRect(wx, wy, 24, 24);
      ctx.fillStyle = '#ffe599';
      ctx.fillRect(wx + 3, wy + 3, 8, 8);
      ctx.fillRect(wx + 13, wy + 3, 8, 8);
      ctx.fillRect(wx + 3, wy + 13, 8, 8);
      ctx.fillRect(wx + 13, wy + 13, 8, 8);

      // Vaso de flores colorido na varanda
      ctx.fillStyle = '#8c4b23';
      ctx.fillRect(x + w - 30, y + h - 34, 16, 12);
      ctx.fillStyle = '#469e2c';
      ctx.fillRect(x + w - 32, y + h - 42, 20, 10);
      ctx.fillStyle = '#ff6b8b';
      ctx.fillRect(x + w - 30, y + h - 46, 6, 6);
      ctx.fillStyle = '#75b8ff';
      ctx.fillRect(x + w - 22, y + h - 48, 6, 6);
      ctx.fillStyle = '#ffe066';
      ctx.fillRect(x + w - 16, y + h - 44, 6, 6);

      // Telhado de telhas vermelhas Stardew + chaminé com fumaça
      ctx.fillStyle = '#471810';
      ctx.fillRect(x - 6, y + 4, w + 12, 38);
      for (let r = 0; r < 4; r++) {
        for (let col = 0; col < 10; col++) {
          ctx.fillStyle = r % 2 === 0 ? '#c7442d' : '#a83320';
          ctx.fillRect(x - 2 + col * 18, y + 8 + r * 8, 16, 7);
          ctx.fillStyle = '#e3674b';
          ctx.fillRect(x - 2 + col * 18, y + 8 + r * 8, 14, 2);
        }
      }
      // Chaminé
      ctx.fillStyle = '#5c4b4e';
      ctx.fillRect(x + w - 34, y - 10, 18, 24);
      const puffY = (this.time * 16) % 24;
      ctx.fillStyle = `rgba(255, 250, 240, ${0.7 - puffY / 36})`;
      ctx.fillRect(x + w - 29, y - 18 - puffY, 10, 8);
      return;
    }

    if (type === 'cinema') {
      // CINE PIPOCA 16-BIT (tijolinho quente + moldura de madeira + letreiro luminoso!)
      ctx.fillStyle = '#401818';
      ctx.fillRect(x, y + 10, w, h - 10);
      ctx.fillStyle = '#b53939';
      ctx.fillRect(x + 4, y + 14, w - 8, h - 18);
      // Textura de tijolinhos 16-bit
      ctx.fillStyle = '#992b2b';
      for (let ry = 18; ry < h - 10; ry += 10) {
        for (let rx = 8; rx < w - 16; rx += 20) {
          ctx.fillRect(x + rx + ((ry / 10) % 2) * 8, y + ry, 14, 4);
        }
      }
      // Cornija de madeira dourada no topo
      ctx.fillStyle = '#451f0c';
      ctx.fillRect(x - 6, y, w + 12, 16);
      ctx.fillStyle = '#cf7d38';
      ctx.fillRect(x - 2, y + 3, w + 4, 10);
      ctx.fillStyle = '#f0b160';
      ctx.fillRect(x - 2, y + 3, w + 4, 3);

      // Letreiro luminoso vintage
      ctx.fillStyle = '#3b1912';
      ctx.fillRect(x + 16, y + 20, w - 32, 32);
      ctx.fillStyle = '#fff5d6';
      ctx.fillRect(x + 22, y + 26, w - 44, 20);
      for (let i = 0; i < 11; i++) {
        const on = (Math.floor(this.time * 4) + i) % 2 === 0;
        ctx.fillStyle = on ? '#ffd966' : '#c97834';
        ctx.fillRect(x + 18 + i * 16, y + 21, 4, 4);
        ctx.fillRect(x + 18 + i * 16, y + 47, 4, 4);
      }
      ctx.font = 'bold 9px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#781d22';
      ctx.fillText('CINE PIPOCA', x + w / 2, y + 40);

      // Tapete vermelho + porta dupla
      ctx.fillStyle = '#8f1d28';
      ctx.fillRect(x + w / 2 - 22, y + h - 4, 44, 10);
      ctx.fillStyle = '#451f0c';
      ctx.fillRect(x + w / 2 - 20, y + h - 52, 40, 48);
      ctx.fillStyle = '#a35624';
      ctx.fillRect(x + w / 2 - 16, y + h - 48, 32, 44);
      ctx.fillStyle = '#ffe599';
      ctx.fillRect(x + w / 2 - 12, y + h - 42, 10, 22);
      ctx.fillRect(x + w / 2 + 2, y + h - 42, 10, 22);

      // Pôsteres iluminados
      ctx.fillStyle = '#451f0c';
      ctx.fillRect(x + 18, y + 62, 32, 44);
      ctx.fillRect(x + w - 50, y + 62, 32, 44);
      ctx.fillStyle = '#ffdf85';
      ctx.fillRect(x + 21, y + 65, 26, 38);
      ctx.fillRect(x + w - 47, y + 65, 26, 38);
      ctx.fillStyle = '#e05a5a';
      ctx.fillRect(x + 24, y + 69, 20, 24);
      ctx.fillStyle = '#5eb832';
      ctx.fillRect(x + w - 44, y + 69, 20, 24);
      return;
    }

    if (type === 'cafe') {
      // CAFÉ DO PÔR DO SOL (estética Stardew Saloon / Padaria aconchegante!)
      ctx.fillStyle = '#451f0c';
      ctx.fillRect(x, y + 20, w, h - 20);
      ctx.fillStyle = '#f5dfb8';
      ctx.fillRect(x + 4, y + 24, w - 8, h - 28);
      // Vigas de madeira estilo enxaimel
      ctx.fillStyle = '#8c4b1e';
      ctx.fillRect(x + 4, y + 24, 8, h - 28);
      ctx.fillRect(x + w - 12, y + 24, 8, h - 28);
      ctx.fillRect(x + 4, y + h - 18, w - 8, 12);

      // Telhado de telhas terracota 16-bit
      ctx.fillStyle = '#45180d';
      ctx.fillRect(x - 8, y, w + 16, 34);
      for (let r = 0; r < 3; r++) {
        for (let col = 0; col < 10; col++) {
          ctx.fillStyle = r % 2 === 0 ? '#cc5438' : '#ad3e26';
          ctx.fillRect(x - 4 + col * 19, y + 4 + r * 9, 17, 7);
          ctx.fillStyle = '#e67c5c';
          ctx.fillRect(x - 4 + col * 19, y + 4 + r * 9, 15, 2);
        }
      }
      // Toldo listrado
      for (let i = 0; i < 9; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#d94d38' : '#fff6e0';
        ctx.fillRect(x + 8 + i * 19, y + 38, 19, 16);
        ctx.fillStyle = i % 2 === 0 ? '#a83322' : '#e0cfa8';
        ctx.fillRect(x + 8 + i * 19, y + 52, 19, 4);
      }

      // Porta + janelão com floreira
      ctx.fillStyle = '#451f0c';
      ctx.fillRect(x + 22, y + 70, 36, 56);
      ctx.fillStyle = '#a85d28';
      ctx.fillRect(x + 26, y + 74, 28, 52);
      ctx.fillStyle = '#ffe596';
      ctx.fillRect(x + 30, y + 78, 20, 22);

      ctx.fillStyle = '#451f0c';
      ctx.fillRect(x + 76, y + 68, 86, 38);
      ctx.fillStyle = '#ffe9a6';
      ctx.fillRect(x + 80, y + 72, 78, 30);
      ctx.fillStyle = '#8c4b1e';
      ctx.fillRect(x + 117, y + 72, 4, 30);
      // Floreira abaixo da janela
      ctx.fillStyle = '#733b18';
      ctx.fillRect(x + 74, y + 106, 90, 10);
      ctx.fillStyle = '#53a629';
      ctx.fillRect(x + 78, y + 100, 82, 8);
      ctx.fillStyle = '#ff7b9c';
      ctx.fillRect(x + 84, y + 98, 6, 6);
      ctx.fillRect(x + 112, y + 97, 6, 6);
      ctx.fillRect(x + 144, y + 98, 6, 6);

      ctx.font = 'bold 9px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff5d6';
      ctx.fillText('CAFÉ', x + w / 2, y + 22);
      return;
    }

    if (type === 'gazebo') {
      // MIRANTE DE 2026 (coreto de madeira trabalhada + telhado rosado/dourado + flores!)
      ctx.fillStyle = '#4a210b';
      ctx.fillRect(x + 10, y + 32, 12, h - 32);
      ctx.fillRect(x + w - 22, y + 32, 12, h - 32);
      ctx.fillStyle = '#d99852';
      ctx.fillRect(x + 12, y + 34, 8, h - 36);
      ctx.fillRect(x + w - 20, y + 34, 8, h - 36);

      // Luzinhas piscando
      for (let i = 0; i < 9; i++) {
        const lx = x + 22 + i * 19;
        const ly = y + 36 + Math.round(Math.sin((i / 8) * Math.PI) * 9);
        ctx.fillStyle = i % 2 === 0 ? '#ffe17d' : '#ff9ec4';
        ctx.fillRect(lx, ly, 5, 5);
      }

      // Telhado em camadas estilo coreto Stardew
      ctx.fillStyle = '#471a26';
      ctx.fillRect(x - 8, y + 12, w + 16, 22);
      ctx.fillStyle = '#c44d63';
      ctx.fillRect(x - 4, y + 16, w + 8, 14);
      ctx.fillStyle = '#e87d8c';
      ctx.fillRect(x + 18, y + 6, w - 36, 12);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(x + w / 2 - 6, y - 4, 12, 10);
    }
  }

  drawCrops(ctx, x, y) {
    // Canteiro de moranguinhos / flores estilo Stardew Valley!
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        const cx = x + c * 20;
        const cy = y + r * 20;
        ctx.fillStyle = '#8f551d';
        ctx.fillRect(cx - 7, cy - 5, 14, 12);
        ctx.fillStyle = '#a86728';
        ctx.fillRect(cx - 5, cy - 3, 10, 8);
        // Folhinhas verdes 16-bit
        ctx.fillStyle = '#1d4d1a';
        ctx.fillRect(cx - 6, cy - 8, 12, 8);
        ctx.fillStyle = '#4ab02c';
        ctx.fillRect(cx - 5, cy - 7, 10, 6);
        ctx.fillStyle = '#85db46';
        ctx.fillRect(cx - 3, cy - 7, 5, 3);
        // Moranguinho vermelho
        ctx.fillStyle = '#e33b44';
        ctx.fillRect(cx - 1, cy - 3, 4, 4);
      }
    }
  }

  drawPicnic(ctx, x, y) {
    ctx.fillStyle = '#fff5e4';
    ctx.fillRect(x - 28, y - 18, 56, 36);
    ctx.fillStyle = '#d94d4d';
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        if ((r + c) % 2 === 0) ctx.fillRect(x - 28 + c * 14, y - 18 + r * 12, 14, 12);
      }
    }
    ctx.fillStyle = '#6e3c19';
    ctx.fillRect(x + 6, y - 10, 16, 12);
    ctx.fillStyle = '#cf8946';
    ctx.fillRect(x + 8, y - 8, 12, 8);
  }

  drawDecoration(ctx, d) {
    const { x, y, type } = d;
    if (type === 'campfire') {
      ctx.fillStyle = '#4f4648';
      ctx.fillRect(x - 16, y - 4, 32, 14);
      ctx.fillStyle = '#8a7e82';
      ctx.fillRect(x - 14, y - 2, 28, 8);
      ctx.fillStyle = '#733e1c';
      ctx.fillRect(x - 10, y - 2, 20, 6);
      const f = Math.sin(this.time * 12) * 3;
      ctx.fillStyle = '#e85d04';
      ctx.fillRect(x - 9, y - 15 - f * 0.5, 18, 15);
      ctx.fillStyle = '#faa307';
      ctx.fillRect(x - 5, y - 20 - f, 10, 15);
      ctx.fillStyle = '#fff3b0';
      ctx.fillRect(x - 2, y - 13 - f * 0.5, 4, 9);
    } else if (type === 'umbrella') {
      ctx.fillStyle = 'rgba(35, 22, 14, 0.24)';
      ctx.fillRect(x - 18, y - 2, 36, 10);
      ctx.fillStyle = '#8c5326';
      ctx.fillRect(x - 2, y - 28, 4, 32);
      ctx.fillStyle = '#471d10';
      ctx.fillRect(x - 22, y - 36, 44, 14);
      ctx.fillStyle = '#e05438';
      ctx.fillRect(x - 20, y - 34, 40, 10);
      ctx.fillStyle = '#fff6e0';
      ctx.fillRect(x - 10, y - 34, 8, 10);
      ctx.fillRect(x + 4, y - 34, 8, 10);
    } else if (type === 'boat') {
      const bob = Math.sin(this.time * 2.2) * 2;
      ctx.fillStyle = '#4a240e';
      ctx.fillRect(x - 22, y - 7 + bob, 44, 16);
      ctx.fillStyle = '#a86432';
      ctx.fillRect(x - 20, y - 5 + bob, 40, 12);
      ctx.fillStyle = '#d48d4e';
      ctx.fillRect(x - 16, y - 3 + bob, 32, 6);
      ctx.fillStyle = '#fff9ee';
      ctx.fillRect(x - 2, y - 26 + bob, 16, 18);
      ctx.fillStyle = '#5c2c10';
      ctx.fillRect(x - 4, y - 28 + bob, 3, 26);
    } else if (type === 'bench') {
      ctx.fillStyle = '#451f0c';
      ctx.fillRect(x - 24, y - 12, 48, 16);
      ctx.fillStyle = '#b56c32';
      ctx.fillRect(x - 22, y - 10, 44, 6);
      ctx.fillStyle = '#db914b';
      ctx.fillRect(x - 22, y - 2, 44, 4);
    } else if (type === 'sign') {
      ctx.fillStyle = '#451f0c';
      ctx.fillRect(x - 3, y - 18, 6, 22);
      ctx.fillRect(x - 26, y - 32, 52, 18);
      ctx.fillStyle = '#cf8642';
      ctx.fillRect(x - 24, y - 30, 48, 14);
      ctx.fillStyle = '#451f0c';
      ctx.fillRect(x - 18, y - 26, 36, 2);
      ctx.fillRect(x - 18, y - 21, 24, 2);
    } else if (type === 'mailbox') {
      // Caixinha de correio clássica do Stardew Valley (igual à imagem de referência!)
      ctx.fillStyle = '#451f0c';
      ctx.fillRect(x - 3, y - 18, 6, 22);
      ctx.fillStyle = '#995424';
      ctx.fillRect(x - 2, y - 16, 4, 18);
      ctx.fillStyle = '#333640';
      ctx.fillRect(x - 9, y - 30, 18, 14);
      ctx.fillStyle = '#6c7382';
      ctx.fillRect(x - 7, y - 28, 14, 10);
      ctx.fillStyle = '#e04242'; // bandeirinha levantada!
      ctx.fillRect(x + 7, y - 34, 4, 10);
    }
  }

  drawWarmLights(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const l of this.lamps) {
      const g = ctx.createRadialGradient(l.x, l.y - 34, 4, l.x, l.y - 34, 54);
      g.addColorStop(0, 'rgba(255, 222, 130, 0.28)');
      g.addColorStop(1, 'rgba(255, 222, 130, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(l.x - 54, l.y - 88, 108, 108);
    }
    const fx = 15.5 * TILE;
    const fy = 20.0 * TILE - 8;
    const r = 78 + Math.sin(this.time * 10) * 6;
    const fg = ctx.createRadialGradient(fx, fy, 6, fx, fy, r);
    fg.addColorStop(0, 'rgba(255, 175, 82, 0.38)');
    fg.addColorStop(1, 'rgba(255, 120, 40, 0)');
    ctx.fillStyle = fg;
    ctx.fillRect(fx - r, fy - r, r * 2, r * 2);
    ctx.restore();
  }

  drawParticles(ctx) {
    for (const p of this.ambientParticles) {
      if (p.type === 'firefly') {
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(p.phase * 2.2));
        ctx.fillStyle = `rgba(255, 240, 148, ${alpha})`;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 3, 3);
      } else if (p.type === 'butterfly') {
        const wing = Math.sin(this.time * 14 + p.phase) > 0 ? 4 : 2;
        ctx.fillStyle = '#3b2016';
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 4);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x - wing), Math.round(p.y), wing, 3);
        ctx.fillRect(Math.round(p.x + 2), Math.round(p.y), wing, 3);
      } else if (p.type === 'petal') {
        ctx.fillStyle = 'rgba(255, 186, 214, 0.9)';
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 4, 3);
      } else {
        ctx.fillStyle = 'rgba(232, 104, 42, 0.85)';
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 4, 3);
      }
    }

    for (const p of this.fxParticles) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      if (p.type === 'heart') {
        const x = Math.round(p.x);
        const y = Math.round(p.y);
        ctx.fillStyle = '#451c12';
        ctx.fillRect(x - 6, y - 4, 12, 8);
        ctx.fillRect(x - 3, y + 4, 6, 3);
        ctx.fillStyle = p.color;
        ctx.fillRect(x - 5, y - 3, 4, 3);
        ctx.fillRect(x + 1, y - 3, 4, 3);
        ctx.fillRect(x - 5, y, 10, 3);
        ctx.fillRect(x - 2, y + 3, 4, 3);
      } else if (p.type === 'confetti') {
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 5, 5);
      } else if (p.type === 'ripple') {
        const rad = (1 - a) * 22 + 4;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, rad, rad * 0.55, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawBubbles(ctx) {
    ctx.font = 'bold 12px "Nunito", system-ui, sans-serif';
    ctx.textAlign = 'center';

    this.bubbles.forEach((b, idx) => {
      const alpha = Math.min(1, b.life * 2);
      ctx.save();
      ctx.globalAlpha = alpha;
      const bx = Math.round(b.entity.x);
      const baseOff = b.entity.key === 'capivara' || b.entity.key === 'macaquinho' ? 46 : 78;
      const by = Math.round(b.entity.y - baseOff - idx * 32);
      const padX = 12;
      const w = Math.ceil(ctx.measureText(b.text).width) + padX * 2;
      const h = 26;

      ctx.fillStyle = '#4a210b';
      ctx.fillRect(Math.round(bx - w / 2 - 2), by - h - 2, w + 4, h + 4);
      ctx.fillStyle = '#fceac4';
      ctx.fillRect(Math.round(bx - w / 2), by - h, w, h);
      ctx.fillRect(bx - 3, by, 6, 4);

      ctx.fillStyle = '#4a210b';
      ctx.fillText(b.text, bx, by - 9);
      ctx.restore();
    });
  }

  drawGuidePointer(ctx, camLeft, camTop) {
    const nextMem = MEMORIAS.find((m) => !this.visited.has(m.id));
    let tx, ty, label;
    if (nextMem) {
      tx = (nextMem.tileX + 0.5) * TILE;
      ty = (nextMem.tileY + 0.5) * TILE;
      label = nextMem.mes;
    } else if (!this.finalOpened) {
      tx = 43.2 * TILE;
      ty = 4.5 * TILE;
      label = '💌';
    } else {
      return;
    }

    const sx = tx - camLeft;
    const sy = ty - camTop;
    const margin = 64;
    if (sx > margin && sx < this.viewW - margin && sy > margin && sy < this.viewH - margin) return;

    const cx = this.viewW / 2;
    const cy = this.viewH / 2;
    const ang = Math.atan2(sy - cy, sx - cx);
    const padX = this.viewW / 2 - 54;
    const padY = this.viewH / 2 - 92;
    const scale = Math.min(
      Math.abs(padX / (Math.cos(ang) || 0.0001)),
      Math.abs(padY / (Math.sin(ang) || 0.0001))
    );
    const px = cx + Math.cos(ang) * scale;
    const py = cy + Math.sin(ang) * scale;

    ctx.save();
    ctx.translate(px, py);
    ctx.fillStyle = '#f7d89c';
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5c280f';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.save();
    ctx.rotate(ang);
    ctx.fillStyle = '#b5571e';
    ctx.beginPath();
    ctx.moveTo(29, 0);
    ctx.lineTo(19, -7);
    ctx.lineTo(19, 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.font = 'bold 9px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#4a210b';
    ctx.fillText(label, 0, 1);
    ctx.restore();
  }

  loop(ts) {
    requestAnimationFrame(this.loop);
    const dt = Math.max(0, Math.min(0.05, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    this.update(dt);
    this.render();
  }
}
