// Modo estático é o padrão: sem REACT_APP_API_URL definida, o site usa
// o catálogo local de staticData.js e não depende de nenhuma API externa.
// Para voltar a usar uma API real, defina REACT_APP_API_URL (e, se precisar,
// REACT_APP_IMAGE_URL) num arquivo .env ou nas variáveis da Vercel.
export const API_URL = process.env.REACT_APP_API_URL || "";
export const STATIC_MODE = !API_URL;
export const IMAGE_URL = (process.env.REACT_APP_IMAGE_URL || "").replace(/\/$/, "");
export const API_ERROR = "Não foi possível carregar os dados. O serviço está indisponível. Tente novamente mais tarde.";

// Monta a URL final de uma imagem. Aceita data URI, URL completa e
// caminho local (modo estático) ou nome de arquivo servido pela CDN
// antiga (quando REACT_APP_IMAGE_URL está definida).
export function imageUrl(categoryImage) {
  if (!categoryImage) return "";
  const value = String(categoryImage);
  if (/^(data:|blob:|https?:\/\/|\/)/.test(value)) return value;
  return IMAGE_URL ? `${IMAGE_URL}/${value}` : value;
}

export function validId(value) {
  return value != null && /^\d+$/.test(String(value)) && Number(value) > 0;
}
