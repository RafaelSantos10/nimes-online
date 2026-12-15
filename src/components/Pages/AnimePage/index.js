import { validId, API_URL, imageUrl } from "../../Api/config";
import React from "react";
import { Card, Col, Container, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import { GlobalContext } from "../../Api/GlobalContext";
import useFetch from "../../Api/useFetch";
import SpinnerComponent from "../../Spinner";
import Styles from "./Custom.module.css";
import WhereToWatch from "../../WhereToWatch";
import ReactPlayer from "react-player";

function AnimePage() {
  const { request, data, loading, error } = useFetch();
  const Global = React.useContext(GlobalContext);

  React.useEffect(() => {
    if (!validId(Global.animeId)) return;

    request(`${API_URL}?cat_id=${Global.animeId}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
  }, [Global.animeId, request]);

  if (error) return <p role="alert" style={{ margin: "8rem 1rem 2rem" }}>{error}</p>;
  if (Global.genres === null && Global.description === null && loading === null) {
    return null;
  }

  return (
    <>
      <Container className={Styles.containerMain}>
        <Row>
          <Col md="auto">
            <img
              alt={Global.animeTitle}
              src={imageUrl(Global.idImage)}
            />
          </Col>
          <Col className={Styles.animeTitle}>
            <h1>{Global.animeTitle}</h1>
            <span>{Global.genres}</span>
            <div style={{ color: "#f2f2f2", margin: "0.5rem 0" }}>
              {Global.animeReleaseYear ? <span>{Global.animeReleaseYear} </span> : null}
              {Global.animeScore ? <span>· ⭐ {Global.animeScore} </span> : null}
              {Global.animeEpisodes ? (
                <span>· {Global.animeEpisodes} episódio(s)</span>
              ) : null}
            </div>
            <div>
              <p>{Global.description}</p>
            </div>
            <WhereToWatch links={Global.externalLinks} />
          </Col>
        </Row>
      </Container>
      {Global.trailerUrl ? (
        <Container style={{ marginBottom: "1rem" }}>
          <h3 style={{ color: "#FAD82D" }}>Trailer oficial</h3>
          <ReactPlayer
            playing={false}
            width="100%"
            controls={true}
            url={Global.trailerUrl}
          />
        </Container>
      ) : null}
      <Container>
        {loading ? (
          <SpinnerComponent />
        ) : (
          Array.isArray(data) &&
          data.map((item) => {
            return (
              <Link
                to="/video"
                className={Styles.linkStyle}
                key={item.video_id}
                onClick={function () {
                  Global.setEpisodeId(item.video_id);
                  localStorage.setItem("episodeAnimeIdLocal", item.video_id);
                }}
              >
                <Card border="warning" bg="dark" text="light">
                  <Card.Body>
                    <h4>{item.title}</h4>
                  </Card.Body>
                </Card>
              </Link>
            );
          })
        )}
      </Container>
    </>
  );
}

export default AnimePage;
