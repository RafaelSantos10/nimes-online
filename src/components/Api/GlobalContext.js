import { validId, API_URL } from "./config";
import React, { useState } from "react";
import useFetch from "./useFetch";
import { fetchApiData } from "./apiClient";

export const GlobalContext = React.createContext();

export const GlobalStorage = ({ children }) => {
  const { request, data, error, loading } = useFetch();
  const [episodeId, setEpisodeId] = useState(
    localStorage.getItem("episodeAnimeIdLocal")
  );
  const [animeId, setAnimeId] = useState(localStorage.getItem("localAnimeId"));
  const [currentEpisodeTitle, setCurrentEpisodeTitle] = useState();
  const [description, setDescription] = useState(
    localStorage.getItem("LocalDescription") || ""
  );
  const [genres, setGenres] = useState(localStorage.getItem("LocalGenres") || "");
  const [animeTitle, setAnimeTitle] = useState(
    localStorage.getItem("LocalAnimeTitle") || ""
  );
  const [idImage, setIdImage] = useState(localStorage.getItem("ImageLocalId"));
  const [streamEpisodeVideo, setStreamEpisodeVideo] = useState();
  const [animeNameFormattedSearch, setAnimeNameFormattedSearch] = useState(
    localStorage.getItem("animeSearchName")
  );
  const [animeNameFormatted, setAnimeNameFormatted] = useState();
  const [category, setCategory] = useState(localStorage.getItem("localCategory"));
  const [animeReleaseYear, setAnimeReleaseYear] = useState(
    localStorage.getItem("LocalAnimeReleaseYear") || ""
  );
  const [animeScore, setAnimeScore] = useState(
    localStorage.getItem("LocalAnimeScore") || ""
  );
  const [animeEpisodes, setAnimeEpisodes] = useState(
    localStorage.getItem("LocalAnimeEpisodes") || ""
  );
  const [externalLinks, setExternalLinks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("LocalExternalLinks") || "[]");
    } catch (_) {
      return [];
    }
  });
  const [trailerUrl, setTrailerUrl] = useState(
    localStorage.getItem("LocalTrailerUrl") || ""
  );

  React.useEffect(() => {
    request(`${API_URL}?latest`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
  }, [request]);

  React.useEffect(() => {
    async function fetchAnimeId() {
      if (!animeNameFormatted) return;

      try {
        const responseData = await fetchApiData(
          `${API_URL}?search=${animeNameFormatted}`
        );
        if (Array.isArray(responseData) && responseData.length > 0) {
          setAnimeId(responseData[0].id);
          localStorage.setItem("localAnimeId", responseData[0].id);
        }
      } catch (_) {
        // no-op: mantém o estado anterior quando a API externa falha
      }
    }

    fetchAnimeId();
  }, [animeNameFormatted]);

  React.useEffect(() => {
    async function setInfosDesc() {
      if (!validId(animeId)) return;

      try {
        const responseData = await fetchApiData(
          `${API_URL}?info=${animeId}`
        );

        if (Array.isArray(responseData) && responseData.length > 0) {
          setDescription(responseData[0].category_description);
          setGenres(responseData[0].category_genres);
          setAnimeTitle(responseData[0].category_name);
          setAnimeReleaseYear(responseData[0].ano);
          localStorage.setItem("LocalDescription", responseData[0].category_description);
          localStorage.setItem("LocalGenres", responseData[0].category_genres);
          localStorage.setItem("LocalAnimeTitle", responseData[0].category_name);
          localStorage.setItem("LocalAnimeReleaseYear", responseData[0].ano);
          setAnimeScore(responseData[0].nota || "");
          setAnimeEpisodes(responseData[0].episodios || "");
          setExternalLinks(responseData[0].external_links || []);
          setTrailerUrl(responseData[0].trailer_url || "");
          localStorage.setItem("LocalAnimeScore", responseData[0].nota || "");
          localStorage.setItem(
            "LocalAnimeEpisodes",
            responseData[0].episodios || ""
          );
          localStorage.setItem(
            "LocalExternalLinks",
            JSON.stringify(responseData[0].external_links || [])
          );
          localStorage.setItem(
            "LocalTrailerUrl",
            responseData[0].trailer_url || ""
          );
        }
      } catch (_) {
        // no-op: mantém o estado anterior quando a API externa falha
      }
    }

    setInfosDesc();
  }, [animeId]);

  return (
    <GlobalContext.Provider
      value={{
        data,
        error,
        loading,
        episodeId,
        setEpisodeId,
        currentEpisodeTitle,
        setCurrentEpisodeTitle,
        description,
        setDescription,
        genres,
        setGenres,
        animeTitle,
        setAnimeTitle,
        animeId,
        setAnimeId,
        idImage,
        setIdImage,
        streamEpisodeVideo,
        setStreamEpisodeVideo,
        animeNameFormattedSearch,
        setAnimeNameFormattedSearch,
        category,
        setCategory,
        animeNameFormatted,
        setAnimeNameFormatted,
        animeReleaseYear,
        setAnimeReleaseYear,
        animeScore,
        setAnimeScore,
        animeEpisodes,
        setAnimeEpisodes,
        externalLinks,
        setExternalLinks,
        trailerUrl,
        setTrailerUrl,
      }}
    >
      {children}
    </GlobalContext.Provider>
  );
};
