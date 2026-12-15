import { mapMedia, ANILIST_ID_OFFSET } from "./anilist";
import { fetchApiData } from "./apiClient";

afterEach(() => {
  jest.restoreAllMocks();
  delete global.fetch;
  sessionStorage.clear();
});

test("mapMedia converts AniList media to the site format", () => {
  const item = mapMedia({
    id: 21,
    title: { romaji: "One Piece", english: "One Piece" },
    coverImage: { extraLarge: "https://img.example/op.jpg" },
    description: "Luffy<br>pirata",
    genres: ["Action", "Adventure"],
    averageScore: 87,
    seasonYear: 1999,
    episodes: 1100,
    format: "TV",
    trailer: { id: "abc", site: "youtube" },
    externalLinks: [
      { site: "Crunchyroll", url: "https://crunchyroll.example/op", type: "STREAMING" },
      { site: "Twitter", url: "https://twitter.example/op", type: "SOCIAL" },
    ],
    siteUrl: "https://anilist.co/anime/21",
  });
  expect(item.id).toBe(ANILIST_ID_OFFSET + 21);
  expect(item.category_name).toBe("One Piece");
  expect(item.category_image).toBe("https://img.example/op.jpg");
  expect(item.category_description).toContain("Luffy");
  expect(item.nota).toBe("8.7");
  expect(item.episodios).toBe(1100);
  expect(item.trailer_url).toBe("https://www.youtube.com/watch?v=abc");
  expect(item.external_links).toEqual([
    { site: "Crunchyroll", url: "https://crunchyroll.example/op" },
  ]);
});

test("AniList failure falls back to the static catalog", async () => {
  global.fetch = jest.fn(() => Promise.reject(new Error("offline")));
  const latest = await fetchApiData("?latest");
  expect(latest.length).toBeGreaterThan(0);
  expect(latest[0].category_name).toBeTruthy();
});

test("AniList success returns real catalog items", async () => {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: async () => ({
        data: {
          Page: {
            media: [
              {
                id: 154587,
                title: { romaji: "Sousou no Frieren", english: "Frieren" },
                coverImage: { extraLarge: "https://img.example/f.jpg" },
                description: "Elfa maga",
                genres: ["Adventure"],
                averageScore: 91,
                seasonYear: 2023,
                episodes: 28,
                format: "TV",
                externalLinks: [],
              },
            ],
          },
        },
      }),
    })
  );
  const results = await fetchApiData("?search=frieren");
  expect(results).toHaveLength(1);
  expect(results[0].category_name).toBe("Frieren");
  expect(results[0].source).toBe("anilist");
});

test("proxy failure falls through to direct AniList", async () => {
  const urls = [];
  global.fetch = jest.fn((url) => {
    urls.push(url);
    if (url === "/api/anilist") {
      return Promise.resolve({ ok: false, status: 502, json: async () => ({}) });
    }
    return Promise.resolve({
      ok: true,
      json: async () => ({
        data: {
          Page: {
            media: [
              {
                id: 21,
                title: { romaji: "One Piece", english: "One Piece" },
                coverImage: { extraLarge: "https://img.example/op.jpg" },
                description: "Piratas",
                genres: ["Action"],
                averageScore: 87,
                seasonYear: 1999,
                episodes: 1100,
                format: "TV",
                externalLinks: [],
              },
            ],
          },
        },
      }),
    });
  });
  const results = await fetchApiData("?search=one_piece_proxy");
  expect(urls).toEqual(["/api/anilist", "https://graphql.anilist.co"]);
  expect(results).toHaveLength(1);
  expect(results[0].category_name).toBe("One Piece");
});

test("empty AniList search stays empty (no static noise)", async () => {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: async () => ({ data: { Page: { media: [] } } }),
    })
  );
  const results = await fetchApiData("?search=zzzznada");
  expect(results).toEqual([]);
});
