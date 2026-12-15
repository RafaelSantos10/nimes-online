// Catálogo de exemplo usado no modo estático (sem API).
//
// Como trocar pelos seus dados: edite a lista RAW_CATALOG abaixo.
// Cada item precisa de: id (número único), category_name (nome),
// category_description (sinopse), category_genres (gêneros separados por
// vírgula), ano, tipo ("serie", "filme" ou "dublado") e episodios
// (quantidade de episódios de exemplo). A imagem (category_image) é
// gerada automaticamente como um placeholder colorido com o nome —
// se você tiver capas próprias, coloque a URL ou o caminho da imagem
// no campo category_image do item.
//
// Nenhum item aqui tem link de vídeo real: a página de vídeo mostra
// apenas um aviso de demonstração.

const PALETTES = [
  ["#1b2a6b", "#f5c518"],
  ["#4a0e4e", "#ff7ac8"],
  ["#0b3d2e", "#7be0a3"],
  ["#5c1a1a", "#ffb35c"],
  ["#123a5c", "#6cd4ff"],
  ["#3d2b00", "#ffd94d"],
  ["#2b0a3d", "#b98cff"],
  ["#003d3d", "#5ff2d0"],
];

function escapeXml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function placeholderImage(name, index) {
  const [bg, fg] = PALETTES[index % PALETTES.length];
  const words = name.split(" ");
  const lines = [];
  let line = "";
  words.forEach((word) => {
    if ((line + " " + word).trim().length > 16 && line) {
      lines.push(line.trim());
      line = word;
    } else {
      line = `${line} ${word}`;
    }
  });
  if (line.trim()) lines.push(line.trim());
  const tspans = lines
    .slice(0, 4)
    .map(
      (l, i) =>
        `<tspan x="200" dy="${i === 0 ? 0 : 44}">${escapeXml(l)}</tspan>`
    )
    .join("");
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">` +
    `<rect width="400" height="400" fill="${bg}"/>` +
    `<circle cx="330" cy="70" r="90" fill="${fg}" opacity="0.25"/>` +
    `<circle cx="60" cy="350" r="110" fill="${fg}" opacity="0.18"/>` +
    `<text x="200" y="${190 - (Math.min(lines.length, 4) - 1) * 22}" ` +
    `font-family="Arial, Helvetica, sans-serif" font-size="36" font-weight="bold" ` +
    `fill="${fg}" text-anchor="middle">${tspans}</text>` +
    `<text x="200" y="360" font-family="Arial, Helvetica, sans-serif" ` +
    `font-size="18" fill="#ffffff" opacity="0.75" text-anchor="middle">NIMES ONLINE</text>` +
    `</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const RAW_CATALOG = [
  { id: 1, category_name: "Crônicas do Reino Azul", ano: "2021", tipo: "serie", episodios: 12, category_genres: "Ação, Fantasia, Aventura", category_description: "Um jovem espadachim atravessa um reino dividido por uma antiga guerra em busca da coroa perdida e de respostas sobre o próprio passado." },
  { id: 2, category_name: "Cidade Neon", ano: "2022", tipo: "serie", episodios: 10, category_genres: "Ficção Científica, Cyberpunk, Drama", category_description: "Numa metrópole iluminada por neon, uma detetive e um hacker improvável investigam desaparecimentos ligados a uma megacorporação." },
  { id: 3, category_name: "O Último Trem", ano: "2020", tipo: "filme", episodios: 1, category_genres: "Drama, Mistério", category_description: "Passageiros presos num trem noturno precisam descobrir quem entre eles guarda um segredo capaz de mudar o destino de todos." },
  { id: 4, category_name: "Guardiões da Floresta", ano: "2019", tipo: "dublado", episodios: 24, category_genres: "Aventura, Fantasia, Família", category_description: "Três irmãos recebem o chamado dos espíritos da floresta para proteger a última árvore sagrada de caçadores gananciosos." },
  { id: 5, category_name: "Escola de Heróis Mirins", ano: "2023", tipo: "dublado", episodios: 13, category_genres: "Ação, Comédia, Escolar", category_description: "Alunos com poderes descontrolados aprendem a trabalhar em equipe numa escola onde cada prova é uma missão de verdade." },
  { id: 6, category_name: "Maré Alta", ano: "2021", tipo: "serie", episodios: 12, category_genres: "Aventura, Piratas, Ação", category_description: "Uma capitã novata reúne uma tripulação improvável para caçar o mapa do tesouro mais famoso dos sete mares." },
  { id: 7, category_name: "Coração de Aço", ano: "2018", tipo: "serie", episodios: 26, category_genres: "Mecha, Ficção Científica, Guerra", category_description: "Pilotos adolescentes defendem a última cidade humana a bordo de robôs gigantes construídos a partir de sucata de guerra." },
  { id: 8, category_name: "A Menina e o Dragão", ano: "2022", tipo: "filme", episodios: 1, category_genres: "Fantasia, Família, Aventura", category_description: "Uma menina faz amizade com o último dragão das montanhas e precisa escondê-lo dos caçadores do reino." },
  { id: 9, category_name: "Detetive Sombra", ano: "2020", tipo: "serie", episodios: 12, category_genres: "Mistério, Suspense, Policial", category_description: "Um detetive que só trabalha à noite resolve casos que a polícia oficial prefere esquecer." },
  { id: 10, category_name: "Sabores do Bairro", ano: "2023", tipo: "dublado", episodios: 12, category_genres: "Comédia, Slice of Life, Culinária", category_description: "Um pequeno restaurante de bairro vira o ponto de encontro de vizinhos, sonhos e receitas de família." },
  { id: 11, category_name: "Lâmina do Amanhecer", ano: "2017", tipo: "serie", episodios: 24, category_genres: "Ação, Samurai, Histórico", category_description: "Um ronin sem mestre vaga pelo país protegendo vilas indefesas enquanto foge do próprio passado." },
  { id: 12, category_name: "Planeta Perdido", ano: "2021", tipo: "filme", episodios: 1, category_genres: "Ficção Científica, Aventura", category_description: "A tripulação de uma nave de resgate pousa num planeta que não deveria existir e encontra sinais de uma civilização antiga." },
  { id: 13, category_name: "Clube do Mistério", ano: "2022", tipo: "dublado", episodios: 13, category_genres: "Mistério, Escolar, Comédia", category_description: "Quatro estudantes formam um clube para investigar os boatos mais estranhos da escola — e sempre acham algo real." },
  { id: 14, category_name: "Fúria Elemental", ano: "2019", tipo: "serie", episodios: 12, category_genres: "Ação, Fantasia, Shounen", category_description: "Jovens capazes de controlar fogo, água, terra e ar disputam um torneio que decide o futuro dos quatro reinos." },
  { id: 15, category_name: "Noite Sem Lua", ano: "2020", tipo: "serie", episodios: 10, category_genres: "Terror, Sobrenatural, Suspense", category_description: "Numa vila onde a lua desapareceu, os moradores trancam as portas ao entardecer — e ninguém pergunta o porquê." },
  { id: 16, category_name: "Corrida Maluca Espacial", ano: "2023", tipo: "filme", episodios: 1, category_genres: "Comédia, Ficção Científica, Esporte", category_description: "Pilotos de toda a galáxia disputam a corrida mais absurda do universo, onde vale quase tudo." },
  { id: 17, category_name: "O Relógio de Areia", ano: "2018", tipo: "dublado", episodios: 12, category_genres: "Romance, Drama, Fantasia", category_description: "Uma relojoeira descobre um relógio capaz de voltar um dia no tempo — mas cada volta cobra um preço." },
  { id: 18, category_name: "Alquimistas de Bolso", ano: "2021", tipo: "serie", episodios: 12, category_genres: "Fantasia, Comédia, Aventura", category_description: "Dois irmãos alquimistas vendem poções de porta em porta e arrumam confusão em cada cidade que visitam." },
  { id: 19, category_name: "Vozes do Rádio", ano: "2022", tipo: "serie", episodios: 8, category_genres: "Drama, Música, Slice of Life", category_description: "Uma locutora de rádio comunitária conecta histórias de ouvintes que nunca se conheceram." },
  { id: 20, category_name: "Império de Papel", ano: "2020", tipo: "filme", episodios: 1, category_genres: "Drama, Histórico", category_description: "Um escriba da corte registra a queda de um império enquanto tenta salvar os livros da biblioteca real." },
  { id: 21, category_name: "Turma do Beco", ano: "2023", tipo: "dublado", episodios: 20, category_genres: "Comédia, Família", category_description: "As confusões diárias de uma turma de amigos que transformam um beco qualquer no melhor lugar do mundo." },
  { id: 22, category_name: "Horizonte Zero", ano: "2024", tipo: "serie", episodios: 12, category_genres: "Ação, Ficção Científica, Militar", category_description: "Um esquadrão de pilotos de elite defende a fronteira entre a Terra e uma frota desconhecida." },
];

export const STATIC_CATALOG = RAW_CATALOG.map((item, index) => ({
  ...item,
  category_image: item.category_image || placeholderImage(item.category_name, index),
}));

// Episódios de exemplo: video_id único por episódio (id do anime * 1000 + número).
function episodesOf(anime) {
  return Array.from({ length: anime.episodios }, (_, i) => ({
    id: anime.id,
    video_id: anime.id * 1000 + (i + 1),
    title:
      anime.tipo === "filme"
        ? anime.category_name
        : `${anime.category_name} - Episódio ${i + 1}`,
    category_name: anime.category_name,
    category_image: anime.category_image,
    location: "",
    locationsd: "",
  }));
}

function normalize(text) {
  return String(text || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/_/g, " ")
    .toLowerCase()
    .trim();
}

export function staticLatest() {
  // "Recém atualizados": último episódio de cada anime, em ordem variada.
  return STATIC_CATALOG.slice()
    .reverse()
    .map((anime) => episodesOf(anime).slice(-1)[0]);
}

export function staticPopular() {
  return STATIC_CATALOG.slice(0, 12);
}

export function staticSearch(query) {
  const q = normalize(query);
  if (!q) return [];
  return STATIC_CATALOG.filter(
    (anime) =>
      normalize(anime.category_name).includes(q) ||
      normalize(anime.category_genres).includes(q)
  );
}

export function staticInfo(id) {
  const anime = STATIC_CATALOG.find((a) => String(a.id) === String(id));
  return anime ? [anime] : [];
}

export function staticCategory(category) {
  const cat = normalize(category);
  return STATIC_CATALOG.filter((anime) => normalize(anime.tipo) === cat);
}

export function staticEpisodesByCategory(catId) {
  const anime = STATIC_CATALOG.find((a) => String(a.id) === String(catId));
  return anime ? episodesOf(anime) : [];
}

export function staticEpisode(videoId) {
  for (const anime of STATIC_CATALOG) {
    const ep = episodesOf(anime).find(
      (e) => String(e.video_id) === String(videoId)
    );
    if (ep) return [ep];
  }
  return [];
}

export function staticAdjacentEpisode(videoId, catId, direction) {
  const episodes = staticEpisodesByCategory(catId);
  const index = episodes.findIndex(
    (e) => String(e.video_id) === String(videoId)
  );
  if (index === -1) return [];
  const next = direction === "next" ? episodes[index + 1] : episodes[index - 1];
  return next ? [next] : [];
}

// Interpreta as mesmas URLs que a API antiga recebia (?latest, ?search=...)
// e devolve os dados locais. Retorna null para URLs desconhecidas.
export function resolveStaticRequest(url) {
  const queryString = String(url || "").split("?")[1];
  if (!queryString) return null;
  const params = new URLSearchParams(queryString);

  if (params.has("latest")) return staticLatest();
  if (params.has("populares")) return staticPopular();
  if (params.has("search")) return staticSearch(params.get("search"));
  if (params.has("info")) return staticInfo(params.get("info"));
  if (params.has("categoria")) return staticCategory(params.get("categoria"));
  if (params.has("cat_id")) return staticEpisodesByCategory(params.get("cat_id"));
  if (params.has("episodios")) {
    if (params.has("next") || params.has("previous")) {
      return staticAdjacentEpisode(
        params.get("episodios"),
        params.get("catid"),
        params.has("next") ? "next" : "previous"
      );
    }
    return staticEpisode(params.get("episodios"));
  }
  return null;
}
