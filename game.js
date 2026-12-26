/**
 * game.js — Motor 2D pixel art explorável para "Nosso 2026"
 * Inclui: mapa interconectado em 4 estações, Brilhinho + Mini Capivara,
 * Ventinho + Macaquinho, iluminação pôr do sol, partículas, minimapa e controles desktop/mobile.
 */

import { CONFIG, MEMORIAS } from './dados.js';
import { createSpriteBank } from './sprites.js';
import { sound } from './audio.js';

const TILE = 32;
const MAP_W = 52;
const MAP_H = 44;

// Códigos de terreno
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

export class Nosso2026Game {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.callbacks = callbacks;

    this.sprites = createSpriteBank();
    this.map = this.buildMap();
    this.colliders = [];
    this.trees = [];
    this.lamps = [];
    this.buildings = [];
    this.decorations = [];

    this.populateWorld();

    // Estado do jogo
    this.started = false;
    this.paused = false;
    this.time = 0;
    this.stepSoundTimer = 0;

    // Progresso salvo
    this.visited = new Set(this.loadVisited());
    this.finalUnlocked = this.visited.size >= MEMORIAS.length;
    this.finalOpened = false;

    // Personagens
    this.leadKey = 'brilhinho'; // 'brilhinho' ou 'ventinho'
    const startX = 6.5 * TILE;
    const startY = 36.2 * TILE;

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
        x: startX - 38,
        y: startY + 8,
        dir: 'right',
        moving: false,
        animTime: 0,
        trail: [],
      },
      capivara: {
        key: 'capivara',
        name: CONFIG.casal.ela.pet,
        owner: 'brilhinho',
        x: startX - 24,
        y: startY - 18,
        dir: 'right',
        moving: false,
        animTime: 0,
        hopOffset: 0,
      },
      macaquinho: {
        key: 'macaquinho',
        name: CONFIG.casal.ele.pet,
        owner: 'ventinho',
        x: startX - 66,
        y: startY + 14,
        dir: 'right',
        moving: false,
        animTime: 0,
        hopOffset: 0,
      },
    };

    // Controles
    this.keys = new Set();
    this.joyVec = { x: 0, y: 0 };
    this.clickTarget = null;

    // Câmera suave
    this.cam = { x: startX, y: startY };

    // Partículas (vagalumes, pétalas, corações, confete)
    this.ambientParticles = this.createAmbientParticles();
    this.fxParticles = [];
    this.bubbles = [];

    // Interação próxima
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
      // ignora se storage bloqueado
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
  // CONSTRUÇÃO DO MAPA (52x44 tiles)
  // ==========================================================================

  buildMap() {
    const grid = Array.from({ length: MAP_H }, () => Array(MAP_W).fill(T_SUMMER));

    for (let y = 0; y < MAP_H; y++) {
      for (let x = 0; x < MAP_W; x++) {
        // 4 regiões de estações com bordas orgânicas suaves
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

    // Borda suave natural da praia (ondinha)
    for (let x = 0; x < MAP_W; x++) {
      const wave = Math.round(Math.sin(x * 0.35) * 0.8);
      if (wave > 0) grid[35][x] = T_SAND;
      if (wave < 0) grid[39][x] = T_WATER;
    }

    // Rio atravessando o Bosque de Inverno (y = 15..17, x = 0..23)
    for (let y = 15; y <= 17; y++) {
      for (let x = 0; x <= 23; x++) {
        grid[y][x] = T_WATER;
      }
    }
    // Lago pequeno sereno na Primavera
    for (let y = 6; y <= 8; y++) {
      for (let x = 28; x <= 31; x++) {
        grid[y][x] = T_WATER;
      }
    }

    // Helper para pintar caminhos
    const paintRect = (x1, y1, x2, y2, tile) => {
      for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) {
        for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) {
          if (y >= 0 && y < MAP_H && x >= 0 && x < MAP_W) {
            grid[y][x] = tile;
          }
        }
      }
    };

    // Caminho contínuo conectando JAN -> DEZ -> Mirante
    // Costa Dourada (JAN -> FEV -> MAR)
    paintRect(5, 35, 31, 36, T_PATH);
    paintRect(18, 36, 20, 41, T_WOOD); // Píer do Pôr do Sol (FEV)
    paintRect(29, 33, 31, 36, T_PATH); // Entrada do Café (MAR)

    // Subida para Outono (MAR -> ABR -> MAI -> JUN)
    paintRect(30, 33, 41, 34, T_PATH);
    paintRect(39, 22, 41, 34, T_PATH); // Alameda do Outono (ABR)
    paintRect(24, 21, 41, 23, T_PATH); // Cine Pipoca (MAI) até Praça (JUN)
    paintRect(23, 21, 27, 25, T_PATH); // Praça das Lanternas

    // Entrada no Bosque de Inverno (JUN -> JUL -> Ponte -> AGO -> SET)
    paintRect(10, 21, 24, 23, T_PATH); // Até Cabana da Fogueira (JUL)
    paintRect(10, 12, 12, 22, T_PATH);
    paintRect(10, 14, 12, 18, T_WOOD); // Ponte das Lanternas sobre o rio (AGO)

    // Bosque -> Primavera -> Mirante (AGO -> SET -> OUT -> NOV -> DEZ -> Mirante)
    paintRect(11, 11, 43, 13, T_PATH); // SET -> OUT -> NOV
    paintRect(42, 7, 44, 13, T_STONE); // Escadaria Dourada (NOV -> DEZ)
    paintRect(40, 2, 46, 7, T_STONE); // Platô do Mirante de 2026

    return grid;
  }

  populateWorld() {
    // 1. Prédios / marcos arquitetônicos
    this.buildings = [
      {
        type: 'cafe',
        label: 'Café do Pôr do Sol',
        x: 28 * TILE,
        y: 28.5 * TILE,
        w: 5 * TILE,
        h: 4 * TILE,
        solid: { x: 28.2 * TILE, y: 29.8 * TILE, w: 4.6 * TILE, h: 2.5 * TILE },
      },
      {
        type: 'cinema',
        label: 'Cine Pipoca',
        x: 33 * TILE,
        y: 16.5 * TILE,
        w: 6 * TILE,
        h: 4 * TILE,
        solid: { x: 33.2 * TILE, y: 17.8 * TILE, w: 5.6 * TILE, h: 2.6 * TILE },
      },
      {
        type: 'cabin',
        label: 'Cabana da Fogueira',
        x: 4.5 * TILE,
        y: 19 * TILE,
        w: 4.8 * TILE,
        h: 4 * TILE,
        solid: { x: 4.8 * TILE, y: 20.4 * TILE, w: 4.2 * TILE, h: 2.4 * TILE },
      },
      {
        type: 'gazebo',
        label: 'Mirante de 2026',
        x: 40.5 * TILE,
        y: 2 * TILE,
        w: 5.5 * TILE,
        h: 4 * TILE,
        solid: null, // aberto para entrar!
      },
    ];

    for (const b of this.buildings) {
      if (b.solid) this.colliders.push(b.solid);
    }

    // 2. Decorações especiais (fogueira, guarda-sol, banquinho, barco)
    this.decorations = [
      { type: 'campfire', x: 15.5 * TILE, y: 20 * TILE },
      { type: 'umbrella', x: 13.5 * TILE, y: 37.5 * TILE },
      { type: 'umbrella', x: 24.5 * TILE, y: 37.5 * TILE },
      { type: 'boat', x: 22.8 * TILE, y: 40.8 * TILE },
      { type: 'bench', x: 25 * TILE, y: 25.2 * TILE },
      { type: 'picnic', x: 34.5 * TILE, y: 9.2 * TILE },
      { type: 'sign', x: 6.5 * TILE, y: 34.2 * TILE, text: 'Nosso 2026 →' },
    ];

    // Colisor pequeno só para a fogueira
    this.colliders.push({ x: 15.1 * TILE, y: 19.7 * TILE, w: 0.8 * TILE, h: 0.7 * TILE });

    // 3. Postes de luz quente ao longo dos caminhos
    const lampCoords = [
      [8, 34.5], [17, 34.5], [27, 34.5],
      [38.5, 31], [38.5, 25], [33, 20.7], [28, 20.7],
      [23.5, 20.7], [16, 20.7], [9.5, 18.2], [12.5, 18.2],
      [9.5, 13.6], [12.5, 13.6], [18, 10.6], [28, 10.6],
      [38, 10.6], [41.5, 8], [44.5, 8], [40.8, 5.4], [45.2, 5.4],
    ];
    for (const [tx, ty] of lampCoords) {
      this.lamps.push({ x: tx * TILE, y: ty * TILE });
    }

    // 4. Árvores distribuídas organicamente sem bloquear caminhos/memórias/prédios
    const candidates = [
      // Verão & Praia (palmeiras e árvores verdes)
      [3, 37, 'treePalm'], [11, 38.2, 'treePalm'], [26, 38, 'treePalm'], [36, 37.5, 'treePalm'], [45, 37.8, 'treePalm'],
      [4, 31, 'treeSummer'], [8, 30, 'treeSummer'], [13, 32, 'treeSummer'], [18, 30, 'treeSummer'],
      [22, 32, 'treeSummer'], [25, 29, 'treeSummer'], [15, 27, 'treeSummer'], [20, 27, 'treeSummer'],
      // Outono
      [34, 30, 'treeAutumn'], [44, 33, 'treeAutumn'], [46, 29, 'treeAutumn'], [45, 24, 'treeAutumn'],
      [43, 19, 'treeAutumn'], [47, 20, 'treeAutumn'], [30, 25, 'treeAutumn'], [34, 26, 'treeAutumn'],
      [28, 18, 'treeAutumn'], [43, 27, 'treeAutumn'],
      // Inverno / Bosque
      [3, 25, 'treePine'], [6, 26, 'treePine'], [10, 26, 'treePine'], [16, 25, 'treePine'],
      [3, 18, 'treePine'], [18, 19, 'treePine'], [21, 18, 'treePine'],
      [3, 11, 'treePine'], [6, 10, 'treePine'], [8, 7, 'treePine'], [14, 8, 'treePine'],
      [18, 7, 'treePine'], [22, 7, 'treePine'], [4, 5, 'treePine'], [11, 4, 'treePine'],
      // Primavera / Mirante
      [26, 15, 'treeSpring'], [30, 15, 'treeSpring'], [37, 15, 'treeSpring'],
      [26, 4, 'treeSpring'], [33, 5, 'treeSpring'], [37, 6, 'treeSpring'],
      [38, 10, 'treeSpring'], [47, 13, 'treeSpring'], [48, 9, 'treeSpring'],
      [48, 4, 'treeSpring'], [38, 3, 'treeSpring'],
    ];

    for (const [tx, ty, kind] of candidates) {
      const wx = tx * TILE;
      const wy = ty * TILE;
      this.trees.push({ x: wx, y: wy, kind });
      this.colliders.push({ x: wx - 10, y: wy - 8, w: 20, h: 14 });
    }
  }

  createAmbientParticles() {
    const list = [];
    for (let i = 0; i < 65; i++) {
      const x = Math.random() * MAP_W * TILE;
      const y = Math.random() * MAP_H * TILE;
      const isPetal = x > 24 * TILE && y < 18 * TILE;
      const isAutumnLeaf = x > 22 * TILE && y >= 18 * TILE && y < 34 * TILE;
      list.push({
        x,
        y,
        phase: Math.random() * Math.PI * 2,
        speed: 8 + Math.random() * 14,
        type: isPetal ? 'petal' : isAutumnLeaf ? 'leaf' : 'firefly',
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

    // Clique / toque no canvas para andar ou acariciar pets ou abrir memória
    this.canvas.addEventListener('pointerdown', (e) => {
      if (!this.started || this.paused) return;
      const rect = this.canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const world = this.screenToWorld(sx, sy);

      // Clicou na capivara?
      const cap = this.entities.capivara;
      if (Math.hypot(world.x - cap.x, world.y - (cap.y - 16)) < 32) {
        this.interactWithPet('capivara');
        return;
      }
      // Clicou no macaquinho?
      const mac = this.entities.macaquinho;
      if (Math.hypot(world.x - mac.x, world.y - (mac.y - 16)) < 32) {
        this.interactWithPet('macaquinho');
        return;
      }

      // Clicou perto de um marco de memória se já estiver próximo?
      for (const mem of MEMORIAS) {
        const mx = (mem.tileX + 0.5) * TILE;
        const my = (mem.tileY + 0.5) * TILE;
        if (Math.hypot(world.x - mx, world.y - my) < 34) {
          const lead = this.getLeader();
          if (Math.hypot(lead.x - mx, lead.y - my) < 76) {
            this.openMemory(mem);
            return;
          }
          // Se estiver longe, anda até lá!
          this.clickTarget = { x: mx, y: my + 12, autoInteract: mem };
          this.spawnClickRipple(mx, my);
          return;
        }
      }

      // Clicou no Mirante Final?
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
    if (Math.hypot(vx, vy) > 0.1) {
      this.clickTarget = null;
    }
  }

  startGame() {
    this.started = true;
    this.paused = false;
    sound.startMusic();
    sound.playMemoryOpen();
    this.addBubble(this.entities.brilhinho, 'Vamos explorar nosso 2026! ✨', 3.4);
    this.addBubble(this.entities.capivara, '🍊', 2.8);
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
    this.spawnHearts(lead.x, lead.y - 36, 5);
    this.addBubble(
      lead,
      this.leadKey === 'brilhinho' ? 'Agora eu guio! ✨' : 'Deixa comigo! 🌬️',
      2.2
    );
    this.callbacks.onProgressChange?.(this.getProgress());
  }

  petAnimals() {
    this.interactWithPet('capivara');
    setTimeout(() => this.interactWithPet('macaquinho'), 260);
  }

  interactWithPet(petKey) {
    const pet = this.entities[petKey];
    const lines = CONFIG.falasPets[petKey];
    const text = lines[Math.floor(Math.random() * lines.length)];
    pet.hopOffset = 1;
    if (petKey === 'capivara') sound.playCapybara();
    else sound.playMonkey();
    this.spawnHearts(pet.x, pet.y - 26, 5);
    this.addBubble(pet, text, 3.2);
  }

  teleportToMemory(mem) {
    const tx = (mem.tileX + 0.5) * TILE;
    const ty = (mem.tileY + 1.2) * TILE;
    const lead = this.getLeader();
    const partner = this.getPartner();
    lead.x = tx;
    lead.y = ty;
    lead.trail = [];
    partner.x = tx - 52;
    partner.y = ty + 4;
    partner.trail = [];
    this.entities.capivara.x = this.entities.brilhinho.x + 34;
    this.entities.capivara.y = this.entities.brilhinho.y + 6;
    this.entities.macaquinho.x = this.entities.ventinho.x - 34;
    this.entities.macaquinho.y = this.entities.ventinho.y + 6;
    this.clickTarget = null;
    this.cam.x = tx;
    this.cam.y = ty;
    const reg = this.getRegionNameAt(tx, ty);
    this._lastRegion = reg;
    this.callbacks.onRegionChange?.(reg);
    this.updateNearbyTarget();
    this.spawnHearts(tx, ty - 28, 7);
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
        this.addBubble(
          this.getLeader(),
          'Desbloqueamos o Mirante de 2026! 🎆',
          4.2
        );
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
      this.addBubble(
        this.getLeader(),
        `Faltam ${falta} memória${falta > 1 ? 's' : ''} para abrir a carta! 💌`,
        3.4
      );
      return;
    }
    sound.playFanfare();
    this.finalOpened = true;
    this.spawnConfetti(43.2 * TILE, 4 * TILE, 36);
    this.setPaused(true);
    this.callbacks.onOpenFinalLetter?.(CONFIG.cartaFinal);
  }

  // ==========================================================================
  // FÍSICA, COLISÕES E MOVIMENTAÇÃO DOS 4 PERSONAGENS
  // ==========================================================================

  isWalkable(wx, wy) {
    const tx = Math.floor(wx / TILE);
    const ty = Math.floor(wy / TILE);
    if (tx < 1 || ty < 1 || tx >= MAP_W - 1 || ty >= MAP_H - 1) return false;
    if (this.map[ty][tx] === T_WATER) return false;

    for (const c of this.colliders) {
      if (wx >= c.x && wx <= c.x + c.w && wy >= c.y && wy <= c.y + c.h) {
        return false;
      }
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
    return 'Campo das Cerejeiras · Primavera';
  }

  update(dt) {
    this.time += dt;

    // Atualiza partículas ambiente mesmo na tela inicial
    this.updateAmbientParticles(dt);
    this.updateFxParticles(dt);
    this.updateBubbles(dt);

    if (!this.started || this.paused) {
      this.updateCamera(dt);
      return;
    }

    const lead = this.getLeader();
    const partner = this.getPartner();

    // Vetor de entrada (teclado + joystick + clique)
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
    const speed = 158; // px/s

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

      if (!moved && this.clickTarget) {
        // Evita ficar travado em obstáculo ao clicar
        this.clickTarget = null;
      }

      lead.moving = moved;
      if (Math.abs(nx) > Math.abs(ny)) {
        lead.dir = nx > 0 ? 'right' : 'left';
      } else {
        lead.dir = ny > 0 ? 'down' : 'up';
      }

      if (moved) {
        lead.animTime += dt * 7.5;
        this.stepSoundTimer -= dt;
        if (this.stepSoundTimer <= 0) {
          sound.playStep();
          this.stepSoundTimer = 0.28;
        }
        // Registra trilha para o parceiro seguir suavemente
        const last = lead.trail[lead.trail.length - 1];
        if (!last || Math.hypot(lead.x - last.x, lead.y - last.y) > 4) {
          lead.trail.push({ x: lead.x, y: lead.y });
          if (lead.trail.length > 40) lead.trail.shift();
        }
      }
    } else {
      lead.moving = false;
      lead.animTime = 0;
    }

    // Parceiro segue o líder mantendo ~44px de distância aconchegante
    this.followTarget(partner, lead, 44, 152, dt, true);

    // Cada pet segue SEMPRE o seu dono!
    // Mini Capivara segue Brilhinho; Macaquinho segue Ventinho
    this.followPet(this.entities.capivara, this.entities.brilhinho, 32, 140, dt, -14);
    this.followPet(this.entities.macaquinho, this.entities.ventinho, 32, 155, dt, 14);

    // Atualiza alvo interativo próximo
    this.updateNearbyTarget();

    // Atualiza câmera e região no HUD
    this.updateCamera(dt);
    const region = this.getRegionNameAt(lead.x, lead.y);
    if (region !== this._lastRegion) {
      this._lastRegion = region;
      this.callbacks.onRegionChange?.(region);
    }
  }

  followTarget(follower, target, keepDist, maxSpeed, dt, recordTrail = false) {
    const dx = target.x - follower.x;
    const dy = target.y - follower.y;
    const dist = Math.hypot(dx, dy);

    if (dist > keepDist) {
      const pull = Math.min(maxSpeed, (dist - keepDist) * 5.2 + 45);
      const vx = (dx / dist) * pull * dt;
      const vy = (dy / dist) * pull * dt;
      follower.x += vx;
      follower.y += vy;
      follower.moving = true;
      follower.animTime += dt * 7.2;

      if (Math.abs(dx) > Math.abs(dy)) {
        follower.dir = dx > 0 ? 'right' : 'left';
      } else {
        follower.dir = dy > 0 ? 'down' : 'up';
      }

      if (recordTrail) {
        const last = follower.trail[follower.trail.length - 1];
        if (!last || Math.hypot(follower.x - last.x, follower.y - last.y) > 4) {
          follower.trail.push({ x: follower.x, y: follower.y });
          if (follower.trail.length > 30) follower.trail.shift();
        }
      }
    } else {
      follower.moving = false;
      follower.animTime = 0;
    }
  }

  followPet(pet, owner, keepDist, maxSpeed, dt, sideBias) {
    // Ponto desejado logo atrás/ao lado do dono
    let offX = 0;
    let offY = 0;
    if (owner.dir === 'right') { offX = -keepDist; offY = sideBias * 0.6; }
    else if (owner.dir === 'left') { offX = keepDist; offY = sideBias * 0.6; }
    else if (owner.dir === 'up') { offX = sideBias; offY = keepDist; }
    else { offX = sideBias; offY = -keepDist * 0.85; }

    const goalX = owner.x + offX;
    const goalY = owner.y + offY;
    const dx = goalX - pet.x;
    const dy = goalY - pet.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 6) {
      const pull = Math.min(maxSpeed, dist * 4.8 + 26);
      pet.x += (dx / dist) * pull * dt;
      pet.y += (dy / dist) * pull * dt;
      pet.moving = true;
      pet.animTime += dt * (pet.key === 'macaquinho' ? 10 : 7.5);
      if (Math.abs(dx) > 2) {
        pet.dir = dx > 0 ? 'right' : 'left';
      }
    } else {
      pet.moving = false;
      pet.animTime = 0;
    }

    if (pet.hopOffset > 0) {
      pet.hopOffset = Math.max(0, pet.hopOffset - dt * 3.2);
    }
  }

  updateNearbyTarget() {
    const lead = this.getLeader();
    let best = null;
    let bestDist = 66;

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
    if (prevKey !== nextKey) {
      this.callbacks.onNearbyChange?.(best);
    }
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
  // PARTÍCULAS E BALÕES DE FALA
  // ==========================================================================

  updateAmbientParticles(dt) {
    for (const p of this.ambientParticles) {
      p.phase += dt * 1.8;
      if (p.type === 'firefly') {
        p.x += Math.cos(p.phase * 0.7) * 9 * dt;
        p.y += Math.sin(p.phase * 1.1) * 7 * dt;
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
        x: x + (Math.random() - 0.5) * 26,
        y: y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 26,
        vy: -28 - Math.random() * 26,
        life: 1.1 + Math.random() * 0.5,
        maxLife: 1.5,
        color: i % 2 === 0 ? '#ff6b81' : '#ffd166',
      });
    }
  }

  spawnConfetti(x, y, count = 30) {
    const colors = ['#ff6b81', '#ffd166', '#f79d65', '#95d5b2', '#8ecae6', '#f8b4c8'];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 90;
      this.fxParticles.push({
        type: 'confetti',
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        life: 1.6 + Math.random() * 0.8,
        maxLife: 2.2,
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
      color: '#ffdf85',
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
  // RENDERIZAÇÃO PIXEL ART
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

    // Fundo pôr do sol caso viewport exceda borda
    ctx.fillStyle = '#332538';
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    ctx.save();
    ctx.translate(-camLeft, -camTop);

    // 1. Terreno visível
    const startCol = Math.max(0, Math.floor(camLeft / TILE) - 1);
    const endCol = Math.min(MAP_W - 1, Math.ceil((camLeft + this.viewW) / TILE) + 1);
    const startRow = Math.max(0, Math.floor(camTop / TILE) - 1);
    const endRow = Math.min(MAP_H - 1, Math.ceil((camTop + this.viewH) / TILE) + 1);

    const waterFrame = Math.abs(Math.floor(this.time * 2.2)) % 2;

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
          case T_PATH: img = this.sprites.tiles.path[variant % 2]; break;
          case T_WOOD: img = this.sprites.tiles.wood; break;
          case T_STONE: img = this.sprites.tiles.stone; break;
          default: img = this.sprites.tiles.grassSummer[0];
        }
        ctx.drawImage(img, tx * TILE, ty * TILE);

        // Espuma suave onde a areia encontra a água
        if (code === T_WATER && ty > 0 && this.map[ty - 1][tx] !== T_WATER && this.map[ty - 1][tx] !== T_WOOD) {
          const foam = Math.sin(this.time * 3 + tx) > 0 ? 4 : 2;
          ctx.fillStyle = 'rgba(255, 241, 214, 0.55)';
          ctx.fillRect(tx * TILE, ty * TILE, TILE, foam);
        }
      }
    }

    // 2. Decorações de chão (tapete de piquenique, ondas de clique)
    for (const d of this.decorations) {
      if (d.type === 'picnic') this.drawPicnic(ctx, d.x, d.y);
    }

    // 3. Lista com ordenação por profundidade Y (Y-sorting)
    const drawList = [];

    // Prédios
    for (const b of this.buildings) {
      drawList.push({
        y: b.y + b.h - 4,
        draw: () => this.drawBuilding(ctx, b),
      });
    }

    // Árvores
    for (const t of this.trees) {
      drawList.push({
        y: t.y,
        draw: () => {
          const img = this.sprites.props[t.kind];
          ctx.drawImage(img, Math.round(t.x - img.width / 2), Math.round(t.y - img.height + 10));
        },
      });
    }

    // Postes
    for (const l of this.lamps) {
      drawList.push({
        y: l.y,
        draw: () => {
          const img = this.sprites.props.lamp;
          ctx.drawImage(img, Math.round(l.x - img.width / 2), Math.round(l.y - img.height + 6));
        },
      });
    }

    // Decorações em pé
    for (const d of this.decorations) {
      if (d.type === 'picnic') continue;
      drawList.push({
        y: d.y,
        draw: () => this.drawDecoration(ctx, d),
      });
    }

    // Marcos de memórias (JAN..DEZ)
    for (const mem of MEMORIAS) {
      const mx = (mem.tileX + 0.5) * TILE;
      const my = (mem.tileY + 0.5) * TILE;
      drawList.push({
        y: my,
        draw: () => this.drawMemoryMarker(ctx, mem, mx, my),
      });
    }

    // Altar da Carta Final no Mirante de 2026
    drawList.push({
      y: 4.5 * TILE,
      draw: () => this.drawFinalShrine(ctx, 43.2 * TILE, 4.5 * TILE),
    });

    // Personagens (Brilhinho, Ventinho, Mini Capivara, Macaquinho)
    for (const ent of Object.values(this.entities)) {
      drawList.push({
        y: ent.y,
        draw: () => this.drawEntity(ctx, ent),
      });
    }

    drawList.sort((a, b) => a.y - b.y);
    for (const item of drawList) item.draw();

    // 4. Brilho suave dos postes e da fogueira (aditivo)
    this.drawWarmLights(ctx);

    // 5. Partículas ambiente e FX
    this.drawParticles(ctx);

    // 6. Balões de fala pixel art
    this.drawBubbles(ctx);

    ctx.restore();

    // 7. Filtro suave de atmosfera pôr do sol (vinheta dourada/coral bem sutil)
    const grad = ctx.createLinearGradient(0, 0, 0, this.viewH);
    grad.addColorStop(0, 'rgba(255, 146, 92, 0.14)');
    grad.addColorStop(0.55, 'rgba(255, 198, 128, 0.05)');
    grad.addColorStop(1, 'rgba(54, 28, 56, 0.18)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    // 8. Seta-guia discreta apontando para a próxima memória não visitada
    if (this.started && !this.paused) {
      this.drawGuidePointer(ctx, camLeft, camTop);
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

    // Sombra suave no chão
    ctx.fillStyle = 'rgba(30, 18, 28, 0.28)';
    const sw = isPet ? 26 : 30;
    ctx.beginPath();
    ctx.ellipse(Math.round(ent.x), Math.round(ent.y + 1), sw / 2, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pulo fofo quando acariciado ou macaquinho andando
    let bounce = 0;
    if (isPet && ent.hopOffset > 0) {
      bounce = Math.sin(ent.hopOffset * Math.PI) * 14;
    } else if (ent.key === 'macaquinho' && ent.moving) {
      bounce = Math.abs(Math.sin(ent.animTime * 1.4)) * 4;
    }

    const drawX = Math.round(ent.x - sprite.width / 2);
    const drawY = Math.round(ent.y - sprite.height + 5 - bounce);
    ctx.drawImage(sprite, drawX, drawY);

    // Pequena tag discreta acima dos humanos (e coroa de líder)
    if (!isPet) {
      const isLead = ent.key === this.leadKey;
      const tagY = drawY - 6;
      ctx.font = 'bold 10px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(34, 21, 33, 0.72)';
      const label = isLead ? `★ ${ent.name}` : ent.name;
      const tw = ctx.measureText(label).width + 10;
      ctx.fillRect(Math.round(ent.x - tw / 2), tagY - 11, Math.round(tw), 14);
      ctx.fillStyle = isLead ? '#ffdf85' : '#f7e9dc';
      ctx.fillText(label, Math.round(ent.x), tagY);
    }
  }

  drawMemoryMarker(ctx, mem, x, y) {
    const visited = this.visited.has(mem.id);
    const bob = Math.sin(this.time * 3 + mem.tileX) * 4;
    const isNear = this.nearbyTarget?.type === 'memory' && this.nearbyTarget.memory.id === mem.id;

    // Halo brilhante no chão
    const pulse = 0.28 + Math.sin(this.time * 3.5 + mem.tileY) * 0.1;
    ctx.fillStyle = visited
      ? `rgba(149, 213, 178, ${pulse})`
      : `rgba(255, 209, 102, ${pulse + 0.12})`;
    ctx.beginPath();
    ctx.ellipse(x, y + 6, isNear ? 24 : 18, isNear ? 11 : 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pedestal de madeira/pedra pixelado
    ctx.fillStyle = '#362328';
    ctx.fillRect(x - 10, y - 2, 20, 10);
    ctx.fillStyle = '#a87c56';
    ctx.fillRect(x - 8, y, 16, 6);

    // Polaroid / cristal flutuante
    const py = Math.round(y - 28 + bob);
    ctx.fillStyle = '#291a22';
    ctx.fillRect(x - 12, py - 2, 24, 24);
    ctx.fillStyle = visited ? '#e9f7ee' : '#fff7e6';
    ctx.fillRect(x - 10, py, 20, 20);

    // Mini foto / coração dentro da polaroid
    ctx.fillStyle = visited ? '#69b88b' : '#f28482';
    ctx.fillRect(x - 8, py + 2, 16, 12);

    // Mini coração pixelado
    ctx.fillStyle = '#fff8ee';
    ctx.fillRect(x - 4, py + 5, 3, 3);
    ctx.fillRect(x + 1, py + 5, 3, 3);
    ctx.fillRect(x - 3, py + 8, 6, 2);
    ctx.fillRect(x - 1, py + 10, 2, 2);

    // Badge do mês (JAN..DEZ)
    ctx.font = 'bold 9px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    const badge = visited ? `${mem.mes} ✓` : mem.mes;
    const bw = ctx.measureText(badge).width + 10;
    ctx.fillStyle = visited ? '#2b5944' : '#3a2232';
    ctx.fillRect(Math.round(x - bw / 2), py - 18, Math.round(bw), 14);
    ctx.fillStyle = visited ? '#b7f0cc' : '#ffdf85';
    ctx.fillText(badge, x, py - 7);
  }

  drawFinalShrine(ctx, x, y) {
    const bob = Math.sin(this.time * 2.8) * 5;
    const glow = this.finalUnlocked ? 0.42 : 0.18;

    ctx.fillStyle = `rgba(255, 198, 107, ${glow})`;
    ctx.beginPath();
    ctx.ellipse(x, y + 6, 30, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Envelope / Carta Dourada flutuante
    const cy = Math.round(y - 28 + bob);
    ctx.fillStyle = '#2c1922';
    ctx.fillRect(x - 16, cy - 2, 32, 22);
    ctx.fillStyle = this.finalUnlocked ? '#ffe5a3' : '#c9b8a8';
    ctx.fillRect(x - 14, cy, 28, 18);
    // Aba do envelope
    ctx.fillStyle = this.finalUnlocked ? '#f2a65a' : '#a18f80';
    ctx.fillRect(x - 12, cy + 2, 24, 3);
    ctx.fillRect(x - 8, cy + 5, 16, 3);
    ctx.fillRect(x - 4, cy + 8, 8, 3);
    // Selo de coração vermelho
    ctx.fillStyle = this.finalUnlocked ? '#e64c66' : '#7a696d';
    ctx.fillRect(x - 3, cy + 8, 6, 5);

    ctx.font = 'bold 9px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    const txt = this.finalUnlocked ? 'CARTA 2026 💌' : `MIRANTE ${this.visited.size}/${MEMORIAS.length}`;
    const tw = ctx.measureText(txt).width + 12;
    ctx.fillStyle = 'rgba(38, 20, 34, 0.85)';
    ctx.fillRect(Math.round(x - tw / 2), cy - 20, Math.round(tw), 15);
    ctx.fillStyle = this.finalUnlocked ? '#ffdf85' : '#e6d5c3';
    ctx.fillText(txt, x, cy - 9);
  }

  drawBuilding(ctx, b) {
    const { x, y, w, h, type } = b;
    // Sombra
    ctx.fillStyle = 'rgba(30, 18, 28, 0.25)';
    ctx.fillRect(x + 6, y + h - 8, w, 12);

    if (type === 'cinema') {
      // CINE PIPOCA — fachada retrô quente vermelha e creme
      ctx.fillStyle = '#281820';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#b83b46';
      ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
      // Letreiro luminoso
      ctx.fillStyle = '#331c29';
      ctx.fillRect(x + 14, y + 10, w - 28, 28);
      ctx.fillStyle = '#fff3d1';
      ctx.fillRect(x + 18, y + 14, w - 36, 20);
      // Lampadinhas piscando
      for (let i = 0; i < 10; i++) {
        const on = (Math.floor(this.time * 4) + i) % 2 === 0;
        ctx.fillStyle = on ? '#ffd166' : '#d4824c';
        ctx.fillRect(x + 16 + i * 16, y + 10, 4, 4);
        ctx.fillRect(x + 16 + i * 16, y + 34, 4, 4);
      }
      ctx.font = 'bold 9px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#7d202b';
      ctx.fillText('CINE PIPOCA', x + w / 2, y + 28);

      // Porta + vitrines de pôsteres
      ctx.fillStyle = '#5c232d';
      ctx.fillRect(x + w / 2 - 18, y + h - 46, 36, 42);
      ctx.fillStyle = '#ffdf85';
      ctx.fillRect(x + w / 2 - 12, y + h - 40, 24, 24);
      // Pôsteres laterais
      ctx.fillStyle = '#f7c588';
      ctx.fillRect(x + 18, y + 52, 26, 36);
      ctx.fillRect(x + w - 44, y + 52, 26, 36);
      ctx.fillStyle = '#e56b6f';
      ctx.fillRect(x + 22, y + 56, 18, 22);
      ctx.fillStyle = '#6da360';
      ctx.fillRect(x + w - 40, y + 56, 18, 22);
      return;
    }

    if (type === 'cafe') {
      // CAFÉ DO PÔR DO SOL
      ctx.fillStyle = '#2b1b1d';
      ctx.fillRect(x, y + 16, w, h - 16);
      ctx.fillStyle = '#f2dfc4';
      ctx.fillRect(x + 4, y + 20, w - 8, h - 24);
      // Telhado terracota
      ctx.fillStyle = '#2b1b1d';
      ctx.fillRect(x - 6, y, w + 12, 30);
      ctx.fillStyle = '#c85a48';
      ctx.fillRect(x - 2, y + 4, w + 4, 22);
      // Toldo listrado
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#e76f51' : '#fff5e4';
        ctx.fillRect(x + 6 + i * 18, y + 36, 18, 16);
      }
      // Janela quentinha e porta
      ctx.fillStyle = '#6d4430';
      ctx.fillRect(x + 20, y + 64, 34, 42);
      ctx.fillStyle = '#ffd98a';
      ctx.fillRect(x + 24, y + 68, 26, 22);
      ctx.fillStyle = '#6d4430';
      ctx.fillRect(x + 76, y + 62, 62, 32);
      ctx.fillStyle = '#ffe5a8';
      ctx.fillRect(x + 80, y + 66, 54, 24);
      ctx.font = 'bold 8px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff5e4';
      ctx.fillText('CAFÉ', x + w / 2, y + 20);
      return;
    }

    if (type === 'cabin') {
      // CABANA DA FOGUEIRA
      ctx.fillStyle = '#261816';
      ctx.fillRect(x, y + 26, w, h - 26);
      // Troncos horizontais
      for (let row = 0; row < 9; row++) {
        ctx.fillStyle = row % 2 === 0 ? '#855336' : '#73452b';
        ctx.fillRect(x + 4, y + 30 + row * 10, w - 8, 9);
      }
      // Telhado em triângulo / madeira escura
      ctx.fillStyle = '#261816';
      ctx.fillRect(x - 8, y + 8, w + 16, 28);
      ctx.fillStyle = '#4a3531';
      ctx.fillRect(x - 4, y + 12, w + 8, 20);
      // Chaminé com fumacinha
      ctx.fillStyle = '#5c4b4e';
      ctx.fillRect(x + w - 34, y - 6, 18, 24);
      const puffY = (this.time * 16) % 24;
      ctx.fillStyle = `rgba(255, 244, 232, ${0.65 - puffY / 38})`;
      ctx.fillRect(x + w - 28, y - 14 - puffY, 10, 8);
      // Janelas acesas aconchegantes
      ctx.fillStyle = '#3b2217';
      ctx.fillRect(x + 18, y + 62, 34, 28);
      ctx.fillRect(x + w - 52, y + 62, 34, 28);
      ctx.fillStyle = '#ffcf6b';
      ctx.fillRect(x + 22, y + 66, 26, 20);
      ctx.fillRect(x + w - 48, y + 66, 26, 20);
      // Porta
      ctx.fillStyle = '#4d2d1d';
      ctx.fillRect(x + w / 2 - 14, y + 74, 28, 48);
      return;
    }

    if (type === 'gazebo') {
      // MIRANTE DE 2026 (coreto romântico aberto com colunas e teto de pôr do sol)
      // Colunas
      ctx.fillStyle = '#d9c5a7';
      ctx.fillRect(x + 10, y + 26, 10, h - 26);
      ctx.fillRect(x + w - 20, y + 26, 10, h - 26);
      // Guirlanda de luzinhas
      for (let i = 0; i < 8; i++) {
        const lx = x + 20 + i * 19;
        const ly = y + 32 + Math.round(Math.sin((i / 7) * Math.PI) * 8);
        ctx.fillStyle = i % 2 === 0 ? '#ffe184' : '#ff9eb5';
        ctx.fillRect(lx, ly, 4, 4);
      }
      // Telhado elegante
      ctx.fillStyle = '#3d2536';
      ctx.fillRect(x - 6, y + 10, w + 12, 20);
      ctx.fillStyle = '#c45b6d';
      ctx.fillRect(x - 2, y + 14, w + 4, 12);
      ctx.fillStyle = '#e88b7d';
      ctx.fillRect(x + 20, y + 4, w - 40, 10);
      // Coração dourado no topo
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(x + w / 2 - 5, y - 4, 10, 8);
    }
  }

  drawPicnic(ctx, x, y) {
    ctx.fillStyle = '#fff2df';
    ctx.fillRect(x - 28, y - 18, 56, 36);
    ctx.fillStyle = '#e56b6f';
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        if ((r + c) % 2 === 0) {
          ctx.fillRect(x - 28 + c * 14, y - 18 + r * 12, 14, 12);
        }
      }
    }
    // Cestinha
    ctx.fillStyle = '#9c6644';
    ctx.fillRect(x + 6, y - 10, 14, 10);
    ctx.fillStyle = '#d4a373';
    ctx.fillRect(x + 8, y - 8, 10, 6);
  }

  drawDecoration(ctx, d) {
    const { x, y, type } = d;
    if (type === 'campfire') {
      // Pedras e lenha
      ctx.fillStyle = '#5c5358';
      ctx.fillRect(x - 14, y - 4, 28, 12);
      ctx.fillStyle = '#73442a';
      ctx.fillRect(x - 10, y - 2, 20, 6);
      // Chama animada
      const f = Math.sin(this.time * 12) * 3;
      ctx.fillStyle = '#e85d04';
      ctx.fillRect(x - 8, y - 14 - f * 0.5, 16, 14);
      ctx.fillStyle = '#faa307';
      ctx.fillRect(x - 5, y - 18 - f, 10, 14);
      ctx.fillStyle = '#fff3b0';
      ctx.fillRect(x - 2, y - 12 - f * 0.5, 4, 8);
    } else if (type === 'umbrella') {
      ctx.fillStyle = 'rgba(35, 22, 26, 0.22)';
      ctx.fillRect(x - 16, y - 2, 32, 10);
      ctx.fillStyle = '#9c6840';
      ctx.fillRect(x - 2, y - 26, 4, 30);
      ctx.fillStyle = '#e76f51';
      ctx.fillRect(x - 20, y - 34, 40, 12);
      ctx.fillStyle = '#fff5e1';
      ctx.fillRect(x - 10, y - 34, 8, 12);
      ctx.fillRect(x + 4, y - 34, 8, 12);
    } else if (type === 'boat') {
      const bob = Math.sin(this.time * 2.2) * 2;
      ctx.fillStyle = '#7f4f24';
      ctx.fillRect(x - 20, y - 6 + bob, 40, 14);
      ctx.fillStyle = '#b08968';
      ctx.fillRect(x - 16, y - 4 + bob, 32, 8);
      ctx.fillStyle = '#f8edeb';
      ctx.fillRect(x - 2, y - 24 + bob, 14, 16);
      ctx.fillStyle = '#582f0e';
      ctx.fillRect(x - 4, y - 26 + bob, 3, 24);
    } else if (type === 'bench') {
      ctx.fillStyle = '#3d251e';
      ctx.fillRect(x - 22, y - 10, 44, 14);
      ctx.fillStyle = '#a47148';
      ctx.fillRect(x - 20, y - 8, 40, 5);
      ctx.fillRect(x - 20, y - 1, 40, 4);
    } else if (type === 'sign') {
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(x - 2, y - 18, 4, 22);
      ctx.fillStyle = '#d4a373';
      ctx.fillRect(x - 24, y - 30, 48, 14);
      ctx.fillStyle = '#3b2419';
      ctx.fillRect(x - 20, y - 25, 36, 2);
      ctx.fillRect(x - 20, y - 21, 24, 2);
    }
  }

  drawWarmLights(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Brilho nos postes
    for (const l of this.lamps) {
      const g = ctx.createRadialGradient(l.x, l.y - 30, 4, l.x, l.y - 30, 52);
      g.addColorStop(0, 'rgba(255, 214, 122, 0.28)');
      g.addColorStop(1, 'rgba(255, 214, 122, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(l.x - 52, l.y - 82, 104, 104);
    }

    // Brilho da fogueira
    const fx = 15.5 * TILE;
    const fy = 20 * TILE - 8;
    const r = 74 + Math.sin(this.time * 10) * 6;
    const fg = ctx.createRadialGradient(fx, fy, 6, fx, fy, r);
    fg.addColorStop(0, 'rgba(255, 165, 76, 0.36)');
    fg.addColorStop(1, 'rgba(255, 120, 40, 0)');
    ctx.fillStyle = fg;
    ctx.fillRect(fx - r, fy - r, r * 2, r * 2);

    ctx.restore();
  }

  drawParticles(ctx) {
    for (const p of this.ambientParticles) {
      if (p.type === 'firefly') {
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(p.phase * 2.2));
        ctx.fillStyle = `rgba(255, 232, 140, ${alpha})`;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 3, 3);
      } else if (p.type === 'petal') {
        ctx.fillStyle = 'rgba(252, 194, 215, 0.85)';
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 4, 3);
      } else {
        ctx.fillStyle = 'rgba(232, 122, 62, 0.8)';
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
        ctx.fillStyle = '#241521';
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
      const baseOff = b.entity.key === 'capivara' || b.entity.key === 'macaquinho' ? 50 : 80;
      const by = Math.round(b.entity.y - baseOff - idx * 32);
      const padX = 12;
      const w = Math.ceil(ctx.measureText(b.text).width) + padX * 2;
      const h = 26;

      ctx.fillStyle = 'rgba(37, 22, 34, 0.92)';
      ctx.fillRect(Math.round(bx - w / 2 - 2), by - h - 2, w + 4, h + 4);
      ctx.fillStyle = '#fff7ea';
      ctx.fillRect(Math.round(bx - w / 2), by - h, w, h);
      // Pontinha
      ctx.fillRect(bx - 3, by, 6, 4);

      ctx.fillStyle = '#361f2c';
      ctx.fillText(b.text, bx, by - 9);
      ctx.restore();
    });
  }

  drawGuidePointer(ctx, camLeft, camTop) {
    // Aponta para a primeira memória não visitada (ou para o Mirante se todas visitadas)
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
    // Só desenha seta se o alvo estiver fora da tela
    if (sx > margin && sx < this.viewW - margin && sy > margin && sy < this.viewH - margin) {
      return;
    }

    const cx = this.viewW / 2;
    const cy = this.viewH / 2;
    const ang = Math.atan2(sy - cy, sx - cx);
    const padX = this.viewW / 2 - 52;
    const padY = this.viewH / 2 - 86;
    const scale = Math.min(
      Math.abs(padX / (Math.cos(ang) || 0.0001)),
      Math.abs(padY / (Math.sin(ang) || 0.0001))
    );
    const px = cx + Math.cos(ang) * scale;
    const py = cy + Math.sin(ang) * scale;

    ctx.save();
    ctx.translate(px, py);
    ctx.fillStyle = 'rgba(38, 22, 34, 0.85)';
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffcf75';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Triângulo direcional
    ctx.save();
    ctx.rotate(ang);
    ctx.fillStyle = '#ffcf75';
    ctx.beginPath();
    ctx.moveTo(27, 0);
    ctx.lineTo(18, -6);
    ctx.lineTo(18, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.font = 'bold 9px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff6e3';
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
