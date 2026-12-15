import { validId, API_URL } from "../../Api/config";
import React, { useMemo, useState } from "react";
import ReactPlayer from "react-player";
import Container from "react-bootstrap/Container";
import useFetch from "../../Api/useFetch";
import VideoDescription from "../../VideoDescription";
import VideoControl from "../../VideoControl";
import { GlobalContext } from "../../Api/GlobalContext";
import WhereToWatch from "../../WhereToWatch";

function Video() {
  const { request, data, error } = useFetch();
  const [link, setLink] = useState();
  const [episode, setEpisode] = useState(null);
  const {
    episodeId,
    setAnimeId,
    setCurrentEpisodeTitle,
    setAnimeNameFormatted,
    animeNameFormatted,
  } = React.useContext(GlobalContext);

  React.useEffect(() => {
    setLink(undefined);
    if (!validId(episodeId)) return;

    request(`${API_URL}?episodios=${episodeId}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
  }, [episodeId, request]);

  React.useEffect(() => {
    if (!Array.isArray(data) || data.length === 0) return;

    setLink(data[0].locationsd || data[0].location || "");
    setEpisode(data[0]);
    if (data[0].id) {
      setAnimeId(data[0].id);
      localStorage.setItem("localAnimeId", data[0].id);
    }

    const rawTitle = data[0].title || "";
    setCurrentEpisodeTitle(rawTitle);

    let normalizedTitle = rawTitle
      .replace(/[^a-zA-Z 0-9]+/gm, "_")
      .replace(/\s+/g, "_")
      .replace(/.Ep[a-zA-Z]+...../gm, "")
      .toLowerCase();

    if (rawTitle.length > 50) {
      const [first = "", second = ""] = rawTitle.split(" ");
      normalizedTitle = `${first} ${second}`
        .replace(/[^a-zA-Z 0-9]+/gm, "_")
        .replace(/\s+/g, "_")
        .replace(/.Ep[a-zA-Z]+...../gm, "")
        .toLowerCase();
    }

    setAnimeNameFormatted(normalizedTitle);
  }, [data, setAnimeId, setAnimeNameFormatted, setCurrentEpisodeTitle]);

  const animName = useMemo(() => animeNameFormatted || "", [animeNameFormatted]);

  if (error) return <p role="alert" style={{ margin: "8rem 1rem 2rem" }}>{error}</p>;
  if (data === null) return null;
  if (Array.isArray(data) && data.length === 0) {
    return (
      <p role="alert" style={{ margin: "8rem 1rem 2rem" }}>
        Episódio não encontrado. Volte para a página inicial e escolha um anime
        do catálogo.
      </p>
    );
  }
  if (link === undefined) return null;

  return (
    <>
      <Container style={{ marginTop: "8rem" }}>
        {link ? (
          <ReactPlayer playing={false} width="100%" controls={true} url={link} />
        ) : (
          <div
            style={{
              background: "#111",
              color: "#f2f2f2",
              border: "1px solid #FAD82D",
              borderRadius: "8px",
              padding: "3rem 1.5rem",
              textAlign: "center",
            }}
          >
            <h2 style={{ color: "#FAD82D" }}>
              {episode && episode.source === "anilist"
                ? "Assista na plataforma oficial"
                : "Modo demonstração estático"}
            </h2>
            <p>
              {episode && episode.source === "anilist"
                ? "O Nimes Online é um catálogo: os episódios ficam nas plataformas oficiais abaixo."
                : "Este episódio é um item de exemplo do catálogo local, sem vídeo real."}
            </p>
            <WhereToWatch links={episode ? episode.external_links : []} />
            {episode && episode.trailer_url ? (
              <div style={{ marginTop: "1rem", textAlign: "left" }}>
                <h3 style={{ color: "#FAD82D" }}>Trailer oficial</h3>
                <ReactPlayer
                  playing={false}
                  width="100%"
                  controls={true}
                  url={episode.trailer_url}
                />
              </div>
            ) : null}
          </div>
        )}
        <VideoControl />
      </Container>
      <Container>
        <VideoDescription animName={animName} />
      </Container>
    </>
  );
}

export default Video;
