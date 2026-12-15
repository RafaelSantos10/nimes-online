# Nimes Online — catálogo AniList com fallback local

O site dependia de uma API externa (`appanimeplus.tk`) que saiu do ar.
Agora o catálogo é **real, via AniList** (API pública e gratuita, sem
chave): lançamentos da temporada, populares, busca, página do anime com
capa, sinopse, nota, gêneros, ano, quantidade de episódios, trailer
oficial e botões "onde assistir" com os links oficiais (Crunchyroll,
Netflix etc.). Não há streaming de episódios no site.

Se a AniList falhar (rede, timeout, limite de requisições), o site cai
automaticamente para o **catálogo local de exemplo** — nunca quebra.
As respostas da AniList ficam em cache por 10 minutos no navegador para
respeitar o limite de requisições dela.

## Como rodar no seu computador

Você precisa do [Node.js](https://nodejs.org) instalado. Na pasta do projeto:

```bash
npm install   # só na primeira vez: baixa as dependências
npm start     # abre o site em http://localhost:3000
```

Para parar, aperte `Ctrl + C` no terminal.

## Como gerar a versão de publicação (build)

```bash
npm run build
```

Isso cria a pasta `build/` com o site pronto. Para testar essa versão
localmente: `npx serve -s build`.

## Como publicar na Vercel depois

O projeto já tem `vercel.json` configurado (build `npm run build`, pasta
`build`, rotas redirecionando para o `index.html`). Então é só:

1. Subir as alterações para o seu repositório no GitHub
   (`git add .`, `git commit`, `git push`).
2. Se o projeto já está conectado na Vercel, o deploy novo acontece
   sozinho a cada push. Se não estiver: em vercel.com, **Add New →
   Project**, importe o repositório e aceite as configurações padrão.
3. **Importante:** confira se NÃO existe a variável `REACT_APP_API_URL`
   nas configurações do projeto na Vercel (Settings → Environment
   Variables). Se ela existir apontando para a API antiga, apague —
   sem ela, o site usa o modo estático.

## Como trocar os animes de exemplo pelos seus

Edite o arquivo `src/components/Api/staticData.js`, na lista
`RAW_CATALOG`. Cada anime é um item assim:

```js
{ id: 1, category_name: "Nome do Anime", ano: "2021", tipo: "serie",
  episodios: 12, category_genres: "Ação, Fantasia",
  category_description: "Sinopse do anime..." },
```

- `id`: número único, não pode repetir.
- `tipo`: `"serie"`, `"filme"` (aparece em Filmes) ou `"dublado"`
  (aparece em Dublados).
- `episodios`: quantos episódios aparecem na página do anime.
- A capa é gerada automaticamente (fundo colorido com o nome). Se você
  tiver imagens próprias, adicione `category_image: "URL ou caminho da
  imagem"` no item.

A busca procura pelo nome e pelos gêneros, sem se importar com acento
ou maiúsculas.

## E se um dia eu tiver uma API de verdade?

Crie um arquivo `.env` na raiz do projeto (veja o `.env.example`):

```
REACT_APP_API_URL=https://sua-api.exemplo/play-api.php
REACT_APP_IMAGE_URL=https://sua-cdn.exemplo/img
```

Com `REACT_APP_API_URL` definida, o site volta a buscar os dados na API
(nos mesmos formatos de antes: `?latest`, `?populares`, `?search=`,
`?info=`, `?categoria=`, `?cat_id=`, `?episodios=`) e ignora o catálogo
local. Sem a variável, fica no modo estático.

## O que foi alterado

- `src/components/Api/staticData.js` — **novo**: catálogo local de
  exemplo (22 animes) + funções que respondem como a API antiga.
- `src/components/Api/apiClient.js` — **novo**: decide entre dados
  locais (padrão) e API real (se `REACT_APP_API_URL` estiver definida).
- `src/components/Api/config.js` — API antiga removida do padrão;
  nova função `imageUrl()` para capas locais ou da CDN.
- `src/components/Api/useFetch.js`, `GlobalContext.js`,
  `VideoControl/index.js` — passaram a usar o `apiClient`.
- Cards, slider, categoria, busca e página do anime — capas via
  `imageUrl()` (sem depender da CDN morta).
- Página de vídeo — sem link de vídeo, mostra aviso de demonstração
  em vez de player quebrado; episódio inexistente mostra mensagem.
- `.env.example` — atualizado explicando o modo estático.
