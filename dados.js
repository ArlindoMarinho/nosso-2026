/**
 * ============================================================================
 * dados.js — ARQUIVO FÁCIL DE PERSONALIZAR ("Nosso 2026")
 * ============================================================================
 *
 * COMO EDITAR DEPOIS:
 * 1. Coloque suas fotos na pasta `fotos/` (ex.: `fotos/jan.jpg`, `fotos/fev.jpg`).
 * 2. Altere os textos, datas, títulos e caminhos das fotos abaixo.
 * 3. Você também pode editar a `cartaFinal` e as falas fofas dos pets!
 * 4. Salve e faça commit no GitHub — o GitHub Pages atualiza sozinho!
 * ============================================================================
 */

export const CONFIG = {
  titulo: 'Nosso 2026',
  subtitulo: 'Uma pequena aventura pelas nossas memórias ao pôr do sol',
  ano: '2026',
  casal: {
    ela: {
      nome: 'Brilhinho',
      pet: 'Mini Capivara',
      cor: '#f29e8e',
    },
    ele: {
      nome: 'Ventinho',
      pet: 'Macaquinho',
      cor: '#8ecae6',
    },
  },
  // Foto exibida na tela inicial e como padrão
  fotoCapa: 'fotos/capa.jpg',

  // Falas aleatórias quando você clica ou interage com os pets!
  falasPets: {
    capivara: [
      'Capivara zen aprovou esse momento 🍒',
      'Squeak! A Brilhinho brilha mais que o pôr do sol ✨',
      '*equilibrando a cerejinha na cabeça 🍒*',
      'Vamos devagarinho curtir essa lembrança 💛',
    ],
    macaquinho: [
      'Uh-uh ah-ah! O Ventinho tá todo bobo por você 🐒',
      '*dando cambalhota de felicidade*',
      'Tem pipoca nesse mapa?! 🍿',
      'Melhor dupla de 2026! 💛',
    ],
  },

  // Carta desbloqueada no Mirante de 2026 quando todas as memórias forem visitadas
  cartaFinal: {
    titulo: 'Para a minha Brilhinho 💛',
    data: 'Fim de 2026',
    foto: 'fotos/capa.jpg',
    paragrafos: [
      'Você percorreu todo o nosso mapa de 2026 — cada cantinho, cada risada, cada abraço que fez esse ano ser tão especial.',
      'Edite este texto em dados.js para escrever sua cartinha personalizada do fundo do coração para ela! Você pode colocar quantos parágrafos quiser aqui.',
      'Que 2027 venha com ainda mais aventuras para nós dois (e para a nossa mini capivara e o nosso macaquinho).',
    ],
    assinatura: 'Com todo amor, Ventinho 🌬️✨',
  },
};

/**
 * MEMÓRIAS NO MAPA (12 pontos — 1 por mês de 2026)
 *
 * Campos de cada memória:
 * - id: identificador único
 * - mes: sigla curta que aparece no marco do mapa (ex: 'JAN')
 * - data: texto da data exibida no cartão (ex: '14 de Janeiro de 2026')
 * - titulo: título da lembrança
 * - local: nome do lugar / ambiente
 * - regiao: 'verao' | 'outono' | 'inverno' | 'primavera'
 * - emoji: ícone temático no álbum
 * - foto: caminho da foto em `fotos/...` (ou null se ainda não adicionou foto)
 * - texto: história / mensagem desse momento
 * - nota: pequena legenda de rodapé estilo polaroid (opcional)
 * - tileX, tileY: posição no mapa (não precisa mexer, já estão bem distribuídos!)
 */
export const MEMORIAS = [
  {
    id: 'jan',
    mes: 'JAN',
    data: 'Janeiro de 2026',
    titulo: 'O começo do nosso ano',
    local: 'Costa Dourada',
    regiao: 'verao',
    emoji: '🌅',
    foto: null,
    texto:
      'Espaço reservado para a nossa primeira memória de janeiro! Troque este texto no arquivo dados.js e coloque uma foto especial na pasta fotos/.',
    nota: 'Clique em dados.js para personalizar janeiro ✨',
    tileX: 9,
    tileY: 36,
  },
  {
    id: 'fev',
    mes: 'FEV',
    data: 'Fevereiro de 2026',
    titulo: 'Sol, brisa e risadas',
    local: 'Píer do Pôr do Sol',
    regiao: 'verao',
    emoji: '🌊',
    foto: null,
    texto:
      'Um cantinho à beira-mar esperando aquela lembrança gostosa de fevereiro — seja praia, carnaval, viagem ou um domingo preguiçoso juntos.',
    nota: 'Dica: adicione fotos/fev.jpg',
    tileX: 19,
    tileY: 38,
  },
  {
    id: 'mar',
    mes: 'MAR',
    data: 'Março de 2026',
    titulo: 'Café da tarde favorito',
    local: 'Café do Pôr do Sol',
    regiao: 'verao',
    emoji: '☕',
    foto: null,
    texto:
      'Aqui fica o nosso cantinho de março! Perfeito para contar sobre um encontro especial, uma comida inesquecível ou uma conversa que durou horas.',
    nota: 'A mini capivara pediu um cafezinho também',
    tileX: 30,
    tileY: 34,
  },
  {
    id: 'abr',
    mes: 'ABR',
    data: 'Abril de 2026',
    titulo: 'Folhas douradas de outono',
    local: 'Alameda do Outono',
    regiao: 'outono',
    emoji: '🍂',
    foto: null,
    texto:
      'Entrando na vila de outono! Coloque aqui a memória que mais marcou o nosso mês de abril.',
    nota: 'Personalizável em dados.js',
    tileX: 40,
    tileY: 30,
  },
  {
    id: 'mai',
    mes: 'MAI',
    data: 'Maio de 2026',
    titulo: 'Noite no Cine Pipoca',
    local: 'Cine Pipoca',
    regiao: 'outono',
    emoji: '🍿',
    foto: 'fotos/capa.jpg',
    texto:
      'Pipoca gigante, dois copos amarelos e o melhor sorriso do mundo do meu lado! Já deixamos essa foto incrível de vocês aqui como exemplo de como as lembranças com foto ficam lindas.',
    nota: 'Ventinho & Brilhinho no cinema 🎬💛',
    tileX: 36,
    tileY: 22,
  },
  {
    id: 'jun',
    mes: 'JUN',
    data: 'Junho de 2026',
    titulo: 'Nosso Dia dos Namorados',
    local: 'Praça das Lanternas',
    regiao: 'outono',
    emoji: '💌',
    foto: null,
    texto:
      'O mês mais romântico do ano! Reserve este espaço para contar como celebramos junho juntinhos.',
    nota: 'O macaquinho já tá aplaudindo!',
    tileX: 25,
    tileY: 23,
  },
  {
    id: 'jul',
    mes: 'JUL',
    data: 'Julho de 2026',
    titulo: 'Frio bom de ficar abraçadinho',
    local: 'Cabana da Fogueira',
    regiao: 'inverno',
    emoji: '🔥',
    foto: null,
    texto:
      'Na frente da fogueira quentinha do bosque! Espaço perfeito para uma lembrança aconchegante de julho.',
    nota: 'Clima quentinho de inverno',
    tileX: 13,
    tileY: 22,
  },
  {
    id: 'ago',
    mes: 'AGO',
    data: 'Agosto de 2026',
    titulo: 'Atravessando a ponte juntos',
    local: 'Ponte das Lanternas',
    regiao: 'inverno',
    emoji: '🏮',
    foto: null,
    texto:
      'Sobre o rio estrelado do bosque! Escreva aqui um momento especial ou uma conquista que compartilhamos em agosto.',
    nota: 'Personalizável em dados.js',
    tileX: 11,
    tileY: 13,
  },
  {
    id: 'set',
    mes: 'SET',
    data: 'Setembro de 2026',
    titulo: 'Primeiras flores da estação',
    local: 'Bosque Encantado',
    regiao: 'inverno',
    emoji: '🌿',
    foto: null,
    texto:
      'Saindo do bosque em direção à primavera! Conte aqui o que tornou setembro inesquecível para nós.',
    nota: 'Adicione fotos/set.jpg quando quiser',
    tileX: 22,
    tileY: 12,
  },
  {
    id: 'out',
    mes: 'OUT',
    data: 'Outubro de 2026',
    titulo: 'Jardim das cerejeiras',
    local: 'Campo das Flores',
    regiao: 'primavera',
    emoji: '🌸',
    foto: null,
    texto:
      'No meio das pétalas cor-de-rosa! Guarde aqui uma aventura, passeio ou momento fofo de outubro.',
    nota: 'A capivara adorou as flores 🌸',
    tileX: 33,
    tileY: 12,
  },
  {
    id: 'nov',
    mes: 'NOV',
    data: 'Novembro de 2026',
    titulo: 'Contagem para o fim do ano',
    local: 'Escadaria Dourada',
    regiao: 'primavera',
    emoji: '✨',
    foto: null,
    texto:
      'Quase chegando no topo do Mirante! Espaço reservado para a nossa memória especial de novembro.',
    nota: 'Falta só mais um passinho!',
    tileX: 42,
    tileY: 14,
  },
  {
    id: 'dez',
    mes: 'DEZ',
    data: 'Dezembro de 2026',
    titulo: 'Fechando 2026 com chave de ouro',
    local: 'Jardim do Mirante',
    regiao: 'primavera',
    emoji: '🎆',
    foto: null,
    texto:
      'Último mês do ano antes de abrir a nossa carta secreta no Mirante de 2026! Coloque aqui a lembrança que fechou o ano com o coração quentinho.',
    nota: 'Agora suba até o Mirante de 2026 💛',
    tileX: 43,
    tileY: 7,
  },
];
