/**
 * sprites.js — Pixel art feito à mão em canvas offscreen para "Nosso 2026"
 * Personagens: Brilhinho, Ventinho, Mini Capivara e Macaquinho + cenário pôr do sol.
 */

export const PIXEL_SCALE = 3;

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/**
 * Converte uma matriz de strings + paleta em um canvas pixel-perfect escalado.
 */
function renderSprite(rows, palette, scale = PIXEL_SCALE, flipX = false) {
  const h = rows.length;
  const w = rows[0].length;
  const c = createCanvas(w * scale, h * scale);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      const drawX = flipX ? (w - 1 - x) * scale : x * scale;
      ctx.fillRect(drawX, y * scale, scale, scale);
    }
  }
  return c;
}

// ============================================================================
// PALETAS DOS PERSONAGENS (baseadas na foto de Ventinho & Brilhinho)
// ============================================================================

const BRILHINHO_PALETTE = {
  '.': null,
  'O': '#23171b', // contorno quente
  'H': '#1c1413', // cabelo cacheado escuro
  'h': '#362623', // brilho dos cachos
  'c': '#4f3833', // luz quente nos cachos
  'S': '#f3cfb7', // pele clara quente
  's': '#dba98e', // sombra da pele
  'B': '#ec9e92', // bochecha rosada
  'E': '#24181d', // olhos
  'G': '#e9f2fa', // armação transparente dos óculos
  'g': '#bfd4ea', // reflexo dos óculos
  'A': '#f4c860', // brinco dourado
  'T': '#6d3b28', // blusa marrom chocolate/terracota
  't': '#8c4f37', // brilho da blusa
  'D': '#4e6785', // calça/saia jeans clara
  'd': '#384c66', // sombra do jeans
  'K': '#3c2a26', // botinha/tênis escuro
  'w': '#f7ede2', // sola/detalhe claro
};

const VENTINHO_PALETTE = {
  '.': null,
  'O': '#23171b', // contorno quente
  'H': '#201816', // cabelo cacheado curto
  'h': '#3a2c27', // brilho dos cachos
  'c': '#523e37', // detalhe dos cachos
  'S': '#e8be9c', // pele quente
  's': '#ca9a76', // sombra da pele
  'B': '#da977d', // bochecha suave
  'E': '#1f161a', // olhos
  'G': '#2c2730', // armação escura dos óculos
  'g': '#9dc5ef', // reflexo azulado na lente
  'M': '#2c201b', // bigode e cavanhaque
  'T': '#2f3037', // camiseta cinza chumbo/preta
  't': '#464852', // brilho da camiseta
  'D': '#3e526e', // calça jeans
  'd': '#2b3a50', // sombra da calça
  'K': '#e8dfd1', // tênis claro
  'k': '#b8ab9a', // sombra do tênis
};

const CAPIVARA_PALETTE = {
  '.': null,
  'O': '#291a14', // contorno
  'C': '#a87448', // pelo caramelo capivara
  'c': '#c69262', // brilho no dorso
  'd': '#7d5230', // sombra / barriga
  'N': '#5a3820', // focinho escuro
  'E': '#221510', // olhinho zen
  'B': '#e39686', // bochechinha
  'Y': '#f5922f', // tangerina na cabeça!
  'y': '#ffbe5c', // brilho tangerina
  'L': '#58a64d', // folhinha da tangerina
};

const MACAQUINHO_PALETTE = {
  '.': null,
  'O': '#261712', // contorno
  'M': '#8a5233', // pelo castanho
  'm': '#ad6d47', // brilho
  'd': '#613720', // sombra
  'F': '#e9c298', // rostinho e barriguinha
  'f': '#cfa074', // sombra rosto
  'E': '#1e130f', // olhinho brilhante
  'w': '#fff8f0', // brilho do olho
  'B': '#e89687', // bochechinha
};

// ============================================================================
// MATRIZES DE SPRITES — BRILHINHO (16x22)
// ============================================================================

const BRILHINHO_DOWN_IDLE = [
  '....OHHHhHHO....',
  '...OHhHhhHHhO...',
  '..OHhHhhhhHhHO..',
  '..OHHSSSSSShHO..',
  '.OHhSSsSSsSShHO.',
  '.OHGGgSGGgSGhHO.',
  '.OHGESEGGESGhHO.',
  '.OHAGGSSSSGGAHO.',
  '.OHhSBSSSSBShHO.',
  '.OHhHSSssSSHhHO.',
  '.OHhHHsSSsHHhHO.',
  '..OHhOTttTOhHO..',
  '..OHhOTTTTOhHO..',
  '..OHOOTttTOOHO..',
  '..O.OSOTTOsO.O..',
  '....OODDDDOO....',
  '....OODddDOO....',
  '....OODODDOO....',
  '....OOD.DDOO....',
  '....OOK.KKOO....',
  '....Oww.wwOO....',
  '................',
];

const BRILHINHO_DOWN_W1 = [
  '................',
  '....OHHHhHHO....',
  '...OHhHhhHHhO...',
  '..OHhHhhhhHhHO..',
  '..OHHSSSSSShHO..',
  '.OHhSSsSSsSShHO.',
  '.OHGGgSGGgSGhHO.',
  '.OHGESEGGESGhHO.',
  '.OHAGGSSSSGGAHO.',
  '.OHhSBSSSSBShHO.',
  '.OHhHSSssSSHhHO.',
  '.OHhHHsSSsHHhHO.',
  '..OHhOTttTOhHO..',
  '..OHhOTTTTOhHO..',
  '..O.OSOTTOsO.O..',
  '....OODDDDOO....',
  '....OODddDOO....',
  '...OOD..DDOO....',
  '...OOK..DDOO....',
  '...Oww..KKOO....',
  '........wwOO....',
  '................',
];

const BRILHINHO_DOWN_W2 = [
  '................',
  '....OHHHhHHO....',
  '...OHhHhhHHhO...',
  '..OHhHhhhhHhHO..',
  '..OHHSSSSSShHO..',
  '.OHhSSsSSsSShHO.',
  '.OHGGgSGGgSGhHO.',
  '.OHGESEGGESGhHO.',
  '.OHAGGSSSSGGAHO.',
  '.OHhSBSSSSBShHO.',
  '.OHhHSSssSSHhHO.',
  '.OHhHHsSSsHHhHO.',
  '..OHhOTttTOhHO..',
  '..OHhOTTTTOhHO..',
  '..O.OSOTTOsO.O..',
  '....OODDDDOO....',
  '....OODddDOO....',
  '....OOD..DDOO...',
  '....OOD..KKOO...',
  '....OOK..wwOO...',
  '....Oww.........',
  '................',
];

const BRILHINHO_UP_IDLE = [
  '....OHHHhHHO....',
  '...OHhHhhHHhO...',
  '..OHhHhcchHhHO..',
  '..OHhHHhhHHhHO..',
  '.OHhHhhHHhhHhHO.',
  '.OHhHHhchHHhHHO.',
  '.OHHhhHHHHhhHHO.',
  '.OHhHHhchHHhHHO.',
  '.OHhHhhHHhhHhHO.',
  '.OHHhhHHHHhhHHO.',
  '.OHhHhhHHhhHhHO.',
  '..OHhHHhhHHhHO..',
  '..OHhOTTTTOhHO..',
  '..OHhOTttTOhHO..',
  '...O.OTTTTO.O...',
  '....OODDDDOO....',
  '....OODddDOO....',
  '....OODODDOO....',
  '....OOD.DDOO....',
  '....OOK.KKOO....',
  '....Oww.wwOO....',
  '................',
];

const BRILHINHO_UP_W1 = [
  '................',
  '....OHHHhHHO....',
  '...OHhHhhHHhO...',
  '..OHhHhcchHhHO..',
  '..OHhHHhhHHhHO..',
  '.OHhHhhHHhhHhHO.',
  '.OHhHHhchHHhHHO.',
  '.OHHhhHHHHhhHHO.',
  '.OHhHHhchHHhHHO.',
  '.OHhHhhHHhhHhHO.',
  '.OHHhhHHHHhhHHO.',
  '..OHhHHhhHHhHO..',
  '..OHhOTTTTOhHO..',
  '..OHhOTttTOhHO..',
  '....OODDDDOO....',
  '....OODddDOO....',
  '...OOD..DDOO....',
  '...OOK..DDOO....',
  '...Oww..KKOO....',
  '........wwOO....',
  '................',
  '................',
];

const BRILHINHO_UP_W2 = [
  '................',
  '....OHHHhHHO....',
  '...OHhHhhHHhO...',
  '..OHhHhcchHhHO..',
  '..OHhHHhhHHhHO..',
  '.OHhHhhHHhhHhHO.',
  '.OHhHHhchHHhHHO.',
  '.OHHhhHHHHhhHHO.',
  '.OHhHHhchHHhHHO.',
  '.OHhHhhHHhhHhHO.',
  '.OHHhhHHHHhhHHO.',
  '..OHhHHhhHHhHO..',
  '..OHhOTTTTOhHO..',
  '..OHhOTttTOhHO..',
  '....OODDDDOO....',
  '....OODddDOO....',
  '....OOD..DDOO...',
  '....OOD..KKOO...',
  '....OOK..wwOO...',
  '....Oww.........',
  '................',
  '................',
];

const BRILHINHO_RIGHT_IDLE = [
  '....OHHHhHO.....',
  '...OHhHhhHHO....',
  '..OHhHhchHHhO...',
  '..OHhHhhSSSSO...',
  '.OHhHhhSSSSsO...',
  '.OHhHhhSSGGgO...',
  '.OHhHhhSGESGO...',
  '.OHhHhhASGGGO...',
  '.OHhHhhSSSBsO...',
  '.OHhHhhHSSsO....',
  '.OHhHhhHsSO.....',
  '..OHhHhOTtTO....',
  '..OHhHhOTtTO....',
  '..OHhHOTTTTO....',
  '...OO.OOTSOO....',
  '.....OODDDDO....',
  '.....OODddDO....',
  '.....OOD.DDO....',
  '.....OOD.DDO....',
  '.....OOK.KKO....',
  '.....Oww.wwO....',
  '................',
];

const BRILHINHO_RIGHT_W1 = [
  '................',
  '....OHHHhHO.....',
  '...OHhHhhHHO....',
  '..OHhHhchHHhO...',
  '..OHhHhhSSSSO...',
  '.OHhHhhSSSSsO...',
  '.OHhHhhSSGGgO...',
  '.OHhHhhSGESGO...',
  '.OHhHhhASGGGO...',
  '.OHhHhhSSSBsO...',
  '.OHhHhhHSSsO....',
  '..OHhHhOTtTO....',
  '..OHhHhOTtTO....',
  '..OHhHOTTSOO....',
  '.....OODDDDO....',
  '....OOD..DDOO...',
  '....OOD...DDO...',
  '...OOK....KKO...',
  '...Oww....wwO...',
  '................',
  '................',
  '................',
];

const BRILHINHO_RIGHT_W2 = [
  '................',
  '....OHHHhHO.....',
  '...OHhHhhHHO....',
  '..OHhHhchHHhO...',
  '..OHhHhhSSSSO...',
  '.OHhHhhSSSSsO...',
  '.OHhHhhSSGGgO...',
  '.OHhHhhSGESGO...',
  '.OHhHhhASGGGO...',
  '.OHhHhhSSSBsO...',
  '.OHhHhhHSSsO....',
  '..OHhHhOTtTO....',
  '..OHhHhOTtTO....',
  '..OHhHOTTSOO....',
  '.....OODDDDO....',
  '.....OODddDO....',
  '.....OOD.DDO....',
  '.....OOK.KKO....',
  '.....Oww.wwO....',
  '................',
  '................',
  '................',
];

// ============================================================================
// MATRIZES DE SPRITES — VENTINHO (16x22)
// ============================================================================

const VENTINHO_DOWN_IDLE = [
  '....OHhHHhHO....',
  '...OHhHchHhHO...',
  '..OHhHhhhhHhHO..',
  '..OHHSSSSSSHHO..',
  '..OHSSSSSSSSHO..',
  '..OGGGSGGGSGGO..',
  '..OGgESGGgESGO..',
  '..OGGGSSSSGGGO..',
  '...OSBSMMSBSO...',
  '...OSSMssMSSO...',
  '....OSSMMSsO....',
  '...OOTTTTTTOO...',
  '..OOTtTTTTtTOO..',
  '..OOTTTTTTTTOO..',
  '..OOSOTTTTOsOO..',
  '....OODDDDOO....',
  '....OODddDOO....',
  '....OODODDOO....',
  '....OOD.DDOO....',
  '....OOK.KKOO....',
  '....Okk.kkOO....',
  '................',
];

const VENTINHO_DOWN_W1 = [
  '................',
  '....OHhHHhHO....',
  '...OHhHchHhHO...',
  '..OHhHhhhhHhHO..',
  '..OHHSSSSSSHHO..',
  '..OHSSSSSSSSHO..',
  '..OGGGSGGGSGGO..',
  '..OGgESGGgESGO..',
  '..OGGGSSSSGGGO..',
  '...OSBSMMSBSO...',
  '...OSSMssMSSO...',
  '....OSSMMSsO....',
  '...OOTTTTTTOO...',
  '..OOTtTTTTtTOO..',
  '..OOSOTTTTOsOO..',
  '....OODDDDOO....',
  '....OODddDOO....',
  '...OOD..DDOO....',
  '...OOK..DDOO....',
  '...Okk..KKOO....',
  '........kkOO....',
  '................',
];

const VENTINHO_DOWN_W2 = [
  '................',
  '....OHhHHhHO....',
  '...OHhHchHhHO...',
  '..OHhHhhhhHhHO..',
  '..OHHSSSSSSHHO..',
  '..OHSSSSSSSSHO..',
  '..OGGGSGGGSGGO..',
  '..OGgESGGgESGO..',
  '..OGGGSSSSGGGO..',
  '...OSBSMMSBSO...',
  '...OSSMssMSSO...',
  '....OSSMMSsO....',
  '...OOTTTTTTOO...',
  '..OOTtTTTTtTOO..',
  '..OOSOTTTTOsOO..',
  '....OODDDDOO....',
  '....OODddDOO....',
  '....OOD..DDOO...',
  '....OOD..KKOO...',
  '....OOK..kkOO...',
  '....Okk.........',
  '................',
];

const VENTINHO_UP_IDLE = [
  '....OHhHHhHO....',
  '...OHhHchHhHO...',
  '..OHhHhhhhHhHO..',
  '..OHhHHhhHHhHO..',
  '..OHHhhHHhhHHO..',
  '..OHhHHchHHhHO..',
  '..OHHhhHHhhHHO..',
  '...OHhHhhHhHO...',
  '...OOHHHHHHOO...',
  '....OOsSSsOO....',
  '...OOTTTTTTOO...',
  '..OOTtTTTTtTOO..',
  '..OOTTTTTTTTOO..',
  '..OOTTTTTTTTOO..',
  '..OOSOTTTTOsOO..',
  '....OODDDDOO....',
  '....OODddDOO....',
  '....OODODDOO....',
  '....OOD.DDOO....',
  '....OOK.KKOO....',
  '....Okk.kkOO....',
  '................',
];

const VENTINHO_UP_W1 = [
  '................',
  '....OHhHHhHO....',
  '...OHhHchHhHO...',
  '..OHhHhhhhHhHO..',
  '..OHhHHhhHHhHO..',
  '..OHHhhHHhhHHO..',
  '..OHhHHchHHhHO..',
  '...OHhHhhHhHO...',
  '...OOHHHHHHOO...',
  '....OOsSSsOO....',
  '...OOTTTTTTOO...',
  '..OOTtTTTTtTOO..',
  '..OOTTTTTTTTOO..',
  '..OOSOTTTTOsOO..',
  '....OODDDDOO....',
  '....OODddDOO....',
  '...OOD..DDOO....',
  '...OOK..DDOO....',
  '...Okk..KKOO....',
  '........kkOO....',
  '................',
  '................',
];

const VENTINHO_UP_W2 = [
  '................',
  '....OHhHHhHO....',
  '...OHhHchHhHO...',
  '..OHhHhhhhHhHO..',
  '..OHhHHhhHHhHO..',
  '..OHHhhHHhhHHO..',
  '..OHhHHchHHhHO..',
  '...OHhHhhHhHO...',
  '...OOHHHHHHOO...',
  '....OOsSSsOO....',
  '...OOTTTTTTOO...',
  '..OOTtTTTTtTOO..',
  '..OOTTTTTTTTOO..',
  '..OOSOTTTTOsOO..',
  '....OODDDDOO....',
  '....OODddDOO....',
  '....OOD..DDOO...',
  '....OOD..KKOO...',
  '....OOK..kkOO...',
  '....Okk.........',
  '................',
  '................',
];

const VENTINHO_RIGHT_IDLE = [
  '....OHhHHhO.....',
  '...OHhHchHHO....',
  '..OHhHhhhHHhO...',
  '..OHhHhhSSSSO...',
  '..OHhHhhSSSSO...',
  '..OHhHSSGGGGO...',
  '..OHhHSGgESGO...',
  '...OHhSSGGGGO...',
  '...OHhSSSMMMO...',
  '....OSSSSsMMO...',
  '.....OOsSMMO....',
  '....OOTTTTTTO...',
  '....OOTtTTTTO...',
  '....OOTTTTTTO...',
  '....OOTTTTSOO...',
  '.....OODDDDO....',
  '.....OODddDO....',
  '.....OOD.DDO....',
  '.....OOD.DDO....',
  '.....OOK.KKO....',
  '.....Okk.kkO....',
  '................',
];

const VENTINHO_RIGHT_W1 = [
  '................',
  '....OHhHHhO.....',
  '...OHhHchHHO....',
  '..OHhHhhhHHhO...',
  '..OHhHhhSSSSO...',
  '..OHhHhhSSSSO...',
  '..OHhHSSGGGGO...',
  '..OHhHSGgESGO...',
  '...OHhSSGGGGO...',
  '...OHhSSSMMMO...',
  '....OSSSSsMMO...',
  '....OOTTTTTTO...',
  '....OOTtTTTTO...',
  '....OOTTTTSOO...',
  '.....OODDDDO....',
  '....OOD..DDOO...',
  '....OOD...DDO...',
  '...OOK....KKO...',
  '...Okk....kkO...',
  '................',
  '................',
  '................',
];

const VENTINHO_RIGHT_W2 = [
  '................',
  '....OHhHHhO.....',
  '...OHhHchHHO....',
  '..OHhHhhhHHhO...',
  '..OHhHhhSSSSO...',
  '..OHhHhhSSSSO...',
  '..OHhHSSGGGGO...',
  '..OHhHSGgESGO...',
  '...OHhSSGGGGO...',
  '...OHhSSSMMMO...',
  '....OSSSSsMMO...',
  '....OOTTTTTTO...',
  '....OOTtTTTTO...',
  '....OOTTTTSOO...',
  '.....OODDDDO....',
  '.....OODddDO....',
  '.....OOD.DDO....',
  '.....OOK.KKO....',
  '.....Okk.kkO....',
  '................',
  '................',
  '................',
];

// ============================================================================
// MATRIZES DOS PETS — MINI CAPIVARA (14x13) & MACAQUINHO (14x14)
// ============================================================================

const CAPIVARA_RIGHT_IDLE = [
  '........OL....',
  '.......OYYO...',
  '.......OyYO...',
  '......OOCOO...',
  '..OOOOCCcCCOO.',
  '.OCcCCCCCCECCO',
  'OCcCCCCCCCCBNO',
  'OCCCCCCCCCCNO.',
  'OCCddddddddO..',
  '.OOCdOOdCOO...',
  '..OOCO.OOCO...',
  '..OOO...OOO...',
  '..............',
];

const CAPIVARA_RIGHT_W1 = [
  '..............',
  '........OL....',
  '.......OYYO...',
  '......OOCOO...',
  '..OOOOCCcCCOO.',
  '.OCcCCCCCCECCO',
  'OCcCCCCCCCCBNO',
  'OCCCCCCCCCCNO.',
  'OCCddddddddO..',
  '.OOdO...OdOO..',
  '.OOO.....OOO..',
  '..............',
  '..............',
];

const CAPIVARA_RIGHT_W2 = [
  '........OL....',
  '.......OYYO...',
  '.......OyYO...',
  '......OOCOO...',
  '..OOOOCCcCCOO.',
  '.OCcCCCCCCECCO',
  'OCcCCCCCCCCBNO',
  'OCCCCCCCCCCNO.',
  'OCCddddddddO..',
  '..OOdO.OdOO...',
  '...OOO.OOO....',
  '..............',
  '..............',
];

const MACAQUINHO_RIGHT_IDLE = [
  '.....OOOO.....',
  '....OMmmMO....',
  '...OFMFFMFO...',
  '...OFwEFwEO...',
  '....OFBBFO....',
  '.OO..OmmO.....',
  'O.MOOMFFMO....',
  'O..OOMFFMO....',
  '.OO.OMddMO....',
  '....OM..MO....',
  '....Od..dO....',
  '....OO..OO....',
  '..............',
  '..............',
];

const MACAQUINHO_RIGHT_W1 = [
  '..............',
  '.....OOOO.....',
  '....OMmmMO....',
  '...OFMFFMFO...',
  '...OFwEFwEO...',
  'OO..OFBBFO....',
  'O.MO.OmmO.....',
  '.O.OOMFFMO....',
  '..O.OMFFMO....',
  '...OMd..dMO...',
  '...OO....OO...',
  '..............',
  '..............',
  '..............',
];

const MACAQUINHO_RIGHT_W2 = [
  '.....OOOO.....',
  '....OMmmMO....',
  '...OFMFFMFO...',
  '...OFwEFwEO...',
  '....OFBBFO....',
  '..OO.OmmO.....',
  '.O.MOMFFMO....',
  '.O.OOMFFMO....',
  '..OOOMddMO....',
  '.....OMMO.....',
  '....Od..dO....',
  '....OO..OO....',
  '..............',
  '..............',
];

// ============================================================================
// CONSTRUTOR DO BANCO DE SPRITES
// ============================================================================

function buildHumanSet(frames, palette) {
  const mk = (m, flip = false) => renderSprite(m, palette, PIXEL_SCALE, flip);
  return {
    down: [mk(frames.down[0]), mk(frames.down[1]), mk(frames.down[2])],
    up: [mk(frames.up[0]), mk(frames.up[1]), mk(frames.up[2])],
    right: [mk(frames.right[0]), mk(frames.right[1]), mk(frames.right[2])],
    left: [
      mk(frames.right[0], true),
      mk(frames.right[1], true),
      mk(frames.right[2], true),
    ],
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
// TILES E PROPS DE CENÁRIO (32x32 ou multi-tile pixel art)
// ============================================================================

function makeTile(drawFn) {
  const c = createCanvas(32, 32);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  drawFn(ctx);
  return c;
}

function drawDitherGrass(ctx, base, shade, light, flower1, flower2, seed = 1) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 32, 32);
  const rng = (i) => ((Math.sin(i * 127.1 + seed * 311.7) * 43758.5453) % 1 + 1) % 1;

  for (let i = 0; i < 24; i++) {
    const x = Math.floor(rng(i * 2) * 15) * 2;
    const y = Math.floor(rng(i * 2 + 1) * 15) * 2;
    ctx.fillStyle = i % 3 === 0 ? light : shade;
    ctx.fillRect(x, y, 2, 2);
  }
  // tufinhos de grama
  for (let i = 0; i < 4; i++) {
    const x = Math.floor(rng(50 + i * 3) * 13) * 2 + 2;
    const y = Math.floor(rng(51 + i * 3) * 13) * 2 + 2;
    ctx.fillStyle = shade;
    ctx.fillRect(x, y, 2, 4);
    ctx.fillStyle = light;
    ctx.fillRect(x + 2, y + 2, 2, 2);
  }
  if (flower1 && seed % 2 === 0) {
    const fx = Math.floor(rng(90) * 10) * 2 + 4;
    const fy = Math.floor(rng(91) * 10) * 2 + 4;
    ctx.fillStyle = flower1;
    ctx.fillRect(fx, fy, 4, 4);
    ctx.fillStyle = '#fff5d6';
    ctx.fillRect(fx + 1, fy + 1, 2, 2);
  }
  if (flower2 && seed % 3 === 1) {
    const fx = Math.floor(rng(95) * 10) * 2 + 4;
    const fy = Math.floor(rng(96) * 10) * 2 + 4;
    ctx.fillStyle = flower2;
    ctx.fillRect(fx, fy, 2, 2);
    ctx.fillRect(fx + 2, fy + 2, 2, 2);
  }
}

function buildTiles() {
  const tiles = {};

  // Verão (grama quente + florzinhas amarelas)
  tiles.grassSummer = [0, 1, 2].map((s) =>
    makeTile((ctx) => drawDitherGrass(ctx, '#73a862', '#5f9152', '#89bc72', '#f7d66b', '#f5988c', s + 1))
  );

  // Outono (grama dourada/âmbar + folhinhas caídas)
  tiles.grassAutumn = [0, 1, 2].map((s) =>
    makeTile((ctx) => drawDitherGrass(ctx, '#b98b52', '#9e723e', '#cfa165', '#e06b3c', '#f2bd52', s + 10))
  );

  // Inverno / Bosque (musgo aconchegante noturno)
  tiles.grassWinter = [0, 1, 2].map((s) =>
    makeTile((ctx) => drawDitherGrass(ctx, '#4f7a68', '#3e6456', '#64917b', '#cde4d8', '#ffd98a', s + 20))
  );

  // Primavera / Mirante (grama fresca + pétalas sakura)
  tiles.grassSpring = [0, 1, 2].map((s) =>
    makeTile((ctx) => drawDitherGrass(ctx, '#78b06d', '#62995a', '#93c984', '#f8b4c8', '#fff0b3', s + 30))
  );

  // Areia da praia
  tiles.sand = [0, 1].map((s) =>
    makeTile((ctx) => {
      ctx.fillStyle = '#e8c996';
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = '#d6b27c';
      for (let i = 0; i < 14; i++) {
        ctx.fillRect(((i * 7 + s * 5) % 15) * 2, ((i * 11 + s * 3) % 15) * 2, 2, 2);
      }
      ctx.fillStyle = '#f5dfb6';
      for (let i = 0; i < 8; i++) {
        ctx.fillRect(((i * 13 + s * 7) % 15) * 2, ((i * 5 + s * 9) % 15) * 2, 2, 2);
      }
      if (s === 1) {
        // conchinha
        ctx.fillStyle = '#f7efe1';
        ctx.fillRect(10, 14, 4, 4);
        ctx.fillStyle = '#e5989b';
        ctx.fillRect(12, 16, 2, 2);
      }
    })
  );

  // Caminho de pedra / terra aconchegante
  tiles.path = [0, 1].map((s) =>
    makeTile((ctx) => {
      ctx.fillStyle = '#d4b28a';
      ctx.fillRect(0, 0, 32, 32);
      // pedrinhas sutis
      const stones = s === 0
        ? [[2, 4, 8, 6], [14, 2, 10, 6], [4, 14, 10, 8], [18, 12, 10, 8], [8, 24, 12, 6]]
        : [[4, 2, 10, 8], [18, 4, 8, 6], [2, 14, 8, 8], [14, 16, 12, 6], [6, 24, 10, 6]];
      for (const [x, y, w, h] of stones) {
        ctx.fillStyle = '#c19d74';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#e2c5a0';
        ctx.fillRect(x + 2, y, w - 4, 2);
      }
    })
  );

  // Ponte / Deck de madeira
  tiles.wood = makeTile((ctx) => {
    ctx.fillStyle = '#9c6840';
    ctx.fillRect(0, 0, 32, 32);
    for (let y = 0; y < 32; y += 8) {
      ctx.fillStyle = '#b47c4f';
      ctx.fillRect(0, y, 32, 6);
      ctx.fillStyle = '#73492a';
      ctx.fillRect(0, y + 6, 32, 2);
      ctx.fillStyle = '#57351d';
      ctx.fillRect(4, y + 2, 2, 2);
      ctx.fillRect(26, y + 2, 2, 2);
    }
  });

  // Escada de pedra clara (Mirante)
  tiles.stone = makeTile((ctx) => {
    ctx.fillStyle = '#dfd0b8';
    ctx.fillRect(0, 0, 32, 32);
    for (let y = 0; y < 32; y += 8) {
      ctx.fillStyle = '#eee2cc';
      ctx.fillRect(0, y, 32, 5);
      ctx.fillStyle = '#bba88d';
      ctx.fillRect(0, y + 5, 32, 3);
    }
  });

  // Água (2 frames animados com reflexo pôr do sol)
  tiles.water = [0, 1].map((f) =>
    makeTile((ctx) => {
      ctx.fillStyle = '#4e7f99';
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = '#5f94ad';
      const off = f * 6;
      ctx.fillRect((4 + off) % 24, 6, 8, 2);
      ctx.fillRect((16 - off + 24) % 24, 18, 10, 2);
      ctx.fillStyle = '#f5c489'; // brilho dourado do pôr do sol
      ctx.fillRect((8 + off) % 24, 12, 6, 2);
      ctx.fillRect((18 + off) % 24, 24, 4, 2);
    })
  );

  return tiles;
}

// ============================================================================
// ÁRVORES E ELEMENTOS DECORATIVOS PIXEL ART
// ============================================================================

function buildTree(leafDark, leafMid, leafLight, blossom = null) {
  const c = createCanvas(64, 76);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  // Sombra no chão
  ctx.fillStyle = 'rgba(35, 23, 27, 0.25)';
  ctx.fillRect(14, 62, 36, 10);
  ctx.fillRect(18, 60, 28, 14);

  // Tronco
  ctx.fillStyle = '#2d1c16';
  ctx.fillRect(24, 42, 16, 26);
  ctx.fillStyle = '#754c32';
  ctx.fillRect(26, 42, 12, 24);
  ctx.fillStyle = '#916343';
  ctx.fillRect(28, 44, 4, 20);
  ctx.fillStyle = '#5c3924';
  ctx.fillRect(34, 44, 4, 22);

  // Copa em camadas arredondadas pixeladas
  const circles = [
    [32, 26, 22, '#26191e'],
    [18, 34, 14, '#26191e'],
    [46, 34, 14, '#26191e'],
    [32, 26, 20, leafDark],
    [18, 34, 12, leafDark],
    [46, 34, 12, leafDark],
    [30, 23, 17, leafMid],
    [18, 31, 10, leafMid],
    [44, 31, 10, leafMid],
    [26, 18, 11, leafLight],
    [40, 22, 7, leafLight],
  ];

  for (const [cx, cy, r, col] of circles) {
    ctx.fillStyle = col;
    for (let y = -r; y <= r; y += 2) {
      for (let x = -r; x <= r; x += 2) {
        if (x * x + y * y <= r * r) {
          ctx.fillRect(cx + x, cy + y, 2, 2);
        }
      }
    }
  }

  if (blossom) {
    ctx.fillStyle = blossom;
    const pts = [[18, 22], [28, 14], [40, 18], [22, 34], [38, 30], [48, 34], [30, 28]];
    for (const [px, py] of pts) {
      ctx.fillRect(px, py, 4, 4);
    }
  }

  return c;
}

function buildPineTree() {
  const c = createCanvas(56, 76);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(30, 20, 28, 0.28)';
  ctx.fillRect(12, 64, 32, 8);

  // Tronco
  ctx.fillStyle = '#5c3b27';
  ctx.fillRect(24, 52, 8, 16);

  // 3 camadas triangulares pixeladas
  const tiers = [
    { topY: 6, width: 28, h: 22 },
    { topY: 20, width: 38, h: 24 },
    { topY: 36, width: 46, h: 22 },
  ];

  for (const t of tiers) {
    for (let row = 0; row < t.h; row += 2) {
      const w = Math.max(4, Math.floor((row / t.h) * t.width / 2) * 2 + 4);
      const x = Math.floor((56 - w) / 2);
      ctx.fillStyle = '#233c36';
      ctx.fillRect(x - 2, t.topY + row, w + 4, 2);
      ctx.fillStyle = '#31594f';
      ctx.fillRect(x, t.topY + row, w, 2);
      ctx.fillStyle = '#487a6c';
      ctx.fillRect(x + 2, t.topY + row, Math.max(2, Math.floor(w * 0.45)), 2);
    }
  }
  return c;
}

function buildPalmTree() {
  const c = createCanvas(68, 80);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(40, 28, 20, 0.22)';
  ctx.fillRect(22, 68, 28, 8);

  // Tronco curvado
  for (let i = 0; i < 20; i++) {
    const x = 32 - Math.floor(Math.sin(i * 0.14) * 6);
    const y = 68 - i * 2;
    ctx.fillStyle = i % 2 === 0 ? '#8c5c39' : '#a8744a';
    ctx.fillRect(x, y, 8, 2);
    ctx.fillStyle = '#5e3b22';
    ctx.fillRect(x + 6, y, 2, 2);
  }

  // Folhas de palmeira
  const drawFrond = (dx, dy) => {
    for (let i = 0; i < 12; i++) {
      const x = 28 + Math.round(dx * i * 2.2);
      const y = 26 + Math.round(dy * i * 1.4 + (i * i) * 0.14);
      ctx.fillStyle = i < 6 ? '#6ca852' : '#4f8540';
      ctx.fillRect(x, y, 6, 4);
      ctx.fillStyle = '#8cc468';
      ctx.fillRect(x, y, 4, 2);
    }
  };
  drawFrond(-1, -0.5);
  drawFrond(1, -0.5);
  drawFrond(-0.8, 0.3);
  drawFrond(0.8, 0.3);
  drawFrond(0, -0.9);

  // Coquinhos
  ctx.fillStyle = '#5c3822';
  ctx.fillRect(26, 28, 4, 4);
  ctx.fillRect(31, 29, 4, 4);
  return c;
}

function buildLampPost() {
  const c = createCanvas(24, 52);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(25, 18, 26, 0.25)';
  ctx.fillRect(6, 46, 12, 4);
  ctx.fillStyle = '#2d2633';
  ctx.fillRect(10, 14, 4, 34);
  ctx.fillRect(8, 44, 8, 4);
  ctx.fillRect(6, 10, 12, 4);
  ctx.fillRect(8, 6, 8, 4);
  // Luz quente
  ctx.fillStyle = '#ffdf85';
  ctx.fillRect(8, 14, 8, 8);
  ctx.fillStyle = '#fff8d6';
  ctx.fillRect(10, 16, 4, 4);
  return c;
}

export function createSpriteBank() {
  return {
    brilhinho: buildHumanSet(
      {
        down: [BRILHINHO_DOWN_IDLE, BRILHINHO_DOWN_W1, BRILHINHO_DOWN_W2],
        up: [BRILHINHO_UP_IDLE, BRILHINHO_UP_W1, BRILHINHO_UP_W2],
        right: [BRILHINHO_RIGHT_IDLE, BRILHINHO_RIGHT_W1, BRILHINHO_RIGHT_W2],
      },
      BRILHINHO_PALETTE
    ),
    ventinho: buildHumanSet(
      {
        down: [VENTINHO_DOWN_IDLE, VENTINHO_DOWN_W1, VENTINHO_DOWN_W2],
        up: [VENTINHO_UP_IDLE, VENTINHO_UP_W1, VENTINHO_UP_W2],
        right: [VENTINHO_RIGHT_IDLE, VENTINHO_RIGHT_W1, VENTINHO_RIGHT_W2],
      },
      VENTINHO_PALETTE
    ),
    capivara: buildPetSet(
      [CAPIVARA_RIGHT_IDLE, CAPIVARA_RIGHT_W1, CAPIVARA_RIGHT_W2],
      CAPIVARA_PALETTE
    ),
    macaquinho: buildPetSet(
      [MACAQUINHO_RIGHT_IDLE, MACAQUINHO_RIGHT_W1, MACAQUINHO_RIGHT_W2],
      MACAQUINHO_PALETTE
    ),
    tiles: buildTiles(),
    props: {
      treeSummer: buildTree('#3b6e41', '#54914f', '#78b567', '#fae17d'),
      treeAutumn: buildTree('#963b2b', '#cf6234', '#eba044', '#ffd166'),
      treeSpring: buildTree('#bf5c7a', '#e688a4', '#f9bacb', '#fff0f5'),
      treePine: buildPineTree(),
      treePalm: buildPalmTree(),
      lamp: buildLampPost(),
    },
  };
}
