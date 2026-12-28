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
const MAP_W = 76;
const MAP_H = 58;
const SHRINE_TX = 64.5;
const SHRINE_TY = 5.0;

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
const FINAL_OPENED_KEY = 'nosso2026_final_opened_v1';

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
    this.finalOpened = this.finalUnlocked && this.loadFinalOpened();
    this.chestCutsceneTimer = 0;
    this.chestCutsceneDuration = 2.9;
    this.cameraZoom = 1;
    this.targetZoom = 1;
    this.perryChatterTimer = 15 + Math.random() * 18;
    this.petZonesTriggered = new Set();

    this.leadKey = 'brilhinho';
    const startX = 19.5 * TILE;
    const startY = 50.0 * TILE;

    this.entities = {
      brilhinho: {
        key: 'brilhinho',
        name: CONFIG.casal.ela.nome,
        x: startX,
        y: startY,
        dir: 'down',
        moving: false,
        animTime: 0,
        trail: [],
      },
      ventinho: {
        key: 'ventinho',
        name: CONFIG.casal.ele.nome,
        x: startX - 24,
        y: startY - 36,
        dir: 'down',
        moving: false,
        animTime: 0,
        trail: [],
      },
      capivara: {
        key: 'capivara',
        name: CONFIG.casal.ela.pet,
        owner: 'brilhinho',
        x: startX + 26,
        y: startY - 14,
        dir: 'right',
        moving: false,
        animTime: 0,
        hopOffset: 0,
      },
      macaquinho: {
        key: 'macaquinho',
        name: CONFIG.casal.ele.pet,
        owner: 'ventinho',
        x: startX - 48,
        y: startY - 42,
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

    this.lightingProgress = this.visited.size / Math.max(1, MEMORIAS.length);
    this.skyStars = Array.from({ length: 44 }, (_, i) => ({
      rx: ((i * 73 + 19) % 97) / 97,
      ry: ((i * 41 + 11) % 61) / 100,
      size: i % 5 === 0 ? 3 : 2,
      phase: i * 1.37,
    }));
    this.guideTrail = this.computeGuideTrail();
    this.minimapBase = this.buildMinimapBase();
    this.minimapCanvas = null;

    this.celebrationTimer = 0;
    this.fireworkTimer = 0;
    this.fireworks = [];
    this.smokePuffs = [];
    this.smokeTimer = 0;
    this.seagulls = Array.from({ length: 5 }, (_, i) => ({
      x: (i * 15 + 6) * TILE,
      y: (44 + (i % 3) * 3.5) * TILE,
      vx: 26 + (i % 3) * 8,
      phase: i * 1.4,
    }));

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
      if (!Array.isArray(arr)) return [];
      const set = new Set(arr);
      // Mantém apenas o prefixo contíguo em ordem sequencial (1 -> 2 -> 3 ...)
      const sequential = [];
      for (const mem of MEMORIAS) {
        if (set.has(mem.id)) sequential.push(mem.id);
        else break;
      }
      return sequential;
    } catch {
      return [];
    }
  }

  getNextRequiredIndex() {
    for (let i = 0; i < MEMORIAS.length; i++) {
      if (!this.visited.has(MEMORIAS[i].id)) return i;
    }
    return MEMORIAS.length;
  }

  isMemoryUnlocked(mem) {
    if (this.visited.has(mem.id)) return true;
    const idx = MEMORIAS.findIndex((m) => m.id === mem.id);
    return idx === this.getNextRequiredIndex();
  }

  loadFinalOpened() {
    try {
      return localStorage.getItem(FINAL_OPENED_KEY) === '1';
    } catch {
      return false;
    }
  }

  saveFinalOpened(val) {
    try {
      if (val) localStorage.setItem(FINAL_OPENED_KEY, '1');
      else localStorage.removeItem(FINAL_OPENED_KEY);
    } catch {
      // ignora se storage indisponível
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
    this.chestCutsceneTimer = 0;
    this.petZonesTriggered.clear();
    this.guideTrail = this.computeGuideTrail();
    this.saveVisited();
    this.saveFinalOpened(false);
    this.callbacks.onProgressChange?.(this.getProgress());
  }

  getProgress() {
    return {
      visitedIds: [...this.visited],
      count: this.visited.size,
      total: MEMORIAS.length,
      finalUnlocked: this.finalUnlocked,
      finalOpened: this.finalOpened,
      leadKey: this.leadKey,
      region: this.getRegionNameAt(this.getLeader().x, this.getLeader().y),
    };
  }

  // ==========================================================================
  // MAPA 16-BIT EXPANDIDO (76x58 tiles)
  // ==========================================================================

  buildMap() {
    const grid = Array.from({ length: MAP_H }, () => Array(MAP_W).fill(T_SUMMER));

    for (let y = 0; y < MAP_H; y++) {
      for (let x = 0; x < MAP_W; x++) {
        const wX = Math.round(Math.sin(y * 0.35) * 1.6);
        const wY = Math.round(Math.sin(x * 0.25) * 1.2);
        if (y >= 53) {
          grid[y][x] = T_WATER;
        } else if (y >= 49) {
          grid[y][x] = T_SAND;
        } else if (y + wY >= 40) {
          // Faixa sul: Verão / Orla de Maceió + Praia de Sonho Verde
          grid[y][x] = T_SUMMER;
        } else if (y + wY >= 21) {
          // Meio: Bosque de Inverno (oeste) e Vila/Campus de Outono (leste)
          grid[y][x] = x + wX >= 33 ? T_AUTUMN : T_WINTER;
        } else {
          // Norte: Bosque (extremo noroeste) e Jardim de Primavera (centro/nordeste)
          grid[y][x] = x + wX >= 27 ? T_SPRING : T_WINTER;
        }
      }
    }

    // Ondinha natural na linha de areia e mar
    for (let x = 0; x < MAP_W; x++) {
      const wave = Math.round(Math.sin(x * 0.3) * 0.9);
      if (wave > 0) grid[48][x] = T_SAND;
      if (wave < 0) grid[52][x] = T_WATER;
    }

    // Enseada paradisíaca da Praia de Sonho Verde (canto sudeste)
    for (let y = 46; y <= 52; y++) {
      for (let x = 57; x <= 74; x++) {
        if (y >= 48 || (x >= 60 && y >= 47)) grid[y][x] = T_SAND;
      }
    }
    for (let y = 51; y <= 57; y++) {
      for (let x = 64; x <= 75; x++) {
        if (y >= 52 || x >= 68) grid[y][x] = T_WATER;
      }
    }

    // Rio atravessando o Bosque de Inverno (oeste)
    for (let y = 21; y <= 23; y++) {
      for (let x = 0; x <= 32; x++) {
        grid[y][x] = T_WATER;
      }
    }

    // Lago da UFAL / Casinha da Beira do Lago (leste)
    for (let y = 27; y <= 31; y++) {
      for (let x = 60; x <= 66; x++) {
        grid[y][x] = T_WATER;
      }
    }

    // Lago da Primavera (norte)
    for (let y = 7; y <= 10; y++) {
      for (let x = 35; x <= 41; x++) {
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

    // === REDE DE CAMINHOS DE TERRA DOURADA (ESTILO STARDEW VALLEY) ===
    // 1. Calçadão da Orla de Maceió até Praia de Sonho Verde
    paintRect(5, 47, 62, 48, T_PATH);
    paintRect(18, 49, 20, 55, T_WOOD); // Píer da Orla
    paintRect(29, 46, 31, 49, T_PATH); // Acesso à Roda Gigante
    paintRect(40, 44, 42, 48, T_PATH); // Acesso ao Café do Pôr do Sol

    // 2. Subida leste: Orla -> UFAL -> Beira do Lago -> Restaurante -> Cinema -> Rodoviária
    paintRect(55, 39, 57, 48, T_PATH); // Conexão Orla -> Vila/UFAL
    paintRect(36, 39, 68, 40, T_PATH); // Avenida UFAL / Rodoviária
    paintRect(67, 31, 69, 40, T_PATH); // Caminho para Casinha da Beira do Lago
    paintRect(48, 28, 50, 40, T_PATH); // Eixo central do Outono
    paintRect(34, 27, 68, 28, T_PATH); // Alameda Cinema & Restaurante Vero
    paintRect(34, 27, 36, 40, T_PATH); // Praça das Festas / Palco

    // 3. Bosque de Inverno & Vila da Família (oeste)
    paintRect(8, 34, 36, 35, T_PATH);  // Cabana -> Casinha da Família -> Palco
    paintRect(11, 24, 13, 35, T_PATH); // Acesso oeste às pontes
    paintRect(25, 24, 27, 35, T_PATH); // Acesso leste às pontes
    paintRect(11, 20, 13, 24, T_WOOD); // Ponte das Lanternas Oeste
    paintRect(25, 20, 27, 24, T_WOOD); // Ponte das Lanternas Leste

    // 4. Avenida das Cerejeiras (norte) -> Praça do Natal -> Escadaria -> Mirante
    paintRect(11, 15, 65, 17, T_PATH); // Grande Avenida Norte
    paintRect(11, 15, 13, 20, T_PATH);
    paintRect(25, 15, 27, 20, T_PATH);
    paintRect(52, 11, 58, 16, T_PATH); // Praça do Natal
    paintRect(63, 7, 66, 17, T_STONE); // Escadaria Dourada
    paintRect(61, 2, 68, 7, T_STONE);  // Mirante de 2026

    return grid;
  }

  populateWorld() {
    this.buildings = [
      // VERÃO / ORLA DE MACEIÓ
      {
        type: 'ferris',
        label: 'Roda Gigante da Orla',
        x: 27.0 * TILE,
        y: 41.2 * TILE,
        w: 6.4 * TILE,
        h: 6.2 * TILE,
        solid: { x: 28.0 * TILE, y: 45.2 * TILE, w: 4.4 * TILE, h: 1.8 * TILE },
      },
      {
        type: 'cafe',
        label: 'Café do Pôr do Sol',
        x: 38.2 * TILE,
        y: 40.4 * TILE,
        w: 5.8 * TILE,
        h: 4.5 * TILE,
        solid: { x: 38.5 * TILE, y: 42.0 * TILE, w: 5.2 * TILE, h: 2.7 * TILE },
      },
      // OUTONO / VILA, UFAL & RESTAURANTES
      {
        type: 'university',
        label: 'UFAL',
        x: 58.2 * TILE,
        y: 33.4 * TILE,
        w: 7.4 * TILE,
        h: 5.0 * TILE,
        solid: { x: 58.5 * TILE, y: 35.2 * TILE, w: 6.8 * TILE, h: 3.0 * TILE },
      },
      {
        type: 'busstation',
        label: 'Rodoviária',
        x: 46.2 * TILE,
        y: 33.8 * TILE,
        w: 6.4 * TILE,
        h: 4.4 * TILE,
        solid: { x: 46.5 * TILE, y: 35.4 * TILE, w: 5.8 * TILE, h: 2.6 * TILE },
      },
      {
        type: 'stage',
        label: 'Palco & Calourada',
        x: 34.4 * TILE,
        y: 29.0 * TILE,
        w: 6.2 * TILE,
        h: 4.4 * TILE,
        solid: { x: 34.6 * TILE, y: 30.8 * TILE, w: 5.8 * TILE, h: 2.4 * TILE },
      },
      {
        type: 'cinema',
        label: 'Cine Pipoca',
        x: 42.0 * TILE,
        y: 22.0 * TILE,
        w: 6.4 * TILE,
        h: 4.6 * TILE,
        solid: { x: 42.2 * TILE, y: 23.6 * TILE, w: 6.0 * TILE, h: 2.8 * TILE },
      },
      {
        type: 'restaurant',
        label: 'Vero & Mediterrâneo',
        x: 52.0 * TILE,
        y: 22.0 * TILE,
        w: 6.4 * TILE,
        h: 4.6 * TILE,
        solid: { x: 52.2 * TILE, y: 23.6 * TILE, w: 6.0 * TILE, h: 2.8 * TILE },
      },
      {
        type: 'familyhouse',
        label: 'Casinha da Beira do Lago',
        x: 67.2 * TILE,
        y: 25.0 * TILE,
        w: 5.4 * TILE,
        h: 4.4 * TILE,
        solid: { x: 67.4 * TILE, y: 26.8 * TILE, w: 5.0 * TILE, h: 2.4 * TILE },
      },
      // INVERNO / BOSQUE & FAMÍLIA
      {
        type: 'cabin',
        label: 'Cabana da Fogueira',
        x: 4.5 * TILE,
        y: 28.2 * TILE,
        w: 5.5 * TILE,
        h: 4.6 * TILE,
        solid: { x: 4.8 * TILE, y: 30.0 * TILE, w: 4.9 * TILE, h: 2.6 * TILE },
      },
      {
        type: 'familyhouse',
        label: 'Casa da Família',
        x: 17.5 * TILE,
        y: 28.4 * TILE,
        w: 5.6 * TILE,
        h: 4.5 * TILE,
        solid: { x: 17.8 * TILE, y: 30.2 * TILE, w: 5.0 * TILE, h: 2.5 * TILE },
      },
      // PRIMAVERA / MIRANTE DE 2026
      {
        type: 'gazebo',
        label: 'Mirante de 2026',
        x: 61.5 * TILE,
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
      { type: 'campfire', x: 14.5 * TILE, y: 31.2 * TILE },
      { type: 'xmastree', x: 55.2 * TILE, y: 12.6 * TILE },
      { type: 'umbrella', x: 13.0 * TILE, y: 50.6 * TILE },
      { type: 'umbrella', x: 24.5 * TILE, y: 50.6 * TILE },
      { type: 'umbrella', x: 46.5 * TILE, y: 50.6 * TILE },
      { type: 'umbrella', x: 62.5 * TILE, y: 49.4 * TILE },
      { type: 'boat', x: 23.0 * TILE, y: 54.4 * TILE },
      { type: 'boat', x: 68.5 * TILE, y: 54.0 * TILE },
      { type: 'bench', x: 32.0 * TILE, y: 46.4 * TILE },
      { type: 'bench', x: 29.0 * TILE, y: 36.2 * TILE },
      { type: 'bench', x: 46.0 * TILE, y: 14.2 * TILE },
      { type: 'picnic', x: 45.0 * TILE, y: 10.6 * TILE },
      { type: 'crops', x: 10.5 * TILE, y: 43.4 * TILE },
      { type: 'crops', x: 12.8 * TILE, y: 43.4 * TILE },
      { type: 'crops', x: 22.0 * TILE, y: 18.2 * TILE },
      { type: 'crops', x: 51.0 * TILE, y: 42.4 * TILE },
      { type: 'sign', x: 6.5 * TILE, y: 46.2 * TILE },
      { type: 'mailbox', x: 10.6 * TILE, y: 32.6 * TILE },
      { type: 'mailbox', x: 23.6 * TILE, y: 32.8 * TILE },
    ];
    this.colliders.push({ x: 14.1 * TILE, y: 30.8 * TILE, w: 0.9 * TILE, h: 0.8 * TILE });
    this.colliders.push({ x: 54.5 * TILE, y: 11.8 * TILE, w: 1.4 * TILE, h: 1.2 * TILE });

    // Props icônicos de Stardew Valley (poços, cercas, arbustos floridos, tocos, caixas)
    const addProp = (kind, tx, ty, solid = false) => {
      const wx = tx * TILE;
      const wy = ty * TILE;
      this.stardewProps.push({ kind, x: wx, y: wy });
      if (solid) {
        this.colliders.push({ x: wx - 16, y: wy - 14, w: 32, h: 16 });
      }
    };

    addProp('well', 29.5, 32.2, true);
    addProp('well', 49.0, 12.2, true);
    addProp('crate', 10.2, 29.8, true);
    addProp('crate', 44.5, 44.2, true);
    addProp('stump', 16.5, 43.5, true);
    addProp('stump', 65.5, 43.5, true);
    addProp('stump', 31.5, 13.0, true);

    // Cercas de madeira estilo fazenda Stardew
    for (let x = 22; x <= 25; x++) addProp('fence', x, 46.0, false);
    for (let x = 44; x <= 48; x++) addProp('fence', x, 45.8, false);
    for (let x = 15; x <= 19; x++) addProp('fence', x, 14.2, false);
    for (let x = 29; x <= 33; x++) addProp('fence', x, 14.2, false);

    // Arbustos floridos
    const hedges = [
      [8.5, 46.2], [15.5, 46.2], [35.5, 46.2], [53.0, 46.2],
      [33.5, 38.2], [44.2, 38.2], [58.0, 29.2], [65.0, 25.8],
      [16.0, 33.4], [24.2, 33.4], [34.5, 14.2], [42.5, 14.2],
      [60.8, 7.2], [68.2, 7.2],
    ];
    for (const [hx, hy] of hedges) addProp('hedge', hx, hy, false);

    // Postes de luz quente
    const lampCoords = [
      [8, 46.5], [17, 46.5], [26, 46.5], [37, 46.5], [49, 46.5], [59, 46.5],
      [54.5, 42], [42, 38.5], [54, 38.5], [66.5, 38.5],
      [41, 26.8], [50.5, 26.8], [60, 26.8], [33.5, 34.0],
      [16, 33.8], [24, 33.8], [10.5, 24.4], [13.5, 24.4], [10.5, 19.6], [13.5, 19.6],
      [24.5, 24.4], [27.5, 24.4], [24.5, 19.6], [27.5, 19.6],
      [18, 14.6], [32, 14.6], [46, 14.6], [59, 14.6],
      [62.5, 9], [66.5, 9], [61.5, 5.4], [67.5, 5.4],
    ];
    for (const [tx, ty] of lampCoords) {
      this.lamps.push({ x: tx * TILE, y: ty * TILE });
    }

    // Árvores 16-bit (Verão, Palmeiras, Outono, Pinheiros e Cerejeiras)
    const candidates = [
      // Palmeiras na orla e Praia de Sonho Verde
      [3, 50, 'treePalm'], [10, 51, 'treePalm'], [26, 50.8, 'treePalm'], [36, 50.6, 'treePalm'],
      [49, 51, 'treePalm'], [57, 49.5, 'treePalm'], [65, 48.2, 'treePalm'], [71, 47.8, 'treePalm'],
      // Árvores de Verão
      [4, 42.5, 'treeSummer'], [8, 41.5, 'treeSummer'], [14, 41.8, 'treeSummer'],
      [20, 42.2, 'treeSummer'], [24, 43.2, 'treeSummer'], [34.5, 42.2, 'treeSummer'],
      [47, 42.5, 'treeSummer'], [52, 44.0, 'treeSummer'], [61, 43.2, 'treeSummer'], [70, 43.0, 'treeSummer'],
      // Árvores de Outono
      [34, 24.2, 'treeAutumn'], [39, 25.0, 'treeAutumn'], [50, 21.0, 'treeAutumn'],
      [60, 22.5, 'treeAutumn'], [72, 34.0, 'treeAutumn'], [72, 38.5, 'treeAutumn'],
      [67, 36.5, 'treeAutumn'], [44, 30.5, 'treeAutumn'], [55, 31.2, 'treeAutumn'],
      [73, 24.5, 'treeAutumn'], [64, 23.0, 'treeAutumn'],
      // Pinheiros do Bosque de Inverno
      [3, 36.5, 'treePine'], [6.5, 37.5, 'treePine'], [15, 37.5, 'treePine'], [22, 37.5, 'treePine'],
      [29, 38.0, 'treePine'], [3, 26.0, 'treePine'], [14, 26.2, 'treePine'], [22, 26.2, 'treePine'],
      [30, 26.5, 'treePine'], [4, 18.0, 'treePine'], [8, 17.5, 'treePine'], [17, 18.2, 'treePine'],
      [21, 18.2, 'treePine'], [4, 11.0, 'treePine'], [9, 10.5, 'treePine'], [15, 11.2, 'treePine'],
      [22, 10.5, 'treePine'], [5, 5.5, 'treePine'], [12, 5.5, 'treePine'], [19, 6.0, 'treePine'],
      // Cerejeiras de Primavera
      [30, 19.2, 'treeSpring'], [35, 19.2, 'treeSpring'], [44, 19.0, 'treeSpring'],
      [53, 19.0, 'treeSpring'], [62, 19.2, 'treeSpring'], [71, 18.8, 'treeSpring'],
      [29, 9.5, 'treeSpring'], [32, 5.2, 'treeSpring'], [44, 5.5, 'treeSpring'],
      [50, 6.5, 'treeSpring'], [57, 6.0, 'treeSpring'], [70, 13.5, 'treeSpring'],
      [71, 8.5, 'treeSpring'], [71, 4.2, 'treeSpring'], [58, 3.2, 'treeSpring'],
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
    const total = window.innerWidth <= 720 ? 38 : 72;
    for (let i = 0; i < total; i++) {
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

      const gx = SHRINE_TX * TILE;
      const gy = SHRINE_TY * TILE;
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

      this._draggingPointerId = e.pointerId;
      this.clickTarget = { x: world.x, y: world.y };
      this.spawnClickRipple(world.x, world.y);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this._draggingPointerId !== e.pointerId || !this.started || this.paused) return;
      const rect = this.canvas.getBoundingClientRect();
      const world = this.screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
      this.clickTarget = { x: world.x, y: world.y };
    });

    const endDrag = (e) => {
      if (this._draggingPointerId === e.pointerId) {
        this._draggingPointerId = null;
      }
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);
    this.canvas.addEventListener('pointerleave', endDrag);
  }

  setJoystickVector(vx, vy) {
    this.joyVec.x = vx;
    this.joyVec.y = vy;
    if (Math.hypot(vx, vy) > 0.1) this.clickTarget = null;
  }

  walkToNextObjective() {
    if (!this.started || this.paused) return;
    const nextIdx = this.getNextRequiredIndex();
    if (nextIdx >= MEMORIAS.length) {
      const gx = SHRINE_TX * TILE;
      const gy = SHRINE_TY * TILE;
      this.clickTarget = { x: gx, y: gy + 16, autoInteractFinal: true };
      this.spawnClickRipple(gx, gy);
      return;
    }
    const mem = MEMORIAS[nextIdx];
    const mx = (mem.tileX + 0.5) * TILE;
    const my = (mem.tileY + 0.5) * TILE;
    this.clickTarget = { x: mx, y: my + 12, autoInteract: mem };
    this.spawnClickRipple(mx, my);
  }

  startGame() {
    this.started = true;
    this.paused = false;
    sound.startMusic();
    sound.playMemoryOpen();
    this.callbacks.onDialogue?.({
      speakerKey: 'brilhinho',
      speakerName: CONFIG.casal.ela.nome,
      text: 'Bem-vinda a O Ano dos Sonhos! Vamos passear juntos com a Clapivara e o Brisinha pelas nossas memórias!',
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
          ? 'Agora eu guio o passeio! Vem comigo, Ventinho e Clapivara! ✨'
          : 'Deixa que eu guio agora! Vem comigo, Brilhinho e Brisinha! 🌬️',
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
    let text = lines[Math.floor(Math.random() * lines.length)];
    pet.hopOffset = 1;
    if (petKey === 'capivara') {
      if (Math.random() < 0.35) {
        sound.playPlatypusChatter();
        text = 'Krrrrrr-krr! 🍒✨';
      } else {
        sound.playCapybara();
      }
    } else {
      sound.playMonkey();
    }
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

  triggerClapivaraPlatypusLaugh() {
    const cap = this.entities.capivara;
    if (!cap) return;
    sound.playPlatypusChatter();
    cap.hopOffset = 0.85;
    this.spawnHearts(cap.x, cap.y - 26, 3);
    this.addBubble(cap, 'Krrrrrr-krr! 🍒', 2.4);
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
    if (!this.isMemoryUnlocked(mem)) {
      const nextIdx = this.getNextRequiredIndex();
      const nextMem = MEMORIAS[nextIdx];
      sound.playSwitch();
      this.callbacks.onDialogue?.({
        speakerKey: this.leadKey,
        speakerName: this.getLeader().name,
        text: nextMem
          ? `Calma! Primeiro precisamos coletar o objetivo ${nextMem.mes} (${nextMem.titulo}) antes de abrir ${mem.mes}. Siga a seta guia! ✨`
          : `Vamos seguir a ordem das nossas memórias! ✨`,
      });
      return;
    }
    const isNew = !this.visited.has(mem.id);
    if (isNew) {
      this.visited.add(mem.id);
      this.saveVisited();
      this.guideTrail = this.computeGuideTrail();
      this.spawnHearts((mem.tileX + 0.5) * TILE, (mem.tileY + 0.2) * TILE, 10);
      // Pets comemoram juntinhos cada nova memória descoberta!
      this.entities.capivara.hopOffset = 0.85;
      this.entities.macaquinho.hopOffset = 0.85;
      this.spawnHearts(this.entities.capivara.x, this.entities.capivara.y - 26, 3);
      this.spawnHearts(this.entities.macaquinho.x, this.entities.macaquinho.y - 26, 3);
      if (this.visited.size >= MEMORIAS.length && !this.finalUnlocked) {
        this.finalUnlocked = true;
        this.addBubble(this.entities.capivara, 'O baú brilhou!! 🍒✨', 3.6);
        this.addBubble(this.entities.macaquinho, 'Partiu Mirante!! 🐒🎉', 3.6);
        this.callbacks.onDialogue?.({
          speakerKey: 'ventinho',
          speakerName: CONFIG.casal.ele.nome,
          text: `Todas as ${MEMORIAS.length} memórias foram encontradas! Suba até o Mirante de 2026 para abrir o baú da nossa Lembrança Final! ✨`,
        });
      }
      this.callbacks.onProgressChange?.(this.getProgress());
    }
    sound.playMemoryOpen();
    this.setPaused(true);
    this.callbacks.onOpenMemory?.(mem, isNew);
  }

  tryOpenFinalLetter() {
    if (this.chestCutsceneTimer > 0) return;
    if (!this.finalUnlocked) {
      const falta = MEMORIAS.length - this.visited.size;
      sound.playSwitch();
      this.callbacks.onDialogue?.({
        speakerKey: this.leadKey,
        speakerName: this.getLeader().name,
        text: `Faltam ${falta} memória${falta > 1 ? 's' : ''} no mapa para abrir o baú da Lembrança Final no Mirante! ✨`,
      });
      return;
    }

    const wasAlreadyOpened = this.finalOpened;
    sound.playChestOpen();
    this.finalOpened = true;
    this.saveFinalOpened(true);
    this.callbacks.onProgressChange?.(this.getProgress());

    // Cinemática limpa: limpa balões de fala, oculta pop-ups e aproxima todos do baú
    this.bubbles = [];
    this.clickTarget = null;
    this.callbacks.onCutsceneChange?.(true);

    const chestX = SHRINE_TX * TILE;
    const chestY = SHRINE_TY * TILE;
    // Posiciona o casal e os pets formando um semicírculo ao redor do baú olhando para ele
    this.entities.brilhinho.x = chestX - 24;
    this.entities.brilhinho.y = chestY + 42;
    this.entities.brilhinho.dir = 'up';
    this.entities.brilhinho.moving = false;
    this.entities.brilhinho.trail = [];

    this.entities.ventinho.x = chestX + 24;
    this.entities.ventinho.y = chestY + 42;
    this.entities.ventinho.dir = 'up';
    this.entities.ventinho.moving = false;
    this.entities.ventinho.trail = [];

    this.entities.capivara.x = chestX - 58;
    this.entities.capivara.y = chestY + 48;
    this.entities.capivara.dir = 'right';
    this.entities.capivara.hopOffset = 1;

    this.entities.macaquinho.x = chestX + 58;
    this.entities.macaquinho.y = chestY + 48;
    this.entities.macaquinho.dir = 'left';
    this.entities.macaquinho.hopOffset = 1;

    // Celebração em ritmo mais lento e cinematográfico com zoom focado no baú
    this.celebrationTimer = 16;
    this.fireworkTimer = 0;
    this.spawnFireworkBurst(this.viewW * 0.28, this.viewH * 0.28);
    this.spawnFireworkBurst(this.viewW * 0.72, this.viewH * 0.25);
    this.spawnFireworkBurst(this.viewW * 0.5, this.viewH * 0.2);
    this.spawnConfetti(chestX, chestY - 14, 68);

    this.targetZoom = this.viewW <= 720 ? 1.38 : 1.55;
    this.chestCutsceneDuration = wasAlreadyOpened ? 1.5 : 2.9;
    this.chestCutsceneTimer = this.chestCutsceneDuration;
  }

  endChestCutscene() {
    this.chestCutsceneTimer = 0;
    this.targetZoom = 1;
    this.callbacks.onCutsceneChange?.(false);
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
    if (ty >= 40) return tx >= 56 ? 'Praia de Sonho Verde · Verão' : 'Orla de Maceió · Verão';
    if (tx >= 59 && ty <= 8) return 'Mirante de 2026';
    if (ty <= 20 && tx >= 27) return 'Jardim das Cerejeiras · Primavera';
    if (tx < 33) return 'Bosque das Luzes · Inverno';
    return 'Vila & Campus · Outono';
  }

  updateThematicPetReactions(lead) {
    const spots = [
      {
        id: 'orla',
        tx: 26,
        ty: 48,
        r: 4.5,
        pet: 'capivara',
        text: 'Brisinha da praia na cerejinha! 🍒🌊',
      },
      {
        id: 'ufal',
        tx: 55,
        ty: 33,
        r: 5.5,
        pet: 'macaquinho',
        text: 'Orgulho da futura doutora! 🩺🐒',
      },
      {
        id: 'cinema',
        tx: 47,
        ty: 21,
        r: 4.5,
        pet: 'macaquinho',
        text: 'Cheirinho de pipoca no cinema! 🍿🐒',
      },
      {
        id: 'vero',
        tx: 57,
        ty: 21,
        r: 4.5,
        pet: 'capivara',
        text: 'Jantar romântico aprovado! 🍒🕯️',
      },
      {
        id: 'mirante_unlocked',
        tx: SHRINE_TX,
        ty: SHRINE_TY + 2,
        r: 4.5,
        pet: 'capivara',
        text: 'O baú tá esperando vocês! ✨🍒',
        requireUnlocked: true,
      },
    ];

    const ltx = lead.x / TILE;
    const lty = lead.y / TILE;
    for (const s of spots) {
      if (this.petZonesTriggered.has(s.id)) continue;
      if (s.requireUnlocked && !this.finalUnlocked) continue;
      if (Math.hypot(ltx - s.tx, lty - s.ty) <= s.r) {
        this.petZonesTriggered.add(s.id);
        const pet = this.entities[s.pet];
        if (pet) {
          pet.hopOffset = 0.8;
          this.spawnHearts(pet.x, pet.y - 26, 4);
          this.addBubble(pet, s.text, 3.4);
          if (s.pet === 'capivara') sound.playCapybara();
          else sound.playMonkey();
        }
        break;
      }
    }
  }

  update(dt) {
    const inCutscene = this.chestCutsceneTimer > 0;
    const animDt = inCutscene ? dt * 0.46 : dt;

    this.time += animDt;
    const targetLight = this.visited.size / Math.max(1, MEMORIAS.length);
    this.lightingProgress += (targetLight - this.lightingProgress) * Math.min(1, dt * 1.4);
    this.updateAmbientParticles(animDt);
    this.updateFxParticles(animDt);
    this.updateBubbles(dt);
    this.updateLivingWorld(animDt);

    if (!this.started || this.paused) {
      this.updateCamera(dt);
      return;
    }

    // Mini cena cinematográfica de abertura do baú em câmera lenta com zoom antes do vídeo
    if (inCutscene) {
      this.chestCutsceneTimer -= dt;
      this.bubbles = [];
      // Pulinhos comemorativos lentos e suaves dos pets durante a cinemática
      for (const pet of [this.entities.capivara, this.entities.macaquinho]) {
        if (pet.hopOffset > 0) pet.hopOffset = Math.max(0, pet.hopOffset - dt * 1.05);
        else pet.hopOffset = 0.72;
      }
      this.updateCamera(dt);
      if (this.chestCutsceneTimer <= 0) {
        this.chestCutsceneTimer = 0;
        this.setPaused(true);
        this.callbacks.onOpenFinalLetter?.(CONFIG.lembrancaFinal);
      }
      return;
    }

    // Barulhinho esporádico de ornitorrinco (Perry) da Clapivara enquanto passeiam!
    this.perryChatterTimer -= dt;
    if (this.perryChatterTimer <= 0) {
      this.perryChatterTimer = 22 + Math.random() * 22;
      this.triggerClapivaraPlatypusLaugh();
    }

    const lead = this.getLeader();
    const partner = this.getPartner();
    this.updateThematicPetReactions(lead);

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
        const unlocked = this.isMemoryUnlocked(mem);
        const nextMem = MEMORIAS[this.getNextRequiredIndex()];
        best = {
          type: 'memory',
          memory: mem,
          label: unlocked
            ? `${mem.mes} · ${mem.titulo}`
            : `🔒 ${mem.mes} · Pegue ${nextMem ? nextMem.mes : 'o anterior'} primeiro`,
          visited: this.visited.has(mem.id),
        };
      }
    }

    const gx = SHRINE_TX * TILE;
    const gy = SHRINE_TY * TILE;
    if (Math.hypot(lead.x - gx, lead.y - gy) < 76) {
      best = {
        type: 'final',
        label: this.finalUnlocked
          ? 'Abrir Lembrança Final ✨'
          : `Lembrança Final (${this.visited.size}/${MEMORIAS.length})`,
      };
    }

    const prevKey = this.nearbyTarget ? this.nearbyTarget.label : null;
    const nextKey = best ? best.label : null;
    this.nearbyTarget = best;
    if (prevKey !== nextKey) this.callbacks.onNearbyChange?.(best);
  }

  updateCamera(dt) {
    const zoomLerp = 1 - Math.exp(-3.4 * dt);
    this.cameraZoom += (this.targetZoom - this.cameraZoom) * zoomLerp;
    if (Math.abs(this.cameraZoom - this.targetZoom) < 0.002) {
      this.cameraZoom = this.targetZoom;
    }

    const inCutscene = this.chestCutsceneTimer > 0;
    const lead = this.getLeader();
    const goalX = inCutscene ? SHRINE_TX * TILE : lead.x;
    const goalY = inCutscene ? (SHRINE_TY + 0.55) * TILE : lead.y;

    const lerp = 1 - Math.exp(-(inCutscene ? 4.2 : 6.5) * dt);
    this.cam.x += (goalX - this.cam.x) * lerp;
    this.cam.y += (goalY - this.cam.y) * lerp;

    const halfW = this.viewW / (2 * this.cameraZoom);
    const halfH = this.viewH / (2 * this.cameraZoom);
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
    const isCoarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, isCoarse ? 1.5 : 2);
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
    const zoom = this.cameraZoom || 1;
    return {
      x: sx / zoom + (this.cam.x - this.viewW / (2 * zoom)),
      y: sy / zoom + (this.cam.y - this.viewH / (2 * zoom)),
    };
  }

  render() {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;

    const zoom = this.cameraZoom || 1;
    const viewWorldW = this.viewW / zoom;
    const viewWorldH = this.viewH / zoom;
    const camLeft = Math.round(this.cam.x - viewWorldW / 2);
    const camTop = Math.round(this.cam.y - viewWorldH / 2);

    ctx.fillStyle = '#2d4f38';
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    ctx.save();
    if (zoom !== 1) ctx.scale(zoom, zoom);
    ctx.translate(-camLeft, -camTop);

    const startCol = Math.max(0, Math.floor(camLeft / TILE) - 1);
    const endCol = Math.min(MAP_W - 1, Math.ceil((camLeft + viewWorldW) / TILE) + 1);
    const startRow = Math.max(0, Math.floor(camTop / TILE) - 1);
    const endRow = Math.min(MAP_H - 1, Math.ceil((camTop + viewWorldH) / TILE) + 1);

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

    // 2. Decorações planas de chão (piquenique, canteiros de plantinhas) e trilha iluminada
    for (const d of this.decorations) {
      if (d.type === 'picnic') this.drawPicnic(ctx, d.x, d.y);
      else if (d.type === 'crops') this.drawCrops(ctx, d.x, d.y);
    }
    this.drawGuideTrail(ctx);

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
      y: (SHRINE_TY + 1.2) * TILE,
      draw: () => this.drawFinalShrine(ctx, SHRINE_TX * TILE, SHRINE_TY * TILE),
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

    // 5. Partículas, detalhes vivos & balões
    this.drawParticles(ctx);
    this.drawLivingWorld(ctx);
    this.drawBubbles(ctx);

    ctx.restore();

    // 6. Ciclo de iluminação dinâmico (Amanhecer -> Pôr do Sol -> Noite Estrelada)
    this.drawAtmosphereOverlay(ctx);
    this.drawFireworks(ctx);

    if (this.started && !this.paused) {
      this.drawGuidePointer(ctx, camLeft, camTop);
      this.renderMinimap(camLeft, camTop);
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
    const dir = isPet ? (ent.dir === 'left' ? 'left' : 'right') : ent.dir;
    const frames = this.sprites[ent.key][dir];

    let frameIdx = 0;
    if (ent.moving) {
      if (frames.length >= 4) {
        const walkCycle = [1, 2, 3, 0];
        frameIdx = walkCycle[Math.floor(ent.animTime) % walkCycle.length];
      } else {
        frameIdx = (Math.floor(ent.animTime) % 2) + 1;
      }
    }
    const sprite = frames[frameIdx] || frames[0];

    // Sombra suave Stardew no chão
    ctx.fillStyle = 'rgba(38, 22, 12, 0.30)';
    const sw = isPet ? 32 : 36;
    ctx.beginPath();
    ctx.ellipse(Math.round(ent.x), Math.round(ent.y + 1), sw / 2, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    let bounce = 0;
    if (isPet && ent.hopOffset > 0) {
      bounce = Math.sin(ent.hopOffset * Math.PI) * 16;
    } else if (ent.moving && !this.sprites.highResReady) {
      bounce = Math.abs(Math.sin(ent.animTime * Math.PI * 0.5)) * (ent.key === 'macaquinho' ? 6 : 3);
    }

    const drawX = Math.round(ent.x - sprite.width / 2);
    const drawY = Math.round(ent.y - sprite.height + 4 - bounce);
    ctx.drawImage(sprite, drawX, drawY);

    if (!isPet && ent.key === this.leadKey && this.chestCutsceneTimer <= 0) {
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
    const unlocked = this.isMemoryUnlocked(mem);
    const locked = !visited && !unlocked;
    const bob = locked ? 0 : Math.sin(this.time * 3 + mem.tileX) * 4;
    const isNear = this.nearbyTarget?.type === 'memory' && this.nearbyTarget.memory.id === mem.id;

    const pulse = 0.25 + Math.sin(this.time * 3.5 + mem.tileY) * 0.1;
    ctx.fillStyle = visited
      ? `rgba(121, 199, 50, ${pulse})`
      : locked
        ? 'rgba(80, 62, 48, 0.20)'
        : `rgba(255, 212, 92, ${pulse + 0.22})`;
    ctx.beginPath();
    ctx.ellipse(x, y + 6, isNear ? 24 : 18, isNear ? 11 : 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pedestal de madeira Stardew
    ctx.fillStyle = '#4a210b';
    ctx.fillRect(x - 11, y - 3, 22, 11);
    ctx.fillStyle = locked ? '#876d57' : '#b86d32';
    ctx.fillRect(x - 9, y - 1, 18, 7);
    ctx.fillStyle = locked ? '#a88f78' : '#e09953';
    ctx.fillRect(x - 9, y - 1, 18, 2);

    // Moldura polaroid dourada flutuante
    const py = Math.round(y - 30 + bob);
    ctx.fillStyle = '#4a210b';
    ctx.fillRect(x - 13, py - 2, 26, 25);
    ctx.fillStyle = visited ? '#e6fad9' : locked ? '#d9cec0' : '#fff8e8';
    ctx.fillRect(x - 11, py, 22, 21);

    ctx.fillStyle = visited ? '#5cb828' : locked ? '#8c7e70' : '#e05a5a';
    ctx.fillRect(x - 9, py + 2, 18, 13);

    if (locked) {
      // Cadeado 16-bit
      ctx.fillStyle = '#f2e4cf';
      ctx.fillRect(x - 3, py + 4, 6, 2);
      ctx.fillRect(x - 3, py + 5, 2, 3);
      ctx.fillRect(x + 1, py + 5, 2, 3);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(x - 4, py + 8, 8, 6);
      ctx.fillStyle = '#4a210b';
      ctx.fillRect(x - 1, py + 10, 2, 2);
    } else {
      // Coraçãozinho 16-bit
      ctx.fillStyle = '#fff9f0';
      ctx.fillRect(x - 4, py + 5, 3, 3);
      ctx.fillRect(x + 1, py + 5, 3, 3);
      ctx.fillRect(x - 3, py + 8, 6, 2);
      ctx.fillRect(x - 1, py + 10, 2, 2);
    }

    // Plaquinha de madeira com o número
    ctx.font = 'bold 9px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    const badge = visited ? `${mem.mes} ✓` : locked ? `${mem.mes} 🔒` : `${mem.mes} ★`;
    const bw = ctx.measureText(badge).width + 12;
    ctx.fillStyle = '#4a210b';
    ctx.fillRect(Math.round(x - bw / 2 - 2), py - 20, Math.round(bw + 4), 17);
    ctx.fillStyle = visited ? '#4b8f29' : locked ? '#6e5c4c' : '#c9611e';
    ctx.fillRect(Math.round(x - bw / 2), py - 18, Math.round(bw), 13);
    ctx.fillStyle = locked ? '#e0d3c3' : '#fff5d6';
    ctx.fillText(badge, x, py - 7);
  }

  drawFinalShrine(ctx, x, y) {
    const unlocked = this.finalUnlocked;
    const opened = this.finalOpened;
    const bob = unlocked ? Math.sin(this.time * 2.8) * 3.5 : Math.sin(this.time * 1.6) * 1.2;
    const glow = unlocked ? 0.45 + Math.sin(this.time * 4) * 0.1 : 0.16;

    // Aura dourada sob o bauzinho
    ctx.fillStyle = `rgba(255, 206, 92, ${glow})`;
    ctx.beginPath();
    ctx.ellipse(x, y + 6, unlocked ? 32 : 24, unlocked ? 14 : 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Feixe de luz dourada subindo na cena cinematográfica de abertura do baú!
    if (this.chestCutsceneTimer > 0) {
      const progress = Math.min(1, 1 - this.chestCutsceneTimer / Math.max(0.5, this.chestCutsceneDuration));
      const beamH = 42 + progress * 105;
      const beamW = 24 + progress * 40;
      const grad = ctx.createLinearGradient(x, y - 16, x, y - 16 - beamH);
      grad.addColorStop(0, 'rgba(255, 244, 170, 0.85)');
      grad.addColorStop(0.55, 'rgba(255, 210, 92, 0.45)');
      grad.addColorStop(1, 'rgba(255, 210, 92, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x - 12, y - 16);
      ctx.lineTo(x + 12, y - 16);
      ctx.lineTo(x + beamW / 2, y - 16 - beamH);
      ctx.lineTo(x - beamW / 2, y - 16 - beamH);
      ctx.closePath();
      ctx.fill();
    }

    // Sombra de contato
    ctx.fillStyle = 'rgba(42, 22, 12, 0.34)';
    ctx.beginPath();
    ctx.ellipse(x, y + 5, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    const cx = Math.round(x);
    const cy = Math.round(y - 24 + bob);

    // Paleta 16-bit do bauzinho (dourado quando desbloqueado, madeira rústica quando trancado)
    const outline = '#3d1c0a';
    const woodDark = unlocked ? '#8c4218' : '#6e472d';
    const woodMid = unlocked ? '#b85c24' : '#8a5d3e';
    const woodLight = unlocked ? '#d97b38' : '#a37554';
    const metalDark = unlocked ? '#b87a14' : '#5e564f';
    const metalMid = unlocked ? '#f2b82e' : '#8a827a';
    const metalLight = unlocked ? '#fff0a6' : '#bab2aa';

    // Corpo do baú (32×24 com tampa arredondada em pixel-art)
    // Contorno externo
    ctx.fillStyle = outline;
    ctx.fillRect(cx - 17, cy - 2, 34, 24);
    ctx.fillRect(cx - 15, cy - 5, 30, 4);

    // Base de madeira (parte inferior)
    ctx.fillStyle = woodDark;
    ctx.fillRect(cx - 15, cy + 7, 30, 13);
    ctx.fillStyle = woodMid;
    ctx.fillRect(cx - 14, cy + 8, 28, 10);
    // Tábuas horizontais
    ctx.fillStyle = woodDark;
    ctx.fillRect(cx - 14, cy + 13, 28, 1);

    // Tampa do baú (fechada ou entreaberta com brilho dourado se já aberto!)
    if (opened && unlocked) {
      // Interior brilhando ouro
      ctx.fillStyle = '#ffe985';
      ctx.fillRect(cx - 14, cy + 2, 28, 6);
      ctx.fillStyle = '#fff9d6';
      ctx.fillRect(cx - 10, cy + 3, 20, 4);
      // Tampa levantada para trás
      ctx.fillStyle = outline;
      ctx.fillRect(cx - 17, cy - 10, 34, 11);
      ctx.fillStyle = woodMid;
      ctx.fillRect(cx - 15, cy - 8, 30, 7);
      ctx.fillStyle = woodLight;
      ctx.fillRect(cx - 13, cy - 7, 26, 3);
      // Faixas douradas na tampa aberta
      ctx.fillStyle = metalMid;
      ctx.fillRect(cx - 12, cy - 8, 4, 7);
      ctx.fillRect(cx + 8, cy - 8, 4, 7);
      ctx.fillStyle = metalLight;
      ctx.fillRect(cx - 11, cy - 7, 2, 3);
      ctx.fillRect(cx + 9, cy - 7, 2, 3);
    } else {
      // Tampa fechada abaulada
      ctx.fillStyle = woodMid;
      ctx.fillRect(cx - 15, cy - 1, 30, 8);
      ctx.fillStyle = woodLight;
      ctx.fillRect(cx - 13, cy - 3, 26, 5);
      // Linha divisória da tampa
      ctx.fillStyle = outline;
      ctx.fillRect(cx - 15, cy + 6, 30, 2);
      // Faixas verticais de metal/ouro na tampa
      ctx.fillStyle = metalDark;
      ctx.fillRect(cx - 12, cy - 3, 4, 9);
      ctx.fillRect(cx + 8, cy - 3, 4, 9);
      ctx.fillStyle = metalMid;
      ctx.fillRect(cx - 11, cy - 3, 2, 9);
      ctx.fillRect(cx + 9, cy - 3, 2, 9);
      ctx.fillStyle = metalLight;
      ctx.fillRect(cx - 11, cy - 2, 2, 3);
      ctx.fillRect(cx + 9, cy - 2, 2, 3);
    }

    // Faixas verticais de metal/ouro na base
    ctx.fillStyle = metalDark;
    ctx.fillRect(cx - 12, cy + 8, 4, 12);
    ctx.fillRect(cx + 8, cy + 8, 4, 12);
    ctx.fillStyle = metalMid;
    ctx.fillRect(cx - 11, cy + 8, 2, 11);
    ctx.fillRect(cx + 9, cy + 8, 2, 11);

    // Fecho / Cadeado central
    ctx.fillStyle = outline;
    ctx.fillRect(cx - 4, cy + 4, 8, 9);
    ctx.fillStyle = metalMid;
    ctx.fillRect(cx - 3, cy + 5, 6, 7);
    ctx.fillStyle = metalLight;
    ctx.fillRect(cx - 2, cy + 5, 4, 2);
    // Furinho da fechadura
    ctx.fillStyle = outline;
    ctx.fillRect(cx - 1, cy + 8, 2, 3);

    // Brilhinhos mágicos flutuando quando desbloqueado
    if (unlocked) {
      for (let i = 0; i < 3; i++) {
        const ang = this.time * 2.2 + i * 2.1;
        const sx = Math.round(cx + Math.cos(ang) * 20);
        const sy = Math.round(cy + 2 + Math.sin(ang * 1.4) * 11 - 4);
        const pulse = 0.55 + Math.sin(this.time * 6 + i) * 0.45;
        ctx.fillStyle = `rgba(255, 245, 175, ${pulse})`;
        ctx.fillRect(sx - 1, sy - 3, 2, 6);
        ctx.fillRect(sx - 3, sy - 1, 6, 2);
      }
    }

    // Plaquinha acima do baú
    ctx.font = 'bold 9px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    const txt = unlocked ? 'LEMBRANÇA FINAL ✨' : `LEMBRANÇA ${this.visited.size}/${MEMORIAS.length}`;
    const tw = ctx.measureText(txt).width + 14;
    const labelY = opened && unlocked ? cy - 28 : cy - 24;
    ctx.fillStyle = '#4a210b';
    ctx.fillRect(Math.round(cx - tw / 2 - 2), labelY, Math.round(tw + 4), 18);
    ctx.fillStyle = unlocked ? '#c95232' : '#7d441e';
    ctx.fillRect(Math.round(cx - tw / 2), labelY + 2, Math.round(tw), 14);
    ctx.fillStyle = '#fff5d6';
    ctx.fillText(txt, cx, labelY + 13);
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
    } else if (type === 'ferris') {
      // RODA GIGANTE DA ORLA DE MACEIÓ 16-BIT!
      const cx = Math.round(x + w / 2);
      const cy = Math.round(y + h * 0.45);
      const R = Math.round(w * 0.41);
      // Base e pernas em A
      ctx.fillStyle = '#4a210b';
      ctx.fillRect(cx - 56, y + h - 18, 112, 16);
      ctx.fillStyle = '#d9b589';
      ctx.fillRect(cx - 52, y + h - 14, 104, 10);
      ctx.strokeStyle = '#4a210b';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(cx - 42, y + h - 14);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + 42, y + h - 14);
      ctx.stroke();
      ctx.strokeStyle = '#f2e3c6';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 42, y + h - 14);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + 42, y + h - 14);
      ctx.stroke();
      // Aro externo e interno + raios girando suavemente
      const rot = this.time * 0.25;
      ctx.strokeStyle = '#4a210b';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#fff5d6';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.62, 0, Math.PI * 2);
      ctx.stroke();
      const colors = ['#e65c5c', '#4ea8de', '#ffd166', '#5cb85c', '#f28482', '#9b5de5', '#ff9f43', '#48cae4'];
      for (let i = 0; i < 8; i++) {
        const ang = rot + (i * Math.PI) / 4;
        const gx = Math.round(cx + Math.cos(ang) * R);
        const gy = Math.round(cy + Math.sin(ang) * R);
        ctx.strokeStyle = '#d9c3a3';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(gx, gy);
        ctx.stroke();
        // Cabine pendente
        ctx.fillStyle = '#4a210b';
        ctx.fillRect(gx - 9, gy - 4, 18, 16);
        ctx.fillStyle = colors[i % colors.length];
        ctx.fillRect(gx - 7, gy - 2, 14, 12);
        ctx.fillStyle = '#fff5d6';
        ctx.fillRect(gx - 5, gy, 10, 5);
      }
      // Miolo central dourado
      ctx.fillStyle = '#4a210b';
      ctx.fillRect(cx - 10, cy - 10, 20, 20);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(cx - 7, cy - 7, 14, 14);
      // Plaquinha
      ctx.fillStyle = '#4a210b';
      ctx.fillRect(cx - 46, y + h - 22, 92, 14);
      ctx.fillStyle = '#fff5d6';
      ctx.font = 'bold 7px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('RODA GIGANTE', cx, y + h - 12);
    } else if (type === 'university') {
      // CAMPUS UFAL (PRÉDIO CLÁSSICO 16-BIT)
      ctx.fillStyle = '#4a210b';
      ctx.fillRect(x, y + 36, w, h - 38);
      ctx.fillStyle = '#f2e2c4';
      ctx.fillRect(x + 4, y + 40, w - 8, h - 46);
      // Telhado azul-ardósia clássico + frontão triangular
      ctx.fillStyle = '#332620';
      ctx.fillRect(x - 6, y + 10, w + 12, 32);
      ctx.fillStyle = '#3b5e82';
      ctx.fillRect(x - 2, y + 14, w + 4, 24);
      ctx.fillStyle = '#5a84ad';
      ctx.fillRect(x + 6, y + 16, w - 12, 8);
      // Frontão central
      ctx.fillStyle = '#4a210b';
      ctx.beginPath();
      ctx.moveTo(x + w / 2 - 54, y + 42);
      ctx.lineTo(x + w / 2, y + 4);
      ctx.lineTo(x + w / 2 + 54, y + 42);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f7ebd2';
      ctx.beginPath();
      ctx.moveTo(x + w / 2 - 46, y + 40);
      ctx.lineTo(x + w / 2, y + 10);
      ctx.lineTo(x + w / 2 + 46, y + 40);
      ctx.closePath();
      ctx.fill();
      // 4 colunas brancas
      for (const cx of [x + 24, x + 64, x + w - 76, x + w - 36]) {
        ctx.fillStyle = '#4a210b';
        ctx.fillRect(cx, y + 46, 14, h - 54);
        ctx.fillStyle = '#fff9eb';
        ctx.fillRect(cx + 2, y + 48, 10, h - 58);
      }
      // Porta dupla central + janelas
      ctx.fillStyle = '#4a210b';
      ctx.fillRect(x + w / 2 - 20, y + h - 54, 40, 50);
      ctx.fillStyle = '#8c4b22';
      ctx.fillRect(x + w / 2 - 16, y + h - 50, 32, 46);
      ctx.fillStyle = '#ffe599';
      ctx.fillRect(x + w / 2 - 12, y + h - 44, 10, 18);
      ctx.fillRect(x + w / 2 + 2, y + h - 44, 10, 18);
      for (const jx of [x + 42, x + w - 58]) {
        ctx.fillStyle = '#4a210b';
        ctx.fillRect(jx, y + 58, 18, 26);
        ctx.fillStyle = '#9ad1f5';
        ctx.fillRect(jx + 2, y + 60, 14, 22);
      }
      // Placa UFAL
      ctx.fillStyle = '#24476e';
      ctx.fillRect(x + w / 2 - 34, y + 26, 68, 16);
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 9px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('UFAL', x + w / 2, y + 38);
    } else if (type === 'busstation') {
      // RODOVIÁRIA + ÔNIBUS PIXEL ART
      ctx.fillStyle = '#4a210b';
      ctx.fillRect(x, y + 20, w, 24);
      ctx.fillStyle = '#c45b2c';
      ctx.fillRect(x + 4, y + 24, w - 8, 16);
      // Pilares da cobertura
      ctx.fillStyle = '#4a210b';
      ctx.fillRect(x + 10, y + 44, 10, h - 48);
      ctx.fillRect(x + w - 20, y + 44, 10, h - 48);
      ctx.fillStyle = '#d9b589';
      ctx.fillRect(x + 12, y + 44, 6, h - 50);
      ctx.fillRect(x + w - 18, y + 44, 6, h - 50);
      // Plataforma de concreto
      ctx.fillStyle = '#b8a894';
      ctx.fillRect(x + 6, y + h - 22, w - 12, 18);
      // Ônibus estacionado
      const bx = x + 30;
      const by = y + h - 68;
      ctx.fillStyle = '#4a210b';
      ctx.fillRect(bx, by, w - 60, 46);
      ctx.fillStyle = '#f2b749';
      ctx.fillRect(bx + 3, by + 3, w - 66, 38);
      ctx.fillStyle = '#fff8e8';
      ctx.fillRect(bx + 3, by + 3, w - 66, 12);
      // Janelas do ônibus
      for (let j = 0; j < 4; j++) {
        ctx.fillStyle = '#5c94bd';
        ctx.fillRect(bx + 10 + j * 30, by + 16, 22, 14);
      }
      // Rodas
      ctx.fillStyle = '#241c1a';
      ctx.fillRect(bx + 18, by + 38, 18, 12);
      ctx.fillRect(bx + w - 96, by + 38, 18, 12);
      // Placa RODOVIÁRIA
      ctx.fillStyle = '#4a210b';
      ctx.fillRect(x + w / 2 - 54, y + 10, 108, 16);
      ctx.fillStyle = '#fff5d6';
      ctx.font = 'bold 8px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('RODOVIÁRIA', x + w / 2, y + 21);
    } else if (type === 'restaurant') {
      // RESTAURANTE VERO & MEDITERRÂNEO
      ctx.fillStyle = '#4a210b';
      ctx.fillRect(x, y + 36, w, h - 38);
      ctx.fillStyle = '#f5e1be';
      ctx.fillRect(x + 4, y + 40, w - 8, h - 46);
      // Telhado terracota mediterrâneo
      ctx.fillStyle = '#4a210b';
      ctx.fillRect(x - 6, y + 6, w + 12, 34);
      ctx.fillStyle = '#a8442a';
      ctx.fillRect(x - 2, y + 10, w + 4, 26);
      ctx.fillStyle = '#cf603c';
      for (let rx = x; rx < x + w - 6; rx += 16) {
        ctx.fillRect(rx, y + 14, 10, 18);
      }
      // Toldo listrado verde-oliva e creme
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#3f6e43' : '#fff6e0';
        ctx.fillRect(x + 6 + i * ((w - 12) / 8), y + 40, (w - 12) / 8, 16);
      }
      // Porta + janelas quentes à luz de velas
      ctx.fillStyle = '#4a210b';
      ctx.fillRect(x + 18, y + h - 56, 30, 52);
      ctx.fillStyle = '#733b1d';
      ctx.fillRect(x + 22, y + h - 52, 22, 48);
      ctx.fillStyle = '#4a210b';
      ctx.fillRect(x + 64, y + 64, w - 84, 38);
      ctx.fillStyle = '#ffd98a';
      ctx.fillRect(x + 68, y + 68, w - 92, 30);
      // Placa VERO
      ctx.fillStyle = '#2d4f30';
      ctx.fillRect(x + w / 2 - 44, y + 14, 88, 16);
      ctx.fillStyle = '#ffe599';
      ctx.font = 'bold 8px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('VERO', x + w / 2, y + 25);
    } else if (type === 'stage') {
      // PALCO DE SHOWS & CALOURADA
      ctx.fillStyle = '#4a210b';
      ctx.fillRect(x, y + h - 42, w, 38);
      ctx.fillStyle = '#9c5b2b';
      ctx.fillRect(x + 4, y + h - 38, w - 8, 30);
      ctx.fillStyle = '#c47c41';
      ctx.fillRect(x + 4, y + h - 38, w - 8, 8);
      // Fundo do palco + arco de luzes
      ctx.fillStyle = '#2b1c36';
      ctx.fillRect(x + 10, y + 18, w - 20, h - 56);
      ctx.fillStyle = '#4a210b';
      ctx.fillRect(x + 6, y + 12, w - 12, 14);
      // Holofotes coloridos
      const bulbs = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#ff70a6', '#ffca3a'];
      for (let i = 0; i < bulbs.length; i++) {
        ctx.fillStyle = bulbs[i];
        ctx.fillRect(x + 18 + i * 28, y + 22, 10, 8);
      }
      // Caixas de som nas laterais
      ctx.fillStyle = '#1f1b24';
      ctx.fillRect(x + 14, y + h - 72, 22, 34);
      ctx.fillRect(x + w - 36, y + h - 72, 22, 34);
      ctx.fillStyle = '#554d61';
      ctx.fillRect(x + 18, y + h - 66, 14, 10);
      ctx.fillRect(x + w - 32, y + h - 66, 14, 10);
      // Placa PALCO
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 8px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('PALCO & FESTA', x + w / 2, y + 22);
    } else if (type === 'familyhouse') {
      // CASINHA ACOLHEDORA DA FAMÍLIA / BEIRA DO LAGO
      ctx.fillStyle = '#4a210b';
      ctx.fillRect(x + 4, y + 40, w - 8, h - 44);
      ctx.fillStyle = '#fae6c3';
      ctx.fillRect(x + 8, y + 44, w - 16, h - 52);
      // Telhado azul/petróleo ou telha aconchegante
      ctx.fillStyle = '#4a210b';
      ctx.fillRect(x - 4, y + 10, w + 8, 36);
      ctx.fillStyle = '#b85035';
      ctx.fillRect(x, y + 14, w, 28);
      ctx.fillStyle = '#d96e4c';
      ctx.fillRect(x + 6, y + 18, w - 12, 10);
      // Chaminé
      ctx.fillStyle = '#4a210b';
      ctx.fillRect(x + w - 32, y, 18, 22);
      ctx.fillStyle = '#9e5440';
      ctx.fillRect(x + w - 30, y + 2, 14, 18);
      // Porta e janelinhas com floreira
      ctx.fillStyle = '#4a210b';
      ctx.fillRect(x + w / 2 - 14, y + h - 52, 28, 46);
      ctx.fillStyle = '#995226';
      ctx.fillRect(x + w / 2 - 10, y + h - 48, 20, 42);
      for (const jx of [x + 20, x + w - 44]) {
        ctx.fillStyle = '#4a210b';
        ctx.fillRect(jx, y + 58, 24, 24);
        ctx.fillStyle = '#ffe599';
        ctx.fillRect(jx + 2, y + 60, 20, 20);
        // Floreira
        ctx.fillStyle = '#3d7d2c';
        ctx.fillRect(jx, y + 82, 24, 6);
        ctx.fillStyle = '#ff70a6';
        ctx.fillRect(jx + 4, y + 80, 4, 4);
        ctx.fillRect(jx + 14, y + 80, 4, 4);
      }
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
    } else if (type === 'xmastree') {
      // ÁRVORE DE NATAL 16-BIT ILUMINADA!
      ctx.fillStyle = 'rgba(38, 22, 12, 0.28)';
      ctx.beginPath();
      ctx.ellipse(x, y + 4, 24, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      // Tronco
      ctx.fillStyle = '#4a210b';
      ctx.fillRect(x - 7, y - 10, 14, 14);
      ctx.fillStyle = '#8c4b22';
      ctx.fillRect(x - 5, y - 8, 10, 10);
      // 3 camadas de pinheiro
      const layers = [
        { y: y - 28, w: 46, h: 22 },
        { y: y - 48, w: 36, h: 22 },
        { y: y - 66, w: 24, h: 20 },
      ];
      for (const L of layers) {
        ctx.fillStyle = '#12331c';
        ctx.fillRect(x - L.w / 2 - 2, L.y - 2, L.w + 4, L.h + 4);
        ctx.fillStyle = '#1e5c2c';
        ctx.fillRect(x - L.w / 2, L.y, L.w, L.h);
        ctx.fillStyle = '#2e823a';
        ctx.fillRect(x - L.w / 2 + 4, L.y + 2, L.w - 8, L.h - 8);
      }
      // Bolinhas coloridas & pisca-pisca animado!
      const orn = [
        [-12, -16, '#e63946'], [10, -18, '#ffd166'], [0, -24, '#4ea8de'],
        [-8, -36, '#ffd166'], [9, -38, '#ff70a6'], [-2, -46, '#e63946'],
        [4, -56, '#ffd166'], [-5, -58, '#4ea8de'],
      ];
      const blinkGroup = Math.floor(this.time * 2.4) % 2;
      orn.forEach(([ox, oy, col], idx) => {
        const lit = idx % 2 === blinkGroup;
        ctx.fillStyle = col;
        ctx.fillRect(x + ox, y + oy, 5, 5);
        if (lit) {
          ctx.fillStyle = '#fff9d6';
          ctx.fillRect(x + ox + 1, y + oy + 1, 2, 2);
        }
      });
      // Estrela dourada no topo pulsando
      ctx.fillStyle = '#4a210b';
      ctx.fillRect(x - 6, y - 78, 12, 12);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(x - 4, y - 76, 8, 8);
      ctx.fillStyle = Math.sin(this.time * 5) > 0 ? '#ffffff' : '#fff8cc';
      ctx.fillRect(x - 2, y - 74, 4, 4);
    }
  }

  updateLivingWorld(dt) {
    // 1. Gaivotas cruzando a Orla de Maceió
    if (this.seagulls) {
      for (const g of this.seagulls) {
        g.x += g.vx * dt;
        g.phase += dt * 6;
        if (g.x > (MAP_W + 4) * TILE) {
          g.x = -3 * TILE;
        }
      }
    }

    // 2. Fumacinha subindo das chaminés (Cabana, Casa da Família, Casinha da Beira do Lago)
    this.smokeTimer += dt;
    if (this.smokeTimer >= 0.45) {
      this.smokeTimer = 0;
      const chimneys = [
        { x: 9.0 * TILE, y: 28.0 * TILE },
        { x: 22.3 * TILE, y: 28.3 * TILE },
        { x: 71.8 * TILE, y: 24.9 * TILE },
      ];
      for (const ch of chimneys) {
        this.smokePuffs.push({
          x: ch.x + (Math.random() - 0.5) * 4,
          y: ch.y,
          vx: 5 + Math.random() * 4,
          vy: -14 - Math.random() * 6,
          size: 5 + Math.random() * 3,
          life: 1.8,
          maxLife: 1.8,
        });
      }
    }
    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const s = this.smokePuffs[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.size += dt * 3.5;
      s.life -= dt;
      if (s.life <= 0) this.smokePuffs.splice(i, 1);
    }

    // 3. Celebração no Mirante: fogos de artifício pixel-art + pulinhos da Clapivara e Brisinha!
    if (this.celebrationTimer > 0) {
      this.celebrationTimer = Math.max(0, this.celebrationTimer - dt);
      this.fireworkTimer -= dt;
      if (this.fireworkTimer <= 0) {
        this.fireworkTimer = 0.65 + Math.random() * 0.55;
        const fx = this.viewW * (0.14 + Math.random() * 0.72);
        const fy = this.viewH * (0.12 + Math.random() * 0.36);
        this.spawnFireworkBurst(fx, fy);
      }
      // Pulinhos festivos dos pets mesmo durante a comemoração
      for (const petKey of ['capivara', 'macaquinho']) {
        const pet = this.entities[petKey];
        if (pet.hopOffset > 0) {
          pet.hopOffset = Math.max(0, pet.hopOffset - dt * 2.4);
        } else {
          pet.hopOffset = 1;
        }
      }
    }

    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const fw = this.fireworks[i];
      fw.x += fw.vx * dt;
      fw.y += fw.vy * dt;
      fw.vy += 95 * dt;
      fw.life -= dt;
      if (fw.life <= 0) this.fireworks.splice(i, 1);
    }
  }

  spawnFireworkBurst(sx, sy) {
    const palettes = [
      ['#ffd166', '#fff5cc', '#ff9f43'],
      ['#ff70a6', '#ffd6e7', '#ff4d6d'],
      ['#4ea8de', '#90e0ef', '#ffffff'],
      ['#8ac926', '#d8f3dc', '#ffd166'],
    ];
    const pal = palettes[Math.floor(Math.random() * palettes.length)];
    const count = 24;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
      const spd = 55 + Math.random() * 95;
      this.fireworks.push({
        x: sx,
        y: sy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        color: pal[i % pal.length],
        size: i % 3 === 0 ? 5 : 4,
        life: 0.95 + Math.random() * 0.45,
        maxLife: 1.4,
      });
    }
  }

  drawLivingWorld(ctx) {
    // Fumacinha das chaminés
    for (const s of this.smokePuffs) {
      const a = Math.max(0, (s.life / s.maxLife) * 0.42);
      ctx.fillStyle = `rgba(255, 250, 240, ${a.toFixed(3)})`;
      const sz = Math.round(s.size);
      ctx.fillRect(Math.round(s.x - sz / 2), Math.round(s.y - sz / 2), sz, sz);
    }

    // Gaivotas pixel-art na Orla de Maceió
    if (this.seagulls) {
      for (const g of this.seagulls) {
        const wingUp = Math.sin(g.phase) > 0;
        const gx = Math.round(g.x);
        const gy = Math.round(g.y + Math.sin(g.phase * 0.5) * 3);
        ctx.fillStyle = 'rgba(40, 25, 15, 0.22)';
        ctx.fillRect(gx - 4, gy + 24, 10, 3); // sombrinha na areia/mar
        ctx.fillStyle = '#fffdf7';
        if (wingUp) {
          ctx.fillRect(gx - 6, gy - 3, 4, 2);
          ctx.fillRect(gx - 2, gy - 1, 5, 2);
          ctx.fillRect(gx + 3, gy - 3, 4, 2);
        } else {
          ctx.fillRect(gx - 6, gy + 1, 4, 2);
          ctx.fillRect(gx - 2, gy - 1, 5, 2);
          ctx.fillRect(gx + 3, gy + 1, 4, 2);
        }
        ctx.fillStyle = '#4a210b';
        ctx.fillRect(gx, gy, 2, 1);
      }
    }
  }

  drawFireworks(ctx) {
    if (!this.fireworks || this.fireworks.length === 0) return;
    ctx.save();
    for (const fw of this.fireworks) {
      const a = Math.max(0, Math.min(1, fw.life / fw.maxLife));
      ctx.globalAlpha = a;
      ctx.fillStyle = fw.color;
      ctx.fillRect(Math.round(fw.x), Math.round(fw.y), fw.size, fw.size);
    }
    ctx.restore();
  }

  drawWarmLights(ctx) {
    const p = this.lightingProgress || 0;
    // Intensidade das lanternas cresce conforme o dia vira pôr do sol e noite estrelada
    const lampBoost = 0.45 + p * 1.05;
    const lampRadius = 48 + p * 26;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const l of this.lamps) {
      const g = ctx.createRadialGradient(l.x, l.y - 34, 4, l.x, l.y - 34, lampRadius);
      g.addColorStop(0, `rgba(255, 222, 130, ${Math.min(0.62, 0.24 * lampBoost)})`);
      g.addColorStop(1, 'rgba(255, 222, 130, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(l.x - lampRadius, l.y - 34 - lampRadius, lampRadius * 2, lampRadius * 2);
    }

    // Fogueira da Cabana (posição atualizada no mapa 76x58)
    const fx = 14.5 * TILE;
    const fy = 31.2 * TILE - 8;
    const r = 74 + p * 24 + Math.sin(this.time * 10) * 6;
    const fg = ctx.createRadialGradient(fx, fy, 6, fx, fy, r);
    fg.addColorStop(0, `rgba(255, 175, 82, ${Math.min(0.65, 0.32 + p * 0.25)})`);
    fg.addColorStop(1, 'rgba(255, 120, 40, 0)');
    ctx.fillStyle = fg;
    ctx.fillRect(fx - r, fy - r, r * 2, r * 2);

    // Brilho quentinho da Árvore de Natal iluminada
    const xmx = 55.2 * TILE;
    const xmy = 12.6 * TILE - 34;
    const xr = 64 + p * 34 + Math.sin(this.time * 4) * 5;
    const xg = ctx.createRadialGradient(xmx, xmy, 6, xmx, xmy, xr);
    xg.addColorStop(0, `rgba(255, 228, 138, ${Math.min(0.62, 0.22 + p * 0.34)})`);
    xg.addColorStop(0.55, `rgba(255, 150, 120, ${Math.min(0.28, 0.08 + p * 0.16)})`);
    xg.addColorStop(1, 'rgba(255, 200, 110, 0)');
    ctx.fillStyle = xg;
    ctx.fillRect(xmx - xr, xmy - xr, xr * 2, xr * 2);
    ctx.restore();
  }

  drawAtmosphereOverlay(ctx) {
    const p = this.lightingProgress || 0;
    const lerp = (a, b, t) => a + (b - a) * t;

    let topColor;
    let midColor;
    let botColor;
    if (p <= 0.35) {
      // Amanhecer / Manhã ensolarada (#01 -> #12)
      const t = p / 0.35;
      topColor = `rgba(${Math.round(lerp(255, 255, t))}, ${Math.round(lerp(232, 198, t))}, ${Math.round(lerp(185, 115, t))}, ${lerp(0.09, 0.10, t).toFixed(3)})`;
      midColor = `rgba(255, 220, 150, ${lerp(0.03, 0.04, t).toFixed(3)})`;
      botColor = `rgba(${Math.round(lerp(255, 120, t))}, ${Math.round(lerp(185, 62, t))}, ${Math.round(lerp(130, 38, t))}, ${lerp(0.06, 0.10, t).toFixed(3)})`;
    } else if (p <= 0.7) {
      // Tarde dourada / Pôr do sol Stardew (#12 -> #24)
      const t = (p - 0.35) / 0.35;
      topColor = `rgba(${Math.round(lerp(255, 110, t))}, ${Math.round(lerp(190, 74, t))}, ${Math.round(lerp(110, 132, t))}, ${lerp(0.11, 0.19, t).toFixed(3)})`;
      midColor = `rgba(${Math.round(lerp(255, 180, t))}, ${Math.round(lerp(156, 102, t))}, ${Math.round(lerp(88, 125, t))}, ${lerp(0.05, 0.10, t).toFixed(3)})`;
      botColor = `rgba(${Math.round(lerp(120, 48, t))}, ${Math.round(lerp(52, 34, t))}, ${Math.round(lerp(34, 78, t))}, ${lerp(0.11, 0.17, t).toFixed(3)})`;
    } else {
      // Entardecer mágico -> Noite estrelada aconchegante (#24 -> #34 e Mirante)
      const t = Math.min(1, (p - 0.7) / 0.3);
      topColor = `rgba(${Math.round(lerp(110, 26, t))}, ${Math.round(lerp(74, 34, t))}, ${Math.round(lerp(132, 82, t))}, ${lerp(0.19, 0.31, t).toFixed(3)})`;
      midColor = `rgba(${Math.round(lerp(180, 44, t))}, ${Math.round(lerp(102, 52, t))}, ${Math.round(lerp(125, 104, t))}, ${lerp(0.10, 0.19, t).toFixed(3)})`;
      botColor = `rgba(${Math.round(lerp(48, 22, t))}, ${Math.round(lerp(34, 24, t))}, ${Math.round(lerp(78, 62, t))}, ${lerp(0.17, 0.25, t).toFixed(3)})`;
    }

    const grad = ctx.createLinearGradient(0, 0, 0, this.viewH);
    grad.addColorStop(0, topColor);
    grad.addColorStop(0.6, midColor);
    grad.addColorStop(1, botColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    // Estrelinhas cintilantes quando chega no entardecer/noite estrelada
    if (p > 0.62 && this.skyStars) {
      const starStrength = Math.min(1, (p - 0.62) / 0.32);
      for (const s of this.skyStars) {
        const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(this.time * 2.6 + s.phase));
        const alpha = starStrength * tw * 0.78;
        if (alpha < 0.05) continue;
        const sx = Math.round(s.rx * this.viewW);
        const sy = Math.round(s.ry * this.viewH);
        ctx.fillStyle = `rgba(255, 248, 214, ${alpha.toFixed(3)})`;
        ctx.fillRect(sx, sy, s.size, s.size);
        if (s.size >= 3 && tw > 0.75) {
          ctx.fillStyle = `rgba(255, 236, 170, ${(alpha * 0.5).toFixed(3)})`;
          ctx.fillRect(sx - 2, sy + 1, 7, 1);
          ctx.fillRect(sx + 1, sy - 2, 1, 7);
        }
      }
    }
  }

  // ==========================================================================
  // TRILHA ILUMINADA ATÉ O PRÓXIMO OBJETIVO
  // ==========================================================================

  computeGuideTrail() {
    const nextIdx = this.getNextRequiredIndex();
    let startTx;
    let startTy;
    let goalTx;
    let goalTy;

    if (nextIdx >= MEMORIAS.length) {
      const last = MEMORIAS[MEMORIAS.length - 1];
      startTx = last.tileX;
      startTy = last.tileY;
      goalTx = Math.round(SHRINE_TX);
      goalTy = Math.round(SHRINE_TY);
    } else if (nextIdx === 0) {
      startTx = 19;
      startTy = 50;
      goalTx = MEMORIAS[0].tileX;
      goalTy = MEMORIAS[0].tileY;
    } else {
      startTx = MEMORIAS[nextIdx - 1].tileX;
      startTy = MEMORIAS[nextIdx - 1].tileY;
      goalTx = MEMORIAS[nextIdx].tileX;
      goalTy = MEMORIAS[nextIdx].tileY;
    }

    // Busca ponderada (Dijkstra leve) preferindo a estradinha (T_PATH, T_WOOD, T_STONE)
    const size = MAP_W * MAP_H;
    const dist = new Float32Array(size).fill(Infinity);
    const prev = new Int32Array(size).fill(-1);
    const startId = startTy * MAP_W + startTx;
    const goalId = goalTy * MAP_W + goalTx;
    dist[startId] = 0;

    const queue = [{ id: startId, d: 0 }];
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];

    while (queue.length > 0) {
      let bestPos = 0;
      for (let i = 1; i < queue.length; i++) {
        if (queue[i].d < queue[bestPos].d) bestPos = i;
      }
      const cur = queue.splice(bestPos, 1)[0];
      if (cur.id === goalId) break;
      if (cur.d > dist[cur.id]) continue;

      const cx = cur.id % MAP_W;
      const cy = Math.floor(cur.id / MAP_W);
      for (const [dx, dy] of dirs) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 1 || ny < 1 || nx >= MAP_W - 1 || ny >= MAP_H - 1) continue;
        const code = this.map[ny][nx];
        if (code === T_WATER) continue;
        const nid = ny * MAP_W + nx;
        const isRoad = code === T_PATH || code === T_WOOD || code === T_STONE || code === T_SAND;
        const stepCost = isRoad ? 1 : 6;
        const nd = cur.d + stepCost;
        if (nd < dist[nid]) {
          dist[nid] = nd;
          prev[nid] = cur.id;
          queue.push({ id: nid, d: nd });
        }
      }
    }

    if (prev[goalId] === -1) return [];
    const tiles = [];
    let cur = goalId;
    while (cur !== -1) {
      tiles.push({
        x: (cur % MAP_W + 0.5) * TILE,
        y: (Math.floor(cur / MAP_W) + 0.5) * TILE,
      });
      if (cur === startId) break;
      cur = prev[cur];
    }
    tiles.reverse();
    return tiles;
  }

  drawGuideTrail(ctx) {
    if (!this.guideTrail || this.guideTrail.length < 2) return;
    const boost = 0.72 + (this.lightingProgress || 0) * 0.45;
    for (let i = 1; i < this.guideTrail.length - 1; i++) {
      const pt = this.guideTrail[i];
      const wave = 0.5 + 0.5 * Math.sin(this.time * 4.2 - i * 0.65);
      const alpha = Math.min(0.95, (0.24 + wave * 0.48) * boost);
      const radius = 5 + wave * 4;

      // Pedrinha / halo dourado suave na estradinha
      const g = ctx.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, radius * 2.1);
      g.addColorStop(0, `rgba(255, 240, 165, ${alpha.toFixed(3)})`);
      g.addColorStop(1, 'rgba(255, 210, 90, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(pt.x - radius * 2.1, pt.y - radius * 2.1, radius * 4.2, radius * 4.2);

      // Núcleo pixelado brilhante
      ctx.fillStyle = `rgba(255, 248, 200, ${Math.min(1, alpha + 0.2).toFixed(3)})`;
      ctx.fillRect(Math.round(pt.x - 2), Math.round(pt.y - 2), 4, 4);

      // Vagalume flutuando de vez em quando ao longo do caminho
      if (i % 2 === 0) {
        const fx = Math.round(pt.x + Math.sin(this.time * 2.1 + i * 1.7) * 8);
        const fy = Math.round(pt.y - 8 - Math.abs(Math.cos(this.time * 2.6 + i)) * 8);
        ctx.fillStyle = `rgba(255, 246, 170, ${(alpha * 0.85).toFixed(3)})`;
        ctx.fillRect(fx, fy, 3, 3);
      }
    }
  }

  // ==========================================================================
  // MINIMAPA CLICÁVEL
  // ==========================================================================

  buildMinimapBase() {
    const scale = 2;
    const c = document.createElement('canvas');
    c.width = MAP_W * scale;
    c.height = MAP_H * scale;
    const ctx = c.getContext('2d');
    const palette = {
      [T_SUMMER]: '#6ec035',
      [T_AUTUMN]: '#d98f2b',
      [T_WINTER]: '#3e7455',
      [T_SPRING]: '#78c942',
      [T_SAND]: '#f0cf8c',
      [T_WATER]: '#3c85b8',
      [T_PATH]: '#d4a359',
      [T_WOOD]: '#9c5a2b',
      [T_STONE]: '#c9beae',
    };
    for (let ty = 0; ty < MAP_H; ty++) {
      for (let tx = 0; tx < MAP_W; tx++) {
        ctx.fillStyle = palette[this.map[ty][tx]] || '#6ec035';
        ctx.fillRect(tx * scale, ty * scale, scale, scale);
      }
    }
    // Prédios no minimapa
    for (const b of this.buildings) {
      ctx.fillStyle = b.type === 'gazebo' ? '#ffd166' : '#733819';
      ctx.fillRect(
        Math.round((b.x / TILE) * scale),
        Math.round((b.y / TILE) * scale),
        Math.max(4, Math.round((b.w / TILE) * scale)),
        Math.max(4, Math.round((b.h / TILE) * scale))
      );
    }
    return c;
  }

  attachMinimap(canvasEl) {
    this.minimapCanvas = canvasEl;
    if (canvasEl && this.minimapBase) {
      canvasEl.width = this.minimapBase.width;
      canvasEl.height = this.minimapBase.height;
    }
  }

  renderMinimap(camLeft, camTop) {
    if (!this.minimapCanvas || !this.minimapBase) return;
    const ctx = this.minimapCanvas.getContext('2d');
    const scale = this.minimapBase.width / MAP_W;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.minimapBase, 0, 0);

    // Retângulo suave da área visível da câmera
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1;
    ctx.strokeRect(
      (camLeft / TILE) * scale,
      (camTop / TILE) * scale,
      (this.viewW / TILE) * scale,
      (this.viewH / TILE) * scale
    );

    const nextIdx = this.getNextRequiredIndex();

    // Marcadores das 34 memórias
    MEMORIAS.forEach((mem, idx) => {
      const mx = (mem.tileX + 0.5) * scale;
      const my = (mem.tileY + 0.5) * scale;
      if (this.visited.has(mem.id)) {
        ctx.fillStyle = '#4ad63c';
        ctx.fillRect(Math.round(mx - 1.5), Math.round(my - 1.5), 3, 3);
      } else if (idx === nextIdx) {
        const pulse = 2.6 + Math.sin(this.time * 6) * 1.1;
        ctx.fillStyle = 'rgba(255, 209, 102, 0.45)';
        ctx.beginPath();
        ctx.arc(mx, my, pulse + 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(mx, my, pulse, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(74, 33, 11, 0.55)';
        ctx.fillRect(Math.round(mx - 1), Math.round(my - 1), 2, 2);
      }
    });

    // Mirante de 2026
    const sx = SHRINE_TX * scale;
    const sy = SHRINE_TY * scale;
    if (this.finalUnlocked && !this.finalOpened) {
      const sp = 3 + Math.sin(this.time * 6) * 1.2;
      ctx.fillStyle = '#ff6b6b';
      ctx.beginPath();
      ctx.arc(sx, sy, sp, 0, Math.PI * 2);
      ctx.fill();
    }

    // Posição atual do casal (líder)
    const lead = this.getLeader();
    const lx = (lead.x / TILE) * scale;
    const ly = (lead.y / TILE) * scale;
    ctx.fillStyle = '#4a210b';
    ctx.beginPath();
    ctx.arc(lx, ly, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(lx, ly, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  navigateFromMinimap(normX, normY) {
    if (!this.started || this.paused) return;
    const wx = Math.max(TILE, Math.min((MAP_W - 1) * TILE, normX * MAP_W * TILE));
    const wy = Math.max(TILE, Math.min((MAP_H - 1) * TILE, normY * MAP_H * TILE));
    this.clickTarget = { x: wx, y: wy, autoInteract: null };
    this.spawnClickRipple(wx, wy);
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
      tx = SHRINE_TX * TILE;
      ty = SHRINE_TY * TILE;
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

  renderFullMapToCanvas(outCanvas, { showGrid = true, margin = 40 } = {}) {
    const mapPxW = MAP_W * TILE;
    const mapPxH = MAP_H * TILE;
    outCanvas.width = mapPxW + margin * 2;
    outCanvas.height = mapPxH + margin * 2;
    const ctx = outCanvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    // Moldura externa madeira/pergaminho Stardew
    ctx.fillStyle = '#4a210b';
    ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);
    ctx.fillStyle = '#fce4b0';
    ctx.fillRect(4, 4, outCanvas.width - 8, outCanvas.height - 8);
    ctx.fillStyle = '#4a210b';
    ctx.fillRect(margin - 3, margin - 3, mapPxW + 6, mapPxH + 6);

    ctx.save();
    ctx.translate(margin, margin);
    ctx.beginPath();
    ctx.rect(0, 0, mapPxW, mapPxH);
    ctx.clip();

    // 1. Terreno completo
    for (let ty = 0; ty < MAP_H; ty++) {
      for (let tx = 0; tx < MAP_W; tx++) {
        const code = this.map[ty][tx];
        const variant = (tx * 7 + ty * 13) % 3;
        let img;
        switch (code) {
          case T_SUMMER: img = this.sprites.tiles.grassSummer[variant]; break;
          case T_AUTUMN: img = this.sprites.tiles.grassAutumn[variant]; break;
          case T_WINTER: img = this.sprites.tiles.grassWinter[variant]; break;
          case T_SPRING: img = this.sprites.tiles.grassSpring[variant]; break;
          case T_SAND: img = this.sprites.tiles.sand[variant % 2]; break;
          case T_WATER: img = this.sprites.tiles.water[0]; break;
          case T_PATH: img = this.sprites.tiles.path[variant]; break;
          case T_WOOD: img = this.sprites.tiles.wood; break;
          case T_STONE: img = this.sprites.tiles.stone; break;
          default: img = this.sprites.tiles.grassSummer[0];
        }
        ctx.drawImage(img, tx * TILE, ty * TILE);
        if (code === T_PATH || code === T_SAND) {
          this.drawStardewGrassEdges(ctx, tx, ty);
        }
        if (code === T_WATER && ty > 0 && this.map[ty - 1][tx] !== T_WATER && this.map[ty - 1][tx] !== T_WOOD) {
          ctx.fillStyle = '#8c5a2b';
          ctx.fillRect(tx * TILE, ty * TILE, TILE, 3);
          ctx.fillStyle = 'rgba(255, 249, 232, 0.72)';
          ctx.fillRect(tx * TILE, ty * TILE + 3, TILE, 3);
        }
      }
    }

    // 2. Decorações planas
    for (const d of this.decorations) {
      if (d.type === 'picnic') this.drawPicnic(ctx, d.x, d.y);
      else if (d.type === 'crops') this.drawCrops(ctx, d.x, d.y);
    }

    // 3. Objetos ordenados por Y (SEM marcadores de memória!)
    const drawList = [];
    for (const b of this.buildings) {
      drawList.push({ y: b.y + b.h - 4, draw: () => this.drawBuilding(ctx, b) });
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
      drawList.push({ y: d.y, draw: () => this.drawDecoration(ctx, d) });
    }
    drawList.push({
      y: SHRINE_TY * TILE,
      draw: () => this.drawFinalShrine(ctx, SHRINE_TX * TILE, SHRINE_TY * TILE),
    });

    drawList.sort((a, b) => a.y - b.y);
    for (const item of drawList) item.draw();

    // Grade sutil 5x5 tiles para facilitar marcar os objetivos
    if (showGrid) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 1;
      for (let tx = 5; tx < MAP_W; tx += 5) {
        ctx.beginPath();
        ctx.moveTo(tx * TILE + 0.5, 0);
        ctx.lineTo(tx * TILE + 0.5, mapPxH);
        ctx.stroke();
      }
      for (let ty = 5; ty < MAP_H; ty += 5) {
        ctx.beginPath();
        ctx.moveTo(0, ty * TILE + 0.5);
        ctx.lineTo(mapPxW, ty * TILE + 0.5);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Régua de coordenadas nas margens (X: 0..75, Y: 0..55)
    ctx.fillStyle = '#4a210b';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let tx = 0; tx <= MAP_W; tx += 5) {
      const px = margin + tx * TILE;
      ctx.fillText(String(tx), px, margin / 2);
      ctx.fillText(String(tx), px, outCanvas.height - margin / 2);
    }
    for (let ty = 0; ty <= MAP_H; ty += 5) {
      const py = margin + ty * TILE;
      ctx.fillText(String(ty), margin / 2, py);
      ctx.fillText(String(ty), outCanvas.width - margin / 2, py);
    }
  }

  loop(ts) {
    requestAnimationFrame(this.loop);
    const dt = Math.max(0, Math.min(0.05, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    this.update(dt);
    this.render();
  }
}
