// Proxy server-side (Vercel Function) para a AniList.
//
// Por que existe: chamando graphql.anilist.co direto do navegador, alguns
// visitantes/redes caem no bloqueio anti-robô (Cloudflare) da AniList e o
// site mostra o catálogo local de exemplo. Passando por aqui, a chamada sai
// do servidor da Vercel e o catálogo real carrega para todo mundo. Se este
// proxy falhar, o cliente tenta a AniList direto e, por último, o catálogo
// local — o site nunca quebra.
//
// Não é um proxy GraphQL aberto: só aceita as duas operações que o site usa
// ("page" e "info"), com variáveis validadas e limitadas. As queries são
// montadas aqui, nunca vêm do cliente.

const ANILIST_URL = "https://graphql.anilist.co";
const CACHE_TTL_MS = 10 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 8000;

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

const QUERIES = {
  page: `
    query ($page: Int, $perPage: Int, $sort: [MediaSort], $search: String,
           $season: MediaSeason, $seasonYear: Int, $format: MediaFormat) {
      Page(page: $page, perPage: $perPage) {
        media(type: ANIME, isAdult: false, sort: $sort, search: $search,
              season: $season, seasonYear: $seasonYear, format: $format) {
          ${MEDIA_FIELDS}
        }
      }
    }
  `,
  info: `
    query ($id: Int) {
      Media(id: $id, type: ANIME) { ${MEDIA_FIELDS} }
    }
  `,
};

const ALLOWED_SORTS = new Set(["TRENDING_DESC", "POPULARITY_DESC", "SEARCH_MATCH"]);
const ALLOWED_SEASONS = new Set(["WINTER", "SPRING", "SUMMER", "FALL"]);
const ALLOWED_FORMATS = new Set(["TV", "MOVIE"]);

// Cache em memória da instância (some quando a função esfria, tudo bem):
// segura o rate limit da AniList quando vários visitantes abrem a home.
const cache = new Map();

function cacheGet(key) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.value;
  if (hit) cache.delete(key);
  return undefined;
}

function cacheSet(key, value) {
  if (cache.size > 200) cache.clear();
  cache.set(key, { at: Date.now(), value });
}

// Valida e devolve só as variáveis permitidas; null = pedido inválido.
function sanitizeVariables(operation, variables) {
  const vars = variables && typeof variables === "object" ? variables : {};

  if (operation === "info") {
    const id = Number(vars.id);
    if (!Number.isInteger(id) || id <= 0) return null;
    return { id };
  }

  if (operation !== "page") return null;

  const clean = { page: 1, perPage: 24 };

  if (vars.perPage !== undefined) {
    const perPage = Number(vars.perPage);
    if (!Number.isInteger(perPage) || perPage < 1 || perPage > 24) return null;
    clean.perPage = perPage;
  }

  if (vars.sort !== undefined) {
    if (!Array.isArray(vars.sort) || vars.sort.length > 2) return null;
    if (!vars.sort.every((sort) => ALLOWED_SORTS.has(sort))) return null;
    clean.sort = vars.sort;
  }

  if (vars.search !== undefined) {
    if (typeof vars.search !== "string" || vars.search.length > 80) return null;
    clean.search = vars.search;
  }

  if (vars.season !== undefined) {
    if (!ALLOWED_SEASONS.has(vars.season)) return null;
    clean.season = vars.season;
  }

  if (vars.seasonYear !== undefined) {
    const year = Number(vars.seasonYear);
    if (!Number.isInteger(year) || year < 1900 || year > 2100) return null;
    clean.seasonYear = year;
  }

  if (vars.format !== undefined) {
    if (!ALLOWED_FORMATS.has(vars.format)) return null;
    clean.format = vars.format;
  }

  return clean;
}

async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "method not allowed" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch (_) {
      body = null;
    }
  }

  const operation = body && body.operation;
  const query = QUERIES[operation];
  const variables = query ? sanitizeVariables(operation, body.variables) : null;
  if (!query || !variables) {
    return res.status(400).json({ error: "invalid operation or variables" });
  }

  const cacheKey = `${operation}:${JSON.stringify(variables)}`;
  const cached = cacheGet(cacheKey);
  if (cached !== undefined) {
    return res.status(200).json({ data: cached });
  }

  const controller =
    typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller
    ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
    : null;

  try {
    const response = await fetch(ANILIST_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "User-Agent": "NimesOnline/1.0 (catalogo via AniList)",
      },
      body: JSON.stringify({ query, variables }),
      signal: controller ? controller.signal : undefined,
    });

    if (!response.ok) {
      return res.status(502).json({ error: `anilist http ${response.status}` });
    }

    const json = await response.json().catch(() => null);
    if (!json || json.errors || !json.data) {
      return res.status(502).json({ error: "anilist invalid response" });
    }

    cacheSet(cacheKey, json.data);
    return res.status(200).json({ data: json.data });
  } catch (_) {
    return res.status(502).json({ error: "anilist unreachable" });
  } finally {
    if (timer) clearTimeout(timer);
  }
}

module.exports = handler;
module.exports.sanitizeVariables = sanitizeVariables;
module.exports.QUERIES = QUERIES;
