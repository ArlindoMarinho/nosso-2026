/**
 * sprites.js — Arte Pixel 16-Bit estilo Stardew Valley ("Nosso 2026")
 * Sprites de alta fidelidade (20x32 humanos, 18x16/18x18 pets) +
 * tiles 16-bit com hue-shifting, árvores com clusters de folhas, cercas, poço, flores e barris.
 */

export const PIXEL_SCALE = 2;

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function renderSprite(rows, palette, scale = PIXEL_SCALE, flipX = false) {
  const h = rows.length;
  const w = rows[0].length;
  const c = createCanvas(w * scale, h * scale);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < w; x++) {
      const color = palette[row[x]];
      if (!color) continue;
      ctx.fillStyle = color;
      const drawX = flipX ? (w - 1 - x) * scale : x * scale;
      ctx.fillRect(drawX, y * scale, scale, scale);
    }
  }
  return c;
}

// ============================================================================
// PALETAS 16-BIT COM HUE-SHIFTING (fiéis à foto de Brilhinho & Ventinho)
// ============================================================================

const BRILHINHO_PAL = {
  '.': null,
  'O': '#331c17', // contorno marrom-escuro quente (estilo Stardew Valley)
  'H': '#1f1413', // cabelo cacheado escuro (sombra)
  'h': '#362320', // cabelo cacheado (base)
  'c': '#543832', // brilho quente nos cachos
  'v': '#704d44', // destaque de luz solar nos cachos
  'S': '#f7d6be', // pele clara quente (base)
  'L': '#ffead8', // luz na pele
  's': '#e2af91', // sombra suave da pele
  'q': '#c2886d', // sombra profunda pescoço/queixo
  'B': '#ef948b', // bochecha rosada
  'E': '#241614', // olhos escuros
  'w': '#ffffff', // brilho nos olhos / sorriso
  'R': '#d46a6a', // sorriso suave
  'G': '#eef6fc', // armação transparente/cristal dos óculos
  'g': '#bfd3e6', // sombra/reflexo da armação
  'A': '#f7ca48', // brinco dourado
  'a': '#c99322', // sombra do brinco
  'T': '#6b3826', // blusa marrom chocolate (base)
  't': '#8a4c36', // brilho da blusa
  'u': '#4c2518', // sombra da blusa
  'D': '#5377a6', // jeans claro Stardew
  'd': '#3b5780', // sombra do jeans
  'l': '#7297c4', // brilho do jeans
  'K': '#5c3322', // botinha marrom
  'k': '#3d1f14', // sola escura
};

const VENTINHO_PAL = {
  '.': null,
  'O': '#301b15', // contorno marrom-escuro quente
  'H': '#1d1514', // cabelo cacheado escuro (sombra)
  'h': '#362724', // cabelo cacheado (base)
  'c': '#543e37', // brilho dos cachos
  'v': '#6e5248', // destaque nos cachos
  'S': '#ecc09a', // pele quente (base)
  'L': '#fad6b5', // luz na pele
  's': '#d19b72', // sombra da pele
  'q': '#b07954', // sombra profunda
  'B': '#de937d', // bochecha suave
  'E': '#211512', // olhos
  'w': '#fff9f2', // brilho dos olhos / sorriso
  'G': '#2a242d', // armação escura redonda dos óculos
  'g': '#9dc5ed', // reflexo azulado na lente (como na foto!)
  'M': '#2c1e19', // bigode e cavanhaque
  'm': '#47322a', // transição barba/pele
  'T': '#353740', // camiseta cinza chumbo
  't': '#4d505c', // brilho da camiseta
  'u': '#24252c', // sombra da camiseta
  'D': '#435e85', // calça jeans
  'd': '#2d4263', // sombra jeans
  'l': '#607ea8', // brilho jeans
  'K': '#ede4d5', // tênis claro
  'k': '#bfb29f', // sombra tênis
};

const CAPIVARA_PAL = {
  '.': null,
  'O': '#3d2112', // contorno marrom quente
  'C': '#c48950', // pelo caramelo (base)
  'c': '#dfa468', // pelo claro (luz topo)
  'L': '#f2be80', // brilho solar
  'd': '#9c6334', // sombra média
  's': '#754520', // sombra barriga/patas
  'N': '#61381d', // focinho escuro
  'n': '#472612', // narina
  'E': '#29160d', // olhinho zen
  'B': '#e88b82', // bochechinha
  'Y': '#ff9624', // tangerina (base)
  'y': '#ffc44d', // brilho tangerina
  'o': '#d46511', // sombra tangerina
  'G': '#4ba632', // folha da tangerina
  'g': '#87d94c', // brilho da folha
};

const MACAQUINHO_PAL = {
  '.': null,
  'O': '#381c0f', // contorno quente
  'M': '#9c5a32', // pelo castanho (base)
  'm': '#bd7446', // brilho do pelo
  'd': '#753f1e', // sombra do pelo
  's': '#542a12', // sombra profunda
  'F': '#f2caa0', // rostinho e barriga (base)
  'L': '#ffe0bd', // luz rostinho
  'f': '#d4a172', // sombra rostinho
  'E': '#24130c', // olhinho
  'w': '#ffffff', // brilho do olho
  'B': '#eb8e82', // bochechinha
};

// ============================================================================
// BRILHINHO — 20x32 (Estilo Stardew Valley 16-Bit, fiel à foto!)
// Cabelo cacheado longo escuro, óculos transparentes, brinco dourado,
// sorriso aberto, blusa marrom ombro a ombro, jeans azul claro.
// ============================================================================

const BRILHINHO_DOWN_0 = [
  '......OOOHhHOO......',
  '....OOHhcchHhHOO....',
  '...OHhcHhhHhcHhHO...',
  '..OHhchHhHhhchHhHO..',
  '..OHhHSSSSSSSHhHHO..',
  '.OHhcSLSSSSSSShhHHO.',
  '.OHhSSsOOSSOOSShHHO.',
  '.OHhGGGGgSSgGGGGhHO.',
  '.OHhGwESGGGSGwEGhHO.',
  '.OHAGGgSSSSSSgGGAHO.',
  '.OHhaSBSSwwSSBSchHO.',
  '.OHhcHSSsRRsSShHhHO.',
  '.OHhHhhSsSSsShhHhHO.',
  '.OHhcHhhOqqOhHhchHO.',
  '..OHhHhLSSSSLhHhHO..',
  '..OHhcHSSssSShchHO..',
  '..OHhHOTtTTtTOhHHO..',
  '..OHhcOTTTTTTOchHO..',
  '..OHhHOuTTTTuOhHHO..',
  '...OHhOOTttTOOhHO...',
  '...OHOOSOTTOsOOH....',
  '....O..OODDOO..O....',
  '......OOlDDlOO......',
  '......OODDDDDO......',
  '......OODddDDO......',
  '......OODODDOO......',
  '......OOD.DDOO......',
  '......OOD.DDOO......',
  '......OOK.KKOO......',
  '......OOk.kkOO......',
  '.......OO..OO.......',
  '....................',
];

const BRILHINHO_DOWN_1 = [
  '....................',
  '......OOOHhHOO......',
  '....OOHhcchHhHOO....',
  '...OHhcHhhHhcHhHO...',
  '..OHhchHhHhhchHhHO..',
  '..OHhHSSSSSSSHhHHO..',
  '.OHhcSLSSSSSSShhHHO.',
  '.OHhSSsOOSSOOSShHHO.',
  '.OHhGGGGgSSgGGGGhHO.',
  '.OHhGwESGGGSGwEGhHO.',
  '.OHAGGgSSSSSSgGGAHO.',
  '.OHhaSBSSwwSSBSchHO.',
  '.OHhcHSSsRRsSShHhHO.',
  '.OHhHhhSsSSsShhHhHO.',
  '.OHhcHhhOqqOhHhchHO.',
  '..OHhHhLSSSSLhHhHO..',
  '..OHhcHSSssSShchHO..',
  '..OHhHOTtTTtTOhHHO..',
  '..OHhcOTTTTTTOchHO..',
  '..OHhHOuTTTTuOhHHO..',
  '...OHhOSOTTOsOhHO...',
  '......OOlDDlOO......',
  '......OODDDDDO......',
  '.....OODd..dDOO.....',
  '.....OOD....DDO.....',
  '.....OOD....DDO.....',
  '.....OOK....DDO.....',
  '.....OOk....KKO.....',
  '......OO....kkO.....',
  '.............OO.....',
  '....................',
  '....................',
];

const BRILHINHO_DOWN_2 = [
  '....................',
  '......OOOHhHOO......',
  '....OOHhcchHhHOO....',
  '...OHhcHhhHhcHhHO...',
  '..OHhchHhHhhchHhHO..',
  '..OHhHSSSSSSSHhHHO..',
  '.OHhcSLSSSSSSShhHHO.',
  '.OHhSSsOOSSOOSShHHO.',
  '.OHhGGGGgSSgGGGGhHO.',
  '.OHhGwESGGGSGwEGhHO.',
  '.OHAGGgSSSSSSgGGAHO.',
  '.OHhaSBSSwwSSBSchHO.',
  '.OHhcHSSsRRsSShHhHO.',
  '.OHhHhhSsSSsShhHhHO.',
  '.OHhcHhhOqqOhHhchHO.',
  '..OHhHhLSSSSLhHhHO..',
  '..OHhcHSSssSShchHO..',
  '..OHhHOTtTTtTOhHHO..',
  '..OHhcOTTTTTTOchHO..',
  '..OHhHOuTTTTuOhHHO..',
  '...OHhOSOTTOsOhHO...',
  '......OOlDDlOO......',
  '......OODDDDDO......',
  '.....OODd..dDOO.....',
  '.....OOD....DDO.....',
  '.....OOD....DDO.....',
  '.....OOD....KKO.....',
  '.....OOK....kkO.....',
  '.....OOk....OO......',
  '......OO............',
  '....................',
  '....................',
];

const BRILHINHO_UP_0 = [
  '......OOOHhHOO......',
  '....OOHhcchHhHOO....',
  '...OHhcHvvHhcHhHO...',
  '..OHhchHhHhhchHhHO..',
  '..OHhHhhcHchhHhHHO..',
  '.OHhcHhHhhHhHhhcHHO.',
  '.OHhHhchHhHhhchHhHO.',
  '.OHhcHhhHchHhhHchHO.',
  '.OHhHhchHhHhhchHhHO.',
  '.OHhcHhhHchHhhHchHO.',
  '.OHhHhchHhHhhchHhHO.',
  '.OHhcHhhHchHhhHchHO.',
  '.OHhHhchHhHhhchHhHO.',
  '.OHhcHhhHchHhhHchHO.',
  '..OHhHhchHhHchHhHO..',
  '..OHhcHhhHhhHhhchO..',
  '..OHhHOhHhHhHOhHHO..',
  '..OHhcOTTTTTTOchHO..',
  '..OHhHOuTTTTuOhHHO..',
  '...OHhOOTTTTOOhHO...',
  '....OO.OODDOO.OO....',
  '......OOlDDlOO......',
  '......OODDDDDO......',
  '......OODddDDO......',
  '......OODODDOO......',
  '......OOD.DDOO......',
  '......OOD.DDOO......',
  '......OOK.KKOO......',
  '......OOk.kkOO......',
  '.......OO..OO.......',
  '....................',
  '....................',
];

const BRILHINHO_UP_1 = [
  '....................',
  '......OOOHhHOO......',
  '....OOHhcchHhHOO....',
  '...OHhcHvvHhcHhHO...',
  '..OHhchHhHhhchHhHO..',
  '..OHhHhhcHchhHhHHO..',
  '.OHhcHhHhhHhHhhcHHO.',
  '.OHhHhchHhHhhchHhHO.',
  '.OHhcHhhHchHhhHchHO.',
  '.OHhHhchHhHhhchHhHO.',
  '.OHhcHhhHchHhhHchHO.',
  '.OHhHhchHhHhhchHhHO.',
  '.OHhcHhhHchHhhHchHO.',
  '.OHhHhchHhHhhchHhHO.',
  '..OHhHhchHhHchHhHO..',
  '..OHhcHhhHhhHhhchO..',
  '..OHhHOhHhHhHOhHHO..',
  '..OHhcOTTTTTTOchHO..',
  '...OHhOOTTTTOOhHO...',
  '......OOlDDlOO......',
  '......OODDDDDO......',
  '.....OODd..dDOO.....',
  '.....OOD....DDO.....',
  '.....OOK....DDO.....',
  '.....OOk....KKO.....',
  '......OO....kkO.....',
  '.............OO.....',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
];

const BRILHINHO_UP_2 = [
  '....................',
  '......OOOHhHOO......',
  '....OOHhcchHhHOO....',
  '...OHhcHvvHhcHhHO...',
  '..OHhchHhHhhchHhHO..',
  '..OHhHhhcHchhHhHHO..',
  '.OHhcHhHhhHhHhhcHHO.',
  '.OHhHhchHhHhhchHhHO.',
  '.OHhcHhhHchHhhHchHO.',
  '.OHhHhchHhHhhchHhHO.',
  '.OHhcHhhHchHhhHchHO.',
  '.OHhHhchHhHhhchHhHO.',
  '.OHhcHhhHchHhhHchHO.',
  '.OHhHhchHhHhhchHhHO.',
  '..OHhHhchHhHchHhHO..',
  '..OHhcHhhHhhHhhchO..',
  '..OHhHOhHhHhHOhHHO..',
  '..OHhcOTTTTTTOchHO..',
  '...OHhOOTTTTOOhHO...',
  '......OOlDDlOO......',
  '......OODDDDDO......',
  '.....OODd..dDOO.....',
  '.....OOD....DDO.....',
  '.....OOD....KKO.....',
  '.....OOK....kkO.....',
  '.....OOk....OO......',
  '......OO............',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
];

const BRILHINHO_RIGHT_0 = [
  '.....OOOHhHOO.......',
  '...OOHhcchHhHO......',
  '..OHhcHvvHhcHHO.....',
  '..OHhchHhHhhHSSO....',
  '.OHhcHhHhhHSSLSO....',
  '.OHhHhchHhSSSOO.....',
  '.OHhcHhhHhSGGGGGO...',
  '.OHhHhchHhSGwEGGO...',
  '.OHhcHhhHAsGGGGGO...',
  '.OHhHhchHhSSBSwwO...',
  '.OHhcHhhHhSSsRRO....',
  '.OHhHhchHhHSssO.....',
  '.OHhcHhhHhHOqO......',
  '..OHhHhchHhSLSO.....',
  '..OHhcHhhHhSSsO.....',
  '..OHhHhchOTtTTO.....',
  '..OHhcHhhOTTTTO.....',
  '..OHhHhhHOuTTuO.....',
  '...OHhcH.OTTSOO.....',
  '....OHh..OOSSOO.....',
  '.........OOlDDO.....',
  '.........OODDDDO....',
  '.........OODddDO....',
  '.........OOD.DDO....',
  '.........OOD.DDO....',
  '.........OOD.DDO....',
  '.........OOK.KKO....',
  '.........OOk.kkO....',
  '..........OO..OO....',
  '....................',
  '....................',
  '....................',
];

const BRILHINHO_RIGHT_1 = [
  '....................',
  '.....OOOHhHOO.......',
  '...OOHhcchHhHO......',
  '..OHhcHvvHhcHHO.....',
  '..OHhchHhHhhHSSO....',
  '.OHhcHhHhhHSSLSO....',
  '.OHhHhchHhSSSOO.....',
  '.OHhcHhhHhSGGGGGO...',
  '.OHhHhchHhSGwEGGO...',
  '.OHhcHhhHAsGGGGGO...',
  '.OHhHhchHhSSBSwwO...',
  '.OHhcHhhHhSSsRRO....',
  '.OHhHhchHhHSssO.....',
  '.OHhcHhhHhHOqO......',
  '..OHhHhchHhSLSO.....',
  '..OHhcHhhHhSSsO.....',
  '..OHhHhchOTtTTO.....',
  '..OHhcHhhOTTTTO.....',
  '..OHhHhhHOTTSOO.....',
  '...OHhcH.OOlDDO.....',
  '........OODDDDDO....',
  '.......OODd..dDOO...',
  '......OOD.....DDO...',
  '......OOK.....KKO...',
  '......OOk.....kkO...',
  '.......OO......OO...',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
];

const BRILHINHO_RIGHT_2 = [
  '....................',
  '.....OOOHhHOO.......',
  '...OOHhcchHhHO......',
  '..OHhcHvvHhcHHO.....',
  '..OHhchHhHhhHSSO....',
  '.OHhcHhHhhHSSLSO....',
  '.OHhHhchHhSSSOO.....',
  '.OHhcHhhHhSGGGGGO...',
  '.OHhHhchHhSGwEGGO...',
  '.OHhcHhhHAsGGGGGO...',
  '.OHhHhchHhSSBSwwO...',
  '.OHhcHhhHhSSsRRO....',
  '.OHhHhchHhHSssO.....',
  '.OHhcHhhHhHOqO......',
  '..OHhHhchHhSLSO.....',
  '..OHhcHhhHhSSsO.....',
  '..OHhHhchOTtTTO.....',
  '..OHhcHhhOTTTTO.....',
  '..OHhHhhHOTTSOO.....',
  '...OHhcH.OOlDDO.....',
  '.........OODDDDO....',
  '.........OODddDO....',
  '........OOD..DDO....',
  '........OOK..KKO....',
  '........OOk..kkO....',
  '.........OO...OO....',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
];

// ============================================================================
// VENTINHO — 20x32 (Estilo Stardew Valley 16-Bit, fiel à foto!)
// Cabelo cacheado curto escuro, óculos redondos escuros com reflexo azulado,
// bigode + cavanhaque + sorriso aberto, camiseta cinza chumbo, jeans e tênis claros.
// ============================================================================

const VENTINHO_DOWN_0 = [
  '.....OOOHhcHOO......',
  '...OOHhcHvvHhcOO....',
  '..OHhcHhhcHhhcHHO...',
  '..OHhHhcHhHhhcHHO...',
  '..OHhHSSSSSSSShHO...',
  '..OHhSLSSSSSSLhHO...',
  '..OHhSOOSSSSOOhHO...',
  '..OGGGGSGGGGSGGGO...',
  '.OsGgEwGSSSSGgEwGsO.',
  '.OsGGGGSSSSSSGGGGsO.',
  '..OsSBSSssssSSBSsO..',
  '..OsSmMMMMMMMMmSsO..',
  '...OmMSwwwwwwSMmO...',
  '...OmmSSsMMsSSmmO...',
  '....OmmMMMMMMmmO....',
  '.....OOqqSSqqOO.....',
  '...OOOTtTTTTtTOOO...',
  '..OOTtTTTTTTTTtTOO..',
  '..OOTTTTTTTTTTTTOO..',
  '..OOTuTTTTTTTTuTOO..',
  '..OOSOTTTTTTTTOsOO..',
  '..OOSOuTTTTTTuOsOO..',
  '.....OOOlDDlOOO.....',
  '.....OODDDDDDDO.....',
  '.....OODddddDDO.....',
  '.....OODDOODDOO.....',
  '.....OOD..DDOOO.....',
  '.....OOD..DDOOO.....',
  '.....OOK..KKOOO.....',
  '.....OOk..kkOOO.....',
  '......OO...OO.......',
  '....................',
];

const VENTINHO_DOWN_1 = [
  '....................',
  '.....OOOHhcHOO......',
  '...OOHhcHvvHhcOO....',
  '..OHhcHhhcHhhcHHO...',
  '..OHhHhcHhHhhcHHO...',
  '..OHhHSSSSSSSShHO...',
  '..OHhSLSSSSSSLhHO...',
  '..OHhSOOSSSSOOhHO...',
  '..OGGGGSGGGGSGGGO...',
  '.OsGgEwGSSSSGgEwGsO.',
  '.OsGGGGSSSSSSGGGGsO.',
  '..OsSBSSssssSSBSsO..',
  '..OsSmMMMMMMMMmSsO..',
  '...OmMSwwwwwwSMmO...',
  '...OmmSSsMMsSSmmO...',
  '....OmmMMMMMMmmO....',
  '.....OOqqSSqqOO.....',
  '...OOOTtTTTTtTOOO...',
  '..OOTtTTTTTTTTtTOO..',
  '..OOTTTTTTTTTTTTOO..',
  '..OOSOTTTTTTTTOsOO..',
  '.....OOOlDDlOOO.....',
  '.....OODDDDDDDO.....',
  '....OODd....dDOO....',
  '....OOD......DDO....',
  '....OOD......DDO....',
  '....OOK......DDO....',
  '....OOk......KKO....',
  '.....OO......kkO....',
  '..............OO....',
  '....................',
  '....................',
];

const VENTINHO_DOWN_2 = [
  '....................',
  '.....OOOHhcHOO......',
  '...OOHhcHvvHhcOO....',
  '..OHhcHhhcHhhcHHO...',
  '..OHhHhcHhHhhcHHO...',
  '..OHhHSSSSSSSShHO...',
  '..OHhSLSSSSSSLhHO...',
  '..OHhSOOSSSSOOhHO...',
  '..OGGGGSGGGGSGGGO...',
  '.OsGgEwGSSSSGgEwGsO.',
  '.OsGGGGSSSSSSGGGGsO.',
  '..OsSBSSssssSSBSsO..',
  '..OsSmMMMMMMMMmSsO..',
  '...OmMSwwwwwwSMmO...',
  '...OmmSSsMMsSSmmO...',
  '....OmmMMMMMMmmO....',
  '.....OOqqSSqqOO.....',
  '...OOOTtTTTTtTOOO...',
  '..OOTtTTTTTTTTtTOO..',
  '..OOTTTTTTTTTTTTOO..',
  '..OOSOTTTTTTTTOsOO..',
  '.....OOOlDDlOOO.....',
  '.....OODDDDDDDO.....',
  '....OODd....dDOO....',
  '....OOD......DDO....',
  '....OOD......DDO....',
  '....OOD......KKO....',
  '....OOK......kkO....',
  '....OOk......OO.....',
  '.....OO.............',
  '....................',
  '....................',
];

const VENTINHO_UP_0 = [
  '.....OOOHhcHOO......',
  '...OOHhcHvvHhcOO....',
  '..OHhcHhhcHhhcHHO...',
  '..OHhHhcHhHhhcHHO...',
  '..OHhcHhhcHhhcHHO...',
  '..OHhHhcHhHhhcHHO...',
  '..OHhcHhhcHhhcHHO...',
  '..OHhHhcHhHhhcHHO...',
  '...OHhHhhHhhHhHO....',
  '...OOHhHhhHhHHOO....',
  '....OOHHHHHHHOO.....',
  '.....OOssSSssOO.....',
  '.....OOqqSSqqOO.....',
  '...OOOTtTTTTtTOOO...',
  '..OOTtTTTTTTTTtTOO..',
  '..OOTTTTTTTTTTTTOO..',
  '..OOTTTTTTTTTTTTOO..',
  '..OOTuTTTTTTTTuTOO..',
  '..OOSOTTTTTTTTOsOO..',
  '..OOSOuTTTTTTuOsOO..',
  '.....OOOlDDlOOO.....',
  '.....OODDDDDDDO.....',
  '.....OODddddDDO.....',
  '.....OODDOODDOO.....',
  '.....OOD..DDOOO.....',
  '.....OOD..DDOOO.....',
  '.....OOK..KKOOO.....',
  '.....OOk..kkOOO.....',
  '......OO...OO.......',
  '....................',
  '....................',
  '....................',
];

const VENTINHO_UP_1 = [
  '....................',
  '.....OOOHhcHOO......',
  '...OOHhcHvvHhcOO....',
  '..OHhcHhhcHhhcHHO...',
  '..OHhHhcHhHhhcHHO...',
  '..OHhcHhhcHhhcHHO...',
  '..OHhHhcHhHhhcHHO...',
  '..OHhcHhhcHhhcHHO...',
  '...OHhHhhHhhHhHO....',
  '...OOHhHhhHhHHOO....',
  '....OOHHHHHHHOO.....',
  '.....OOssSSssOO.....',
  '...OOOTtTTTTtTOOO...',
  '..OOTtTTTTTTTTtTOO..',
  '..OOTTTTTTTTTTTTOO..',
  '..OOSOTTTTTTTTOsOO..',
  '.....OOOlDDlOOO.....',
  '.....OODDDDDDDO.....',
  '....OODd....dDOO....',
  '....OOD......DDO....',
  '....OOK......DDO....',
  '....OOk......KKO....',
  '.....OO......kkO....',
  '..............OO....',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
];

const VENTINHO_UP_2 = [
  '....................',
  '.....OOOHhcHOO......',
  '...OOHhcHvvHhcOO....',
  '..OHhcHhhcHhhcHHO...',
  '..OHhHhcHhHhhcHHO...',
  '..OHhcHhhcHhhcHHO...',
  '..OHhHhcHhHhhcHHO...',
  '..OHhcHhhcHhhcHHO...',
  '...OHhHhhHhhHhHO....',
  '...OOHhHhhHhHHOO....',
  '....OOHHHHHHHOO.....',
  '.....OOssSSssOO.....',
  '...OOOTtTTTTtTOOO...',
  '..OOTtTTTTTTTTtTOO..',
  '..OOTTTTTTTTTTTTOO..',
  '..OOSOTTTTTTTTOsOO..',
  '.....OOOlDDlOOO.....',
  '.....OODDDDDDDO.....',
  '....OODd....dDOO....',
  '....OOD......DDO....',
  '....OOD......KKO....',
  '....OOK......kkO....',
  '....OOk......OO.....',
  '.....OO.............',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
];

const VENTINHO_RIGHT_0 = [
  '.....OOOHhcHO.......',
  '...OOHhcHvvHhHO.....',
  '..OHhcHhhcHhhHHO....',
  '..OHhHhcHhHSSSSO....',
  '..OHhcHhHSSLSSSO....',
  '..OHhHhHSSSOOOO.....',
  '..OHhHsSGGGGGGGO....',
  '..OHhHsSGgEwGGGO....',
  '...OHhsSGGGGGGGO....',
  '...OHhSSSBSSSSO.....',
  '....OOsSSMMMMMO.....',
  '....OOsSMswwwMO.....',
  '.....OOmSSsMMMO.....',
  '......OmmMMMMO......',
  '.......OOqqqO.......',
  '.....OOOTtTTTOO.....',
  '....OOTtTTTTTTO.....',
  '....OOTTTTTTTTO.....',
  '....OOTuTTTTuTO.....',
  '....OOTTTTSSTOO.....',
  '.....OOOTTSSTOO.....',
  '......OOlDDDDO......',
  '......OODDDDDO......',
  '......OODddDDO......',
  '......OOD.DDOO......',
  '......OOD.DDOO......',
  '......OOK.KKOO......',
  '......OOk.kkOO......',
  '.......OO..OO.......',
  '....................',
  '....................',
  '....................',
];

const VENTINHO_RIGHT_1 = [
  '....................',
  '.....OOOHhcHO.......',
  '...OOHhcHvvHhHO.....',
  '..OHhcHhhcHhhHHO....',
  '..OHhHhcHhHSSSSO....',
  '..OHhcHhHSSLSSSO....',
  '..OHhHhHSSSOOOO.....',
  '..OHhHsSGGGGGGGO....',
  '..OHhHsSGgEwGGGO....',
  '...OHhsSGGGGGGGO....',
  '...OHhSSSBSSSSO.....',
  '....OOsSSMMMMMO.....',
  '....OOsSMswwwMO.....',
  '.....OOmSSsMMMO.....',
  '......OmmMMMMO......',
  '.......OOqqqO.......',
  '.....OOOTtTTTOO.....',
  '....OOTtTTTTTTO.....',
  '....OOTTTTSSTOO.....',
  '......OOlDDDDO......',
  '.....OODDDDDDDO.....',
  '....OODd....dDOO....',
  '...OOD.......DDO....',
  '...OOK.......KKO....',
  '...OOk.......kkO....',
  '....OO........OO....',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
];

const VENTINHO_RIGHT_2 = [
  '....................',
  '.....OOOHhcHO.......',
  '...OOHhcHvvHhHO.....',
  '..OHhcHhhcHhhHHO....',
  '..OHhHhcHhHSSSSO....',
  '..OHhcHhHSSLSSSO....',
  '..OHhHhHSSSOOOO.....',
  '..OHhHsSGGGGGGGO....',
  '..OHhHsSGgEwGGGO....',
  '...OHhsSGGGGGGGO....',
  '...OHhSSSBSSSSO.....',
  '....OOsSSMMMMMO.....',
  '....OOsSMswwwMO.....',
  '.....OOmSSsMMMO.....',
  '......OmmMMMMO......',
  '.......OOqqqO.......',
  '.....OOOTtTTTOO.....',
  '....OOTtTTTTTTO.....',
  '....OOTTTTSSTOO.....',
  '......OOlDDDDO......',
  '......OODDDDDO......',
  '.....OODd..dDO......',
  '.....OOK...KKO......',
  '.....OOk...kkO......',
  '......OO....OO......',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
];

// ============================================================================
// MINI CAPIVARA 16-BIT (18x16) & MACAQUINHO 16-BIT (18x18)
// ============================================================================

const CAPIVARA_R0 = [
  '..........OggO....',
  '.........OGgO.....',
  '........OyyYYO....',
  '........OYYYoO....',
  '.......OOoOOdO....',
  '...OOOOcLccCCCOO..',
  '..OcLccCCCCEECCCO.',
  '.OcCCCCCCCCCCBNNO.',
  '.OCCCCCCCCCCCBNnO.',
  '.OCCCCdCCCCdCNNO..',
  '.OCCddddddddddO...',
  '..OOsddO..OddO....',
  '...OOsO....OsO....',
  '...OOO.....OOO....',
  '..................',
  '..................',
];

const CAPIVARA_R1 = [
  '..................',
  '..........OggO....',
  '.........OGgO.....',
  '........OyyYYO....',
  '........OYYYoO....',
  '...OOOOcLccCCCOO..',
  '..OcLccCCCCEECCCO.',
  '.OcCCCCCCCCCCBNNO.',
  '.OCCCCCCCCCCCBNnO.',
  '.OCCCCdCCCCdCNNO..',
  '.OCCddddddddddO...',
  '..OOsO......OsO...',
  '..OOO........OO...',
  '..................',
  '..................',
  '..................',
];

const CAPIVARA_R2 = [
  '..........OggO....',
  '.........OGgO.....',
  '........OyyYYO....',
  '........OYYYoO....',
  '.......OOoOOdO....',
  '...OOOOcLccCCCOO..',
  '..OcLccCCCCEECCCO.',
  '.OcCCCCCCCCCCBNNO.',
  '.OCCCCCCCCCCCBNnO.',
  '.OCCCCdCCCCdCNNO..',
  '.OCCddddddddddO...',
  '...OOsdO..OdsO....',
  '....OOO....OO.....',
  '..................',
  '..................',
  '..................',
];

const MACAQUINHO_R0 = [
  '......OOOOOO......',
  '....OOMmMMmMOO....',
  '...OMmMFFMFFmMO...',
  '..OFMMLFFLFFMFO...',
  '..OfMFwEFwEFMfO...',
  '...OOFBFFFFBFOO...',
  '.OOO..OFffFO......',
  'O.mMOOMmMMmMO.....',
  'O..OOMMFFLFFMO....',
  'O..OOMMFFFFFMO....',
  '.OO..OMdddddMO....',
  '.....OMd...dMO....',
  '.....OsO...OsO....',
  '.....OOO...OOO....',
  '..................',
  '..................',
  '..................',
  '..................',
];

const MACAQUINHO_R1 = [
  '..................',
  '......OOOOOO......',
  '....OOMmMMmMOO....',
  '...OMmMFFMFFmMO...',
  '..OFMMLFFLFFMFO...',
  '..OfMFwEFwEFMfO...',
  'OOO..OFBFFFFBFOO..',
  'O.mM..OFffFO......',
  '.O.OOMmMMmMO......',
  '..OOMMFFLFFMO.....',
  '...OOMMFFFFFMO....',
  '....OMdd..ddMO....',
  '...OsO......OsO...',
  '...OOO......OOO...',
  '..................',
  '..................',
  '..................',
  '..................',
];

const MACAQUINHO_R2 = [
  '......OOOOOO......',
  '....OOMmMMmMOO....',
  '...OMmMFFMFFmMO...',
  '..OFMMLFFLFFMFO...',
  '..OfMFwEFwEFMfO...',
  '...OOFBFFFFBFOO...',
  '..OOO.OFffFO......',
  '.O.mMOMmMMmMO.....',
  '.O..OMMFFLFFMO....',
  '..OOOMMFFFFFMO....',
  '.....OMdddddMO....',
  '......OMd.dMO.....',
  '......OsO.OsO.....',
  '......OOO.OOO.....',
  '..................',
  '..................',
  '..................',
  '..................',
];

function buildHumanSet(frames, palette) {
  const mk = (m, flip = false) => renderSprite(m, palette, PIXEL_SCALE, flip);
  return {
    down: [mk(frames.down[0]), mk(frames.down[1]), mk(frames.down[2])],
    up: [mk(frames.up[0]), mk(frames.up[1]), mk(frames.up[2])],
    right: [mk(frames.right[0]), mk(frames.right[1]), mk(frames.right[2])],
    left: [mk(frames.right[0], true), mk(frames.right[1], true), mk(frames.right[2], true)],
  };
}

function buildPetSet(frames, palette) {
  const mk = (m, flip = false) => renderSprite(m, palette, PIXEL_SCALE, flip);
  return {
    right: [mk(frames[0]), mk(frames[1]), mk(frames[2])],
    left: [mk(frames[0], true), mk(frames[1], true), mk(frames[2], true)],
  };
}

// ============================================================================
// TILES 16-BIT ESTILO STARDEW VALLEY (32x32 com traços orgânicos e hue-shifting)
// ============================================================================

function makeTile(drawFn) {
  const c = createCanvas(32, 32);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  drawFn(ctx);
  return c;
}

function hashRng(seed, i) {
  return (((Math.sin(i * 127.1 + seed * 311.7) * 43758.5453) % 1) + 1) % 1;
}

/**
 * Grama 16-bit estilo Stardew Valley: traços horizontais/curvos suaves (não pontinhos),
 * múltiplos tons hue-shifted e florzinhas delicadas ocasionais.
 */
function drawStardewGrass(ctx, base, mid, dark, light, fl1, fl2, seed) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 32, 32);

  // Manchas suaves orgânicas de variação
  for (let i = 0; i < 9; i++) {
    const x = Math.floor(hashRng(seed, i * 3) * 13) * 2;
    const y = Math.floor(hashRng(seed, i * 3 + 1) * 14) * 2;
    const w = 4 + Math.floor(hashRng(seed, i * 3 + 2) * 3) * 2;
    ctx.fillStyle = i % 2 === 0 ? mid : light;
    ctx.fillRect(x, y, w, 2);
  }

  // Tufos de grama estilo Stardew (pequenos V e hastes finas)
  for (let i = 0; i < 5; i++) {
    const x = 2 + Math.floor(hashRng(seed + 40, i * 2) * 12) * 2;
    const y = 4 + Math.floor(hashRng(seed + 40, i * 2 + 1) * 12) * 2;
    ctx.fillStyle = dark;
    ctx.fillRect(x, y, 2, 4);
    ctx.fillRect(x + 4, y + 2, 2, 2);
    ctx.fillStyle = light;
    ctx.fillRect(x + 2, y + 2, 2, 2);
  }

  // Florzinhas silvestres sutis
  if (fl1 && seed % 2 === 0) {
    const fx = 6 + Math.floor(hashRng(seed, 91) * 9) * 2;
    const fy = 6 + Math.floor(hashRng(seed, 92) * 9) * 2;
    ctx.fillStyle = dark;
    ctx.fillRect(fx + 2, fy + 4, 2, 2);
    ctx.fillStyle = fl1;
    ctx.fillRect(fx, fy + 2, 6, 2);
    ctx.fillRect(fx + 2, fy, 2, 6);
    ctx.fillStyle = '#fff9d6';
    ctx.fillRect(fx + 2, fy + 2, 2, 2);
  }
  if (fl2 && seed % 3 === 1) {
    const fx = 4 + Math.floor(hashRng(seed, 97) * 10) * 2;
    const fy = 4 + Math.floor(hashRng(seed, 98) * 10) * 2;
    ctx.fillStyle = fl2;
    ctx.fillRect(fx, fy, 4, 2);
    ctx.fillRect(fx + 2, fy + 2, 2, 2);
  }
}

/**
 * Terra dourada-ocre clássica do Stardew Valley (como na foto de referência!)
 */
function drawStardewDirt(ctx, seed) {
  ctx.fillStyle = '#e5a638';
  ctx.fillRect(0, 0, 32, 32);

  // Textura quente de solo ocre com pequenos traços horizontais
  for (let i = 0; i < 12; i++) {
    const x = Math.floor(hashRng(seed, i * 3) * 14) * 2;
    const y = Math.floor(hashRng(seed, i * 3 + 1) * 15) * 2;
    const w = i % 3 === 0 ? 6 : 4;
    ctx.fillStyle = i % 2 === 0 ? '#d89529' : '#f0b94f';
    ctx.fillRect(x, y, w, 2);
  }

  // Pedrinha ocasional ou pequeno sulco (como na referência do Stardew!)
  if (seed % 3 === 0) {
    const px = 6 + Math.floor(hashRng(seed, 71) * 9) * 2;
    const py = 6 + Math.floor(hashRng(seed, 72) * 9) * 2;
    ctx.fillStyle = '#a86c1f';
    ctx.fillRect(px, py + 2, 6, 2);
    ctx.fillStyle = '#c49d74';
    ctx.fillRect(px, py, 6, 2);
    ctx.fillStyle = '#e3c7a1';
    ctx.fillRect(px + 2, py, 2, 2);
  } else if (seed % 3 === 2) {
    // pequeno tufinho de erva na terra
    const gx = 8 + Math.floor(hashRng(seed, 81) * 8) * 2;
    const gy = 8 + Math.floor(hashRng(seed, 82) * 8) * 2;
    ctx.fillStyle = '#5ea624';
    ctx.fillRect(gx, gy, 2, 4);
    ctx.fillStyle = '#8fd442';
    ctx.fillRect(gx + 2, gy + 2, 2, 2);
  }
}

function buildTiles() {
  const tiles = {};

  // Verão — grama verde vibrante Stardew
  tiles.grassSummer = [0, 1, 2].map((s) =>
    makeTile((ctx) => drawStardewGrass(ctx, '#6ec035', '#5ba828', '#3c7a1c', '#8ed94c', '#fff3a1', '#f79cb4', s + 1))
  );

  // Outono — âmbar dourado Stardew
  tiles.grassAutumn = [0, 1, 2].map((s) =>
    makeTile((ctx) => drawStardewGrass(ctx, '#d98f2b', '#c2791e', '#995714', '#f0ae46', '#e04f2b', '#ffe07d', s + 11))
  );

  // Inverno / Bosque — pinheiro aconchegante 16-bit
  tiles.grassWinter = [0, 1, 2].map((s) =>
    makeTile((ctx) => drawStardewGrass(ctx, '#478260', '#386b4e', '#264d39', '#61a178', '#e6f5ed', '#ffd87a', s + 21))
  );

  // Primavera / Mirante — verde primavera vibrante (igual à imagem de referência!)
  tiles.grassSpring = [0, 1, 2].map((s) =>
    makeTile((ctx) => drawStardewGrass(ctx, '#79c732', '#61ad24', '#408219', '#99e04c', '#ffb8d6', '#ffffff', s + 31))
  );

  // Terra dourada Stardew Valley (para caminhos/pátios)
  tiles.path = [0, 1, 2].map((s) => makeTile((ctx) => drawStardewDirt(ctx, s + 41)));

  // Areia dourada da praia
  tiles.sand = [0, 1].map((s) =>
    makeTile((ctx) => {
      ctx.fillStyle = '#f2ce7c';
      ctx.fillRect(0, 0, 32, 32);
      for (let i = 0; i < 12; i++) {
        const x = Math.floor(hashRng(s + 50, i * 2) * 14) * 2;
        const y = Math.floor(hashRng(s + 50, i * 2 + 1) * 15) * 2;
        ctx.fillStyle = i % 2 === 0 ? '#e3b862' : '#fce29f';
        ctx.fillRect(x, y, 4, 2);
      }
      if (s === 1) {
        // conchinha 16-bit
        ctx.fillStyle = '#c48f60';
        ctx.fillRect(10, 18, 6, 2);
        ctx.fillStyle = '#fff4e6';
        ctx.fillRect(10, 14, 6, 4);
        ctx.fillStyle = '#f29cb0';
        ctx.fillRect(12, 16, 2, 2);
      }
    })
  );

  // Tábuas de madeira (ponte & píer estilo Stardew)
  tiles.wood = makeTile((ctx) => {
    ctx.fillStyle = '#733f1b';
    ctx.fillRect(0, 0, 32, 32);
    for (let y = 0; y < 32; y += 8) {
      ctx.fillStyle = '#c47b3d';
      ctx.fillRect(0, y, 32, 6);
      ctx.fillStyle = '#db9451';
      ctx.fillRect(0, y, 32, 2);
      ctx.fillStyle = '#a35d27';
      ctx.fillRect(0, y + 4, 32, 2);
      // preguinhos e ranhura de tábua
      ctx.fillStyle = '#542a10';
      ctx.fillRect(4, y + 2, 2, 2);
      ctx.fillRect(26, y + 2, 2, 2);
      ctx.fillRect(15 + (y % 16 === 0 ? 2 : -4), y, 2, 6);
    }
  });

  // Pedras claras trabalhadas (Escadaria & Mirante)
  tiles.stone = makeTile((ctx) => {
    ctx.fillStyle = '#99826d';
    ctx.fillRect(0, 0, 32, 32);
    const slabs = [
      [1, 1, 14, 13],
      [17, 1, 14, 13],
      [1, 16, 10, 14],
      [13, 16, 18, 14],
    ];
    for (const [x, y, w, h] of slabs) {
      ctx.fillStyle = '#d9c6ad';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#ede0cc';
      ctx.fillRect(x, y, w, 3);
      ctx.fillStyle = '#baa388';
      ctx.fillRect(x, y + h - 2, w, 2);
    }
  });

  // Água 16-bit com 3 frames animados e brilho solar
  tiles.water = [0, 1, 2].map((f) =>
    makeTile((ctx) => {
      ctx.fillStyle = '#2e86b0';
      ctx.fillRect(0, 0, 32, 32);
      const off = f * 4;
      ctx.fillStyle = '#3e9cc4';
      ctx.fillRect((2 + off) % 24, 4, 10, 2);
      ctx.fillRect((14 - off + 24) % 24, 14, 12, 2);
      ctx.fillRect((6 + off) % 24, 24, 10, 2);
      ctx.fillStyle = '#7cd2e8';
      ctx.fillRect((4 + off) % 24, 4, 4, 2);
      ctx.fillRect((18 - off + 24) % 24, 14, 4, 2);
      ctx.fillStyle = '#ffe29c'; // reflexo quente
      ctx.fillRect((8 + off) % 26, 24, 4, 2);
    })
  );

  return tiles;
}

// ============================================================================
// ÁRVORES 16-BIT COM CLUSTERS DE FOLHAS (inspiradas diretamente na referência!)
// ============================================================================

function buildStardewTree(pal, blossom = null) {
  // pal: [outline, deepShadow, midDark, mid, bright, highlight]
  const c = createCanvas(84, 104);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  // Sombra dithered oval no chão
  ctx.fillStyle = 'rgba(36, 20, 14, 0.24)';
  for (let y = 84; y < 100; y += 2) {
    for (let x = 14; x < 70; x += 2) {
      const dx = (x - 42) / 26;
      const dy = (y - 92) / 8;
      if (dx * dx + dy * dy <= 1) {
        if ((x + y) % 4 === 0 || dx * dx + dy * dy <= 0.6) {
          ctx.fillRect(x, y, 2, 2);
        }
      }
    }
  }

  // Tronco texturizado com raízes (estilo carvalho Stardew Valley!)
  ctx.fillStyle = '#3b1e0e';
  ctx.fillRect(32, 56, 20, 36);
  ctx.fillRect(28, 84, 28, 8);
  ctx.fillStyle = '#733e1c';
  ctx.fillRect(34, 56, 16, 34);
  ctx.fillRect(30, 86, 24, 4);
  ctx.fillStyle = '#995729';
  ctx.fillRect(36, 58, 8, 30);
  ctx.fillStyle = '#ba7238';
  ctx.fillRect(37, 60, 4, 24);
  // Sombra da copa sobre o topo do tronco
  ctx.fillStyle = '#4a2611';
  ctx.fillRect(34, 56, 16, 8);

  // Clusters de folhas (camada por camada com recorte orgânico)
  const clusters = [
    [42, 42, 28],
    [24, 48, 17],
    [60, 48, 17],
    [30, 28, 20],
    [54, 28, 20],
    [42, 22, 20],
    [42, 54, 19],
  ];

  // Contorno externo
  ctx.fillStyle = pal[0];
  for (const [cx, cy, r] of clusters) {
    for (let y = -r - 2; y <= r + 2; y += 2) {
      for (let x = -r - 2; x <= r + 2; x += 2) {
        if (x * x + y * y <= (r + 2) * (r + 2)) {
          ctx.fillRect(cx + x, cy + y, 2, 2);
        }
      }
    }
  }

  // Base escura + midtone
  for (const [cx, cy, r] of clusters) {
    for (let y = -r; y <= r; y += 2) {
      for (let x = -r; x <= r; x += 2) {
        if (x * x + y * y <= r * r) {
          const px = cx + x;
          const py = cy + y;
          // Iluminação vinda de cima-esquerda (hue-shifted!)
          const shade = (py - 12) / 56 + (px - 36) / 140;
          const noise = Math.sin(px * 0.45 + py * 0.7) * 0.14;
          const v = shade + noise;
          if (v > 0.72) ctx.fillStyle = pal[1];
          else if (v > 0.48) ctx.fillStyle = pal[2];
          else if (v > 0.25) ctx.fillStyle = pal[3];
          else if (v > 0.08) ctx.fillStyle = pal[4];
          else ctx.fillStyle = pal[5];
          ctx.fillRect(px, py, 2, 2);
        }
      }
    }
  }

  // Folhinhas destacadas em mini-clusters (assinatura Stardew Valley!)
  const tufts = [
    [28, 18], [40, 14], [52, 20], [22, 32], [36, 28], [48, 30], [58, 34],
    [26, 44], [40, 42], [54, 46], [34, 52], [48, 54],
  ];
  for (const [tx, ty] of tufts) {
    ctx.fillStyle = pal[1];
    ctx.fillRect(tx, ty + 4, 8, 2);
    ctx.fillStyle = ty < 34 ? pal[5] : pal[4];
    ctx.fillRect(tx, ty, 6, 4);
    ctx.fillStyle = pal[3];
    ctx.fillRect(tx + 4, ty + 2, 4, 2);
  }

  if (blossom) {
    ctx.fillStyle = blossom;
    const pts = [[24, 26], [36, 18], [50, 22], [20, 42], [34, 38], [56, 38], [44, 50], [28, 52]];
    for (const [px, py] of pts) {
      ctx.fillRect(px, py, 4, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px + 1, py + 1, 2, 2);
      ctx.fillStyle = blossom;
    }
  }

  return c;
}

function buildStardewPine() {
  const c = createCanvas(72, 98);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(30, 20, 16, 0.25)';
  ctx.fillRect(16, 84, 40, 10);

  // Tronco
  ctx.fillStyle = '#3b1e0e';
  ctx.fillRect(28, 68, 16, 22);
  ctx.fillStyle = '#7a4421';
  ctx.fillRect(30, 68, 12, 20);
  ctx.fillStyle = '#a36132';
  ctx.fillRect(32, 70, 4, 16);

  // 4 camadas ricas de pinheiro 16-bit
  const tiers = [
    { topY: 6, w: 30, h: 24 },
    { topY: 22, w: 44, h: 24 },
    { topY: 38, w: 54, h: 24 },
    { topY: 54, w: 62, h: 22 },
  ];
  for (const t of tiers) {
    for (let row = 0; row < t.h; row += 2) {
      const rw = Math.max(4, Math.floor(((row + 2) / t.h) * (t.w / 2)) * 2 + 4);
      const x = Math.floor((72 - rw) / 2);
      ctx.fillStyle = '#122b24';
      ctx.fillRect(x - 2, t.topY + row, rw + 4, 2);
      ctx.fillStyle = row > t.h - 6 ? '#1b473b' : '#286653';
      ctx.fillRect(x, t.topY + row, rw, 2);
      ctx.fillStyle = '#3e8c6e';
      ctx.fillRect(x + 2, t.topY + row, Math.max(2, Math.floor(rw * 0.55)), 2);
      if (row < t.h - 6) {
        ctx.fillStyle = '#62b386';
        ctx.fillRect(x + 4, t.topY + row, Math.max(2, Math.floor(rw * 0.25)), 2);
      }
    }
  }
  return c;
}

function buildStardewPalm() {
  const c = createCanvas(80, 96);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(40, 26, 16, 0.22)';
  ctx.fillRect(26, 82, 32, 8);

  // Tronco segmentado curvo 16-bit
  for (let i = 0; i < 26; i++) {
    const x = 38 - Math.floor(Math.sin(i * 0.12) * 8);
    const y = 84 - i * 2;
    ctx.fillStyle = '#472512';
    ctx.fillRect(x - 2, y, 12, 2);
    ctx.fillStyle = i % 3 === 0 ? '#8c5328' : '#b5743c';
    ctx.fillRect(x, y, 8, 2);
    ctx.fillStyle = '#d99857';
    ctx.fillRect(x, y, 3, 2);
  }

  // Folhas de palmeira exuberantes
  const frond = (dx, dy) => {
    for (let i = 0; i < 14; i++) {
      const x = 32 + Math.round(dx * i * 2.4);
      const y = 30 + Math.round(dy * i * 1.4 + i * i * 0.14);
      ctx.fillStyle = '#1d4d21';
      ctx.fillRect(x - 1, y - 1, 8, 6);
      ctx.fillStyle = i < 7 ? '#5cb832' : '#3d9129';
      ctx.fillRect(x, y, 6, 4);
      ctx.fillStyle = '#92de4e';
      ctx.fillRect(x, y, 4, 2);
    }
  };
  frond(-1.1, -0.45);
  frond(1.1, -0.45);
  frond(-0.85, 0.35);
  frond(0.85, 0.35);
  frond(-0.35, -0.95);
  frond(0.45, -0.9);

  // Cocos 16-bit
  ctx.fillStyle = '#472410';
  ctx.fillRect(29, 31, 10, 6);
  ctx.fillStyle = '#7d4623';
  ctx.fillRect(30, 32, 4, 4);
  ctx.fillRect(35, 33, 4, 4);
  return c;
}

// ============================================================================
// PROPS ICÔNICOS DE STARDEW VALLEY (cercas, poço, toco, barril, arbustos, lamp)
// ============================================================================

function buildLampPost() {
  const c = createCanvas(26, 58);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(30, 18, 12, 0.25)';
  ctx.fillRect(6, 50, 14, 5);
  // Poste de madeira escura + ferro forjado
  ctx.fillStyle = '#331c10';
  ctx.fillRect(9, 14, 8, 38);
  ctx.fillStyle = '#7a4522';
  ctx.fillRect(11, 16, 4, 34);
  ctx.fillStyle = '#a86734';
  ctx.fillRect(11, 16, 2, 32);
  // Lampião
  ctx.fillStyle = '#2d232b';
  ctx.fillRect(5, 6, 16, 6);
  ctx.fillRect(7, 4, 12, 4);
  ctx.fillRect(6, 20, 14, 4);
  ctx.fillStyle = '#ffdf78';
  ctx.fillRect(7, 12, 12, 8);
  ctx.fillStyle = '#fff9d6';
  ctx.fillRect(9, 14, 8, 4);
  return c;
}

function buildWell() {
  // Poço de pedra com telhadinho de madeira igual à imagem de referência!
  const c = createCanvas(76, 86);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(36, 20, 14, 0.28)';
  ctx.fillRect(8, 70, 60, 12);

  // Base circular de pedrinhas empilhadas
  ctx.fillStyle = '#3b2c2a';
  ctx.fillRect(10, 44, 56, 32);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 5; col++) {
      const sx = 12 + col * 10 + (row % 2) * 3;
      const sy = 46 + row * 7;
      if (sx + 8 > 64) continue;
      ctx.fillStyle = (row + col) % 2 === 0 ? '#9e8b82' : '#826e66';
      ctx.fillRect(sx, sy, 9, 6);
      ctx.fillStyle = '#bfa99f';
      ctx.fillRect(sx, sy, 8, 2);
    }
  }
  // Água dentro do poço
  ctx.fillStyle = '#2b5878';
  ctx.fillRect(18, 46, 40, 8);
  ctx.fillStyle = '#539ec4';
  ctx.fillRect(22, 48, 30, 4);

  // Colunas de madeira e corda
  ctx.fillStyle = '#47220d';
  ctx.fillRect(12, 22, 6, 30);
  ctx.fillRect(58, 22, 6, 30);
  ctx.fillStyle = '#9c5625';
  ctx.fillRect(13, 24, 4, 26);
  ctx.fillRect(59, 24, 4, 26);
  ctx.fillStyle = '#d99c52';
  ctx.fillRect(37, 24, 2, 24);

  // Telhadinho de telhas marrom-terracota (igual ao poço da referência!)
  ctx.fillStyle = '#401c0d';
  ctx.fillRect(6, 4, 64, 24);
  for (let r = 0; r < 3; r++) {
    for (let col = 0; col < 8; col++) {
      ctx.fillStyle = r === 0 ? '#c46537' : r === 1 ? '#a34a24' : '#853719';
      ctx.fillRect(8 + col * 7.5, 6 + r * 7, 6, 6);
      ctx.fillStyle = '#e08955';
      ctx.fillRect(8 + col * 7.5, 6 + r * 7, 5, 2);
    }
  }
  return c;
}

function buildStump() {
  const c = createCanvas(44, 38);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = 'rgba(35, 20, 12, 0.26)';
  ctx.fillRect(4, 26, 36, 10);
  ctx.fillStyle = '#3d200f';
  ctx.fillRect(8, 10, 28, 22);
  ctx.fillRect(4, 24, 36, 8);
  ctx.fillStyle = '#874f24';
  ctx.fillRect(10, 14, 24, 16);
  ctx.fillStyle = '#a86934';
  ctx.fillRect(12, 16, 10, 12);
  // Topo cortado claro com anéis
  ctx.fillStyle = '#e3b26d';
  ctx.fillRect(10, 8, 24, 8);
  ctx.fillStyle = '#c48d49';
  ctx.fillRect(14, 10, 16, 4);
  ctx.fillStyle = '#f5d296';
  ctx.fillRect(18, 11, 8, 2);
  return c;
}

function buildHedge() {
  // Cerca viva florida igual à da foto do Stardew Valley!
  const c = createCanvas(36, 36);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = 'rgba(28, 18, 12, 0.24)';
  ctx.fillRect(2, 28, 32, 6);
  ctx.fillStyle = '#173818';
  ctx.fillRect(2, 4, 32, 26);
  ctx.fillStyle = '#2d7a24';
  ctx.fillRect(4, 6, 28, 22);
  ctx.fillStyle = '#4eb02e';
  ctx.fillRect(6, 6, 24, 14);
  ctx.fillStyle = '#82d945';
  ctx.fillRect(8, 8, 10, 6);
  ctx.fillRect(20, 10, 8, 4);
  // Florzinhas rosas/brancas
  const fl = [[8, 14], [22, 10], [16, 20], [26, 20]];
  for (const [fx, fy] of fl) {
    ctx.fillStyle = '#ff9ec4';
    ctx.fillRect(fx, fy, 4, 4);
    ctx.fillStyle = '#fff5d6';
    ctx.fillRect(fx + 1, fy + 1, 2, 2);
  }
  return c;
}

function buildFencePost() {
  const c = createCanvas(32, 36);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = 'rgba(35, 20, 12, 0.25)';
  ctx.fillRect(2, 28, 28, 6);
  // Travessa horizontal
  ctx.fillStyle = '#47210d';
  ctx.fillRect(0, 14, 32, 8);
  ctx.fillStyle = '#b56a31';
  ctx.fillRect(0, 16, 32, 4);
  ctx.fillStyle = '#db904b';
  ctx.fillRect(0, 16, 32, 2);
  // Poste vertical central
  ctx.fillStyle = '#47210d';
  ctx.fillRect(10, 4, 12, 28);
  ctx.fillStyle = '#9c5524';
  ctx.fillRect(12, 6, 8, 24);
  ctx.fillStyle = '#cf8442';
  ctx.fillRect(12, 6, 4, 22);
  ctx.fillStyle = '#edb068';
  ctx.fillRect(12, 6, 6, 3);
  return c;
}

function buildCrate() {
  // Caixa de entregas clássica do Stardew Valley (shipping bin!)
  const c = createCanvas(44, 38);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = 'rgba(35, 20, 12, 0.26)';
  ctx.fillRect(4, 30, 36, 6);
  ctx.fillStyle = '#45200c';
  ctx.fillRect(4, 6, 36, 26);
  ctx.fillStyle = '#b86c30';
  ctx.fillRect(6, 8, 32, 22);
  // Tampa
  ctx.fillStyle = '#db914b';
  ctx.fillRect(6, 8, 32, 7);
  ctx.fillStyle = '#6e3714';
  ctx.fillRect(6, 15, 32, 2);
  // Fecho metálico
  ctx.fillStyle = '#5c555c';
  ctx.fillRect(19, 13, 6, 6);
  ctx.fillStyle = '#c4bec4';
  ctx.fillRect(20, 14, 4, 2);
  return c;
}

const CHAR_ANIM_SETS = {
  brilhinhoDown: [
    'assets/anim_brilhinho_down_0.png',
    'assets/anim_brilhinho_down_1.png',
    'assets/anim_brilhinho_down_2.png',
    'assets/anim_brilhinho_down_3.png',
  ],
  brilhinhoUp: [
    'assets/anim_brilhinho_up_0.png',
    'assets/anim_brilhinho_up_1.png',
    'assets/anim_brilhinho_up_2.png',
    'assets/anim_brilhinho_up_3.png',
  ],
  brilhinhoRight: [
    'assets/anim_brilhinho_right_0.png',
    'assets/anim_brilhinho_right_1.png',
    'assets/anim_brilhinho_right_2.png',
    'assets/anim_brilhinho_right_3.png',
  ],
  ventinhoDown: [
    'assets/anim_ventinho_down_0.png',
    'assets/anim_ventinho_down_1.png',
    'assets/anim_ventinho_down_2.png',
    'assets/anim_ventinho_down_3.png',
  ],
  ventinhoUp: [
    'assets/anim_ventinho_up_0.png',
    'assets/anim_ventinho_up_1.png',
    'assets/anim_ventinho_up_2.png',
    'assets/anim_ventinho_up_3.png',
  ],
  ventinhoRight: [
    'assets/anim_ventinho_right_0.png',
    'assets/anim_ventinho_right_1.png',
    'assets/anim_ventinho_right_2.png',
    'assets/anim_ventinho_right_3.png',
  ],
  capivaraRight: [
    'assets/anim_capivara_right_0.png',
    'assets/anim_capivara_right_1.png',
    'assets/anim_capivara_right_2.png',
    'assets/anim_capivara_right_3.png',
  ],
  macaquinhoLeft: [
    'assets/anim_macaquinho_left_0.png',
    'assets/anim_macaquinho_left_1.png',
    'assets/anim_macaquinho_left_2.png',
    'assets/anim_macaquinho_left_3.png',
  ],
};

function frameToCanvas(img, flipX = false) {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  if (flipX) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(img, 0, 0, w, h);
  ctx.restore();
  return c;
}

function buildAnimFrames(imgs, flipX = false) {
  return imgs.map((img) => frameToCanvas(img, flipX));
}

export function loadHighResCharacterSprites(bank, onReady) {
  const entries = Object.entries(CHAR_ANIM_SETS);
  const loaded = {};
  let remaining = 0;
  for (const [key, urls] of entries) {
    loaded[key] = new Array(urls.length).fill(null);
    remaining += urls.length;
  }

  const allReady = (arr) => Array.isArray(arr) && arr.length > 0 && arr.every(Boolean);

  const finish = () => {
    if (allReady(loaded.brilhinhoDown) && allReady(loaded.brilhinhoUp) && allReady(loaded.brilhinhoRight)) {
      bank.brilhinho = {
        down: buildAnimFrames(loaded.brilhinhoDown, false),
        up: buildAnimFrames(loaded.brilhinhoUp, false),
        right: buildAnimFrames(loaded.brilhinhoRight, false),
        left: buildAnimFrames(loaded.brilhinhoRight, true),
      };
    }
    if (allReady(loaded.ventinhoDown) && allReady(loaded.ventinhoUp) && allReady(loaded.ventinhoRight)) {
      bank.ventinho = {
        down: buildAnimFrames(loaded.ventinhoDown, false),
        up: buildAnimFrames(loaded.ventinhoUp, false),
        right: buildAnimFrames(loaded.ventinhoRight, false),
        left: buildAnimFrames(loaded.ventinhoRight, true),
      };
    }
    if (allReady(loaded.capivaraRight)) {
      bank.capivara = {
        right: buildAnimFrames(loaded.capivaraRight, false),
        left: buildAnimFrames(loaded.capivaraRight, true),
      };
    }
    if (allReady(loaded.macaquinhoLeft)) {
      bank.macaquinho = {
        left: buildAnimFrames(loaded.macaquinhoLeft, false),
        right: buildAnimFrames(loaded.macaquinhoLeft, true),
      };
    }
    bank.highResReady = true;
    onReady?.(bank);
  };

  for (const [key, urls] of entries) {
    urls.forEach((url, idx) => {
      const img = new Image();
      img.onload = () => {
        loaded[key][idx] = img;
        remaining--;
        if (remaining === 0) finish();
      };
      img.onerror = () => {
        remaining--;
        if (remaining === 0) finish();
      };
      img.src = url;
    });
  }
}

export function createSpriteBank(onHighResReady) {
  const bank = {
    highResReady: false,
    brilhinho: buildHumanSet(
      {
        down: [BRILHINHO_DOWN_0, BRILHINHO_DOWN_1, BRILHINHO_DOWN_2],
        up: [BRILHINHO_UP_0, BRILHINHO_UP_1, BRILHINHO_UP_2],
        right: [BRILHINHO_RIGHT_0, BRILHINHO_RIGHT_1, BRILHINHO_RIGHT_2],
      },
      BRILHINHO_PAL
    ),
    ventinho: buildHumanSet(
      {
        down: [VENTINHO_DOWN_0, VENTINHO_DOWN_1, VENTINHO_DOWN_2],
        up: [VENTINHO_UP_0, VENTINHO_UP_1, VENTINHO_UP_2],
        right: [VENTINHO_RIGHT_0, VENTINHO_RIGHT_1, VENTINHO_RIGHT_2],
      },
      VENTINHO_PAL
    ),
    capivara: buildPetSet([CAPIVARA_R0, CAPIVARA_R1, CAPIVARA_R2], CAPIVARA_PAL),
    macaquinho: buildPetSet([MACAQUINHO_R0, MACAQUINHO_R1, MACAQUINHO_R2], MACAQUINHO_PAL),
    tiles: buildTiles(),
    props: {
      // Árvores 16-bit com 6 tons hue-shifted (igual ao carvalho e cerejeira do Stardew!)
      treeSummer: buildStardewTree(['#122e19', '#1c5424', '#2c7d28', '#4ca62e', '#76cc38', '#a8eb4b']),
      treeAutumn: buildStardewTree(['#451711', '#822319', '#b83c1f', '#e06724', '#f29b2e', '#ffd45c']),
      treeSpring: buildStardewTree(['#591f42', '#943568', '#c45890', '#e882b5', '#fcaed6', '#ffe0f2'], '#ffffff'),
      treePine: buildStardewPine(),
      treePalm: buildStardewPalm(),
      lamp: buildLampPost(),
      well: buildWell(),
      stump: buildStump(),
      hedge: buildHedge(),
      fence: buildFencePost(),
      crate: buildCrate(),
    },
  };
  loadHighResCharacterSprites(bank, onHighResReady);
  return bank;
}
