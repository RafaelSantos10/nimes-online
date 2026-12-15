import { STATIC_MODE } from "./config";
import { resolveStaticRequest } from "./staticData";
import { resolveAnilistRequest } from "./anilist";

// Ponto único de acesso a dados.
// - Padrão (sem REACT_APP_API_URL): catálogo real da AniList; se a
//   AniList falhar (rede, timeout, rate limit) ou voltar vazia numa
//   lista da home/categoria, cai automaticamente para o catálogo
//   estático local — o site nunca quebra.
// - Com REACT_APP_API_URL definida: faz fetch de verdade na API
//   configurada, como antes.
// Lança erro apenas quando nem AniList nem catálogo local resolvem a
// URL, para o useFetch mostrar a mensagem de erro.
export async function fetchApiData(url, options) {
  if (STATIC_MODE) {
    try {
      const anilist = await resolveAnilistRequest(url);
      if (anilist !== null) {
        const isSearch = String(url).includes("search=");
        if (anilist.length > 0 || isSearch) return anilist;
        // Lista vazia fora de busca: tenta o catálogo local abaixo.
      }
    } catch (_) {
      // AniList indisponível: fallback local abaixo.
    }

    const local = resolveStaticRequest(url);
    if (local !== null) return local;
    // URL desconhecida: segue para o fetch abaixo (comportamento antigo).
  }

  const response = await fetch(url, options);
  if (!response.ok) throw new Error("Request failed");
  const json = await response.json();
  if (json === null) return [];
  if (!Array.isArray(json)) throw new Error("Invalid API response");
  return json;
}
