import { STATIC_MODE } from "./config";
import { resolveStaticRequest } from "./staticData";

// Ponto único de acesso a dados.
// - Modo estático (padrão): responde com o catálogo local de staticData.js,
//   interpretando as mesmas URLs da API antiga (?latest, ?search=, ...).
// - Com REACT_APP_API_URL definida: faz fetch de verdade na API configurada.
// Lança erro em falha de rede/HTTP ou resposta que não seja uma lista,
// para o useFetch mostrar a mensagem de erro como antes.
export async function fetchApiData(url, options) {
  if (STATIC_MODE) {
    const local = resolveStaticRequest(url);
    if (local !== null) return local;
  }

  const response = await fetch(url, options);
  if (!response.ok) throw new Error("Request failed");
  const json = await response.json();
  if (json === null) return [];
  if (!Array.isArray(json)) throw new Error("Invalid API response");
  return json;
}
