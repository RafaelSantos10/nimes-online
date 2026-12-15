// Integração com a AniList (https://graphql.anilist.co).
//
// API pública e gratuita, sem chave, com CORS liberado para o navegador.
// Fornece catálogo real: capas, sinopses, notas, gêneros, quantidade de
// episódios, trailer oficial (YouTube) e links externos oficiais
// (externalLinks, ex.: Crunchyroll/Netflix) para o botão "onde assistir".
// Não fornece streaming de episódios.
//
// Os itens são convertidos para o mesmo formato que o site já usa
// (id, category_name, category_image, category_description,
// category_genres, ano...). Para não colidir com os ids do catálogo
// local de exemplo (1-22), o id exposto é ANILIST_ID_OFFSET + id AniList.
//
// Cache em memória + sessionStorage (TTL de 10 min) para respeitar o
// rate limit da AniList (~30 req/min).
//
// Ordem das tentativas: 1) proxy server-side do próprio site
// (/api/anilist, função da Vercel em api/anilist.js) — evita o bloqueio
// anti-robô da AniList contra algumas redes de visitante; 2) AniList
// direto do navegador; 3) se tudo falhar, lança erro e quem chama
// (apiClient.js) cai para o catálogo estático local.

export const ANILIST_URL = "https://graphql.anilist.co";
export const ANILIST_PROXY_URL = "/api/anilist";
export const ANILIST_ID_OFFSET = 1000000;

const CACHE_TTL_MS = 10 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 8000;
const MAX_EPISODES_LISTED = 500;

const memoryCache = new Map();

function cacheGet(key) {
  const hit = memoryCache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.value;
  try {
    const raw = sessionStorage.getItem(`nimes-anilist:${key}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Date.now() - parsed.at < CACHE_TTL_MS) {
        memoryCache.set(key, parsed);
        return parsed.value;
      }
    }
  } catch (_) {
    // sessionStorage indisponível: segue só com memória
  }
  return undefined;
}

function cacheSet(key, value) {
  const entry = { at: Date.now(), value };
  memoryCache.set(key, entry);
  try {
    sessionStorage.setItem(`nimes-anilist:${key}`, JSON.stringify(entry));
  } catch (_) {
    // ignora quota/privacidade
  }
}

// Guarda itens já mapeados para a página do anime funcionar mesmo se a
// AniList cair depois que a home/busca já carregou.
function rememberItems(items) {
  items.forEach((item) => {
    if (item && item.id) cacheSet(`item:${item.id}`, item);
  });
}

export function cachedItem(mappedId) {
  return cacheGet(`item:${mappedId}`);
}

async function postJson(url, payload) {
  const controller =
    typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller
    ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
    : null;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller ? controller.signal : undefined,
    });
    if (!response.ok) throw new Error(`AniList HTTP ${response.status}`);
    const json = await response.json();
    if (!json || json.errors || !json.data) {
      throw new Error("AniList invalid response");
    }
    return json.data;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

// operation: "page" (listas/busca) ou "info" (um anime). O proxy monta a
// query no servidor; no caminho direto, a query vai daqui (PAGE_QUERY /
// INFO_QUERY, definidas abaixo).
async function anilistQuery(cacheKey, operation, variables) {
  const cached = cacheGet(cacheKey);
  if (cached !== undefined) return cached;

  let data;
  try {
    data = await postJson(ANILIST_PROXY_URL, { operation, variables });
  } catch (_) {
    const query = operation === "info" ? INFO_QUERY : PAGE_QUERY;
    data = await postJson(ANILIST_URL, { query, variables });
  }

  cacheSet(cacheKey, data);
  return data;
}

const MEDIA_FIELDS = `
  id
  title { romaji english native }
  coverImage { extraLarge large }
  bannerImage
  description(asHtml: false)
  genres
  averageScore
  seasonYear
  startDate { year }
  episodes
  format
  status
  trailer { id site thumbnail }
  externalLinks { site url type }
  siteUrl
  nextAiringEpisode { episode }
`;

function stripHtml(text) {
  return String(text || "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .trim();
}

export function mapMedia(media) {
  if (!media || !media.id) return null;
  const title =
    (media.title && (media.title.english || media.title.romaji)) ||
    "Sem título";
  const episodes =
    media.episodes ||
    (media.nextAiringEpisode
      ? Math.max(media.nextAiringEpisode.episode - 1, 0)
      : 0);
  const trailerUrl =
    media.trailer && media.trailer.site === "youtube" && media.trailer.id
      ? `https://www.youtube.com/watch?v=${media.trailer.id}`
      : "";
  const externalLinks = (media.externalLinks || [])
    .filter((link) => link && link.url && /^https:\/\//.test(link.url))
    .filter((link) => !link.type || link.type === "STREAMING")
    .map((link) => ({ site: link.site || "Assistir", url: link.url }));

  return {
    id: ANILIST_ID_OFFSET + media.id,
    anilist_id: media.id,
    source: "anilist",
    title,
    category_name: title,
    category_image:
      (media.coverImage &&
        (media.coverImage.extraLarge || media.coverImage.large)) ||
      "",
    banner_image: media.bannerImage || "",
    category_description: stripHtml(media.description),
    category_genres: (media.genres || []).join(", "),
    ano: String(media.seasonYear || (media.startDate && media.startDate.year) || ""),
    episodios: episodes,
    nota: media.averageScore ? (media.averageScore / 10).toFixed(1) : "",
    formato: media.format || "",
    status: media.status || "",
    trailer_url: trailerUrl,
    external_links: externalLinks,
    site_url: media.siteUrl || "",
    tipo: media.format === "MOVIE" ? "filme" : "serie",
  };
}

function mapList(mediaList) {
  const items = (mediaList || []).map(mapMedia).filter(Boolean);
  rememberItems(items);
  return items;
}

function currentSeason(date = new Date()) {
  const month = date.getMonth() + 1;
  const season =
    month <= 3 ? "WINTER" : month <= 6 ? "SPRING" : month <= 9 ? "SUMMER" : "FALL";
  return { season, seasonYear: date.getFullYear() };
}

const PAGE_QUERY = `
  query ($page: Int, $perPage: Int, $sort: [MediaSort], $search: String,
         $season: MediaSeason, $seasonYear: Int, $format: MediaFormat) {
    Page(page: $page, perPage: $perPage) {
      media(type: ANIME, isAdult: false, sort: $sort, search: $search,
            season: $season, seasonYear: $seasonYear, format: $format) {
        ${MEDIA_FIELDS}
      }
    }
  }
`;

async function fetchPage(cacheKey, variables) {
  const data = await anilistQuery(cacheKey, "page", {
    page: 1,
    perPage: 24,
    ...variables,
  });
  return mapList(data.Page && data.Page.media);
}

// Lançamentos da temporada atual, em alta.
export async function anilistLatest() {
  const { season, seasonYear } = currentSeason();
  const items = await fetchPage(`latest:${season}-${seasonYear}`, {
    sort: ["TRENDING_DESC"],
    season,
    seasonYear,
  });
  if (items.length) return items;
  return fetchPage("trending", { sort: ["TRENDING_DESC"] });
}

export async function anilistPopular() {
  return fetchPage("popular", { sort: ["POPULARITY_DESC"], perPage: 18 });
}

export async function anilistSearch(query) {
  const term = String(query || "").replace(/_/g, " ").trim();
  if (!term) return [];
  return fetchPage(`search:${term.toLowerCase()}`, {
    sort: ["SEARCH_MATCH"],
    search: term,
  });
}

export async function anilistCategory(category) {
  const cat = String(category || "").toLowerCase();
  if (cat === "filme") {
    return fetchPage("category:movie", {
      sort: ["POPULARITY_DESC"],
      format: "MOVIE",
    });
  }
  // "serie" (e o antigo "dublado"): séries populares.
  return fetchPage("category:tv", {
    sort: ["POPULARITY_DESC"],
    format: "TV",
  });
}

const INFO_QUERY = `
  query ($id: Int) {
    Media(id: $id, type: ANIME) { ${MEDIA_FIELDS} }
  }
`;

export async function anilistInfo(mappedId) {
  const anilistId = Number(mappedId) - ANILIST_ID_OFFSET;
  if (!Number.isInteger(anilistId) || anilistId <= 0) return [];
  try {
    const data = await anilistQuery(`info:${anilistId}`, "info", {
      id: anilistId,
    });
    const item = mapMedia(data.Media);
    if (!item) return [];
    rememberItems([item]);
    return [item];
  } catch (error) {
    const cached = cachedItem(mappedId);
    if (cached) return [cached];
    throw error;
  }
}

function episodesOf(item) {
  const total = Math.min(item.episodios || 0, MAX_EPISODES_LISTED);
  return Array.from({ length: total }, (_, i) => ({
    id: item.id,
    anilist_id: item.anilist_id,
    source: "anilist",
    video_id: item.id * 1000 + (i + 1),
    episode_number: i + 1,
    title:
      item.formato === "MOVIE"
        ? item.category_name
        : `${item.category_name} - Episódio ${i + 1}`,
    category_name: item.category_name,
    category_image: item.category_image,
    category_description: item.category_description,
    category_genres: item.category_genres,
    ano: item.ano,
    episodios: item.episodios,
    nota: item.nota,
    trailer_url: item.trailer_url,
    external_links: item.external_links,
    site_url: item.site_url,
    location: "",
    locationsd: "",
  }));
}

export async function anilistEpisodesByCategory(mappedId) {
  const [item] = await anilistInfo(mappedId);
  return item ? episodesOf(item) : [];
}

export async function anilistEpisode(videoId) {
  const mappedId = Math.floor(Number(videoId) / 1000);
  const episodes = await anilistEpisodesByCategory(mappedId);
  const episode = episodes.find(
    (e) => String(e.video_id) === String(videoId)
  );
  return episode ? [episode] : [];
}

export async function anilistAdjacentEpisode(videoId, mappedId, direction) {
  const episodes = await anilistEpisodesByCategory(mappedId);
  const index = episodes.findIndex(
    (e) => String(e.video_id) === String(videoId)
  );
  if (index === -1) return [];
  const next = direction === "next" ? episodes[index + 1] : episodes[index - 1];
  return next ? [next] : [];
}

export function isAnilistId(id) {
  return Number(id) > ANILIST_ID_OFFSET;
}

// Interpreta as mesmas URLs que a API antiga recebia (?latest, ?search=...)
// usando a AniList. Retorna null para URLs desconhecidas; lança erro em
// falha da AniList (quem chama decide o fallback).
export async function resolveAnilistRequest(url) {
  const queryString = String(url || "").split("?")[1];
  if (!queryString) return null;
  const params = new URLSearchParams(queryString);

  if (params.has("latest")) return anilistLatest();
  if (params.has("populares")) return anilistPopular();
  if (params.has("search")) return anilistSearch(params.get("search"));
  if (params.has("info")) {
    return isAnilistId(params.get("info"))
      ? anilistInfo(params.get("info"))
      : null;
  }
  if (params.has("categoria")) return anilistCategory(params.get("categoria"));
  if (params.has("cat_id")) {
    return isAnilistId(params.get("cat_id"))
      ? anilistEpisodesByCategory(params.get("cat_id"))
      : null;
  }
  if (params.has("episodios")) {
    const videoId = params.get("episodios");
    if (!isAnilistId(Math.floor(Number(videoId) / 1000))) return null;
    if (params.has("next") || params.has("previous")) {
      return anilistAdjacentEpisode(
        videoId,
        params.get("catid"),
        params.has("next") ? "next" : "previous"
      );
    }
    return anilistEpisode(videoId);
  }
  return null;
}
