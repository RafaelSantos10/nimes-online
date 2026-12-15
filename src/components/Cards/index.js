import { imageUrl } from "../Api/config";
import React from "react";
import Card from "react-bootstrap/Card";
import Col from "react-bootstrap/Col";
import { Ratio } from "react-bootstrap";
import { GlobalContext } from "../Api/GlobalContext";
import SpinnerComponent from "../Spinner";
import { Link } from "react-router-dom";
import styles from "./Custom.module.css";

function Cards() {
  const Global = React.useContext(GlobalContext);

  if (Global.error) return <p role="alert">{Global.error}</p>;
  if (Global.data === null && Global.loading === null) return null;
  if (Global.loading) return <SpinnerComponent />;
  if (!Array.isArray(Global.data) || Global.data.length === 0) return null;

  return (
    <>
      {Global.data.map((data, index) => (
        <Col key={index} xs={6} md={2}>
          <Link
            to="/anime"
            style={{ textDecoration: "none", color: "#f2f2f2" }}
            onClick={function () {
              localStorage.setItem("ImageLocalId", data.category_image);
              if (data.id) {
                Global.setAnimeId(data.id);
                localStorage.setItem("localAnimeId", data.id);
              }
              if (data.category_name) {
                Global.setAnimeTitle(data.category_name);
                localStorage.setItem("LocalAnimeTitle", data.category_name);
              }
              Global.setIdImage(data.category_image);
              
            }}
          >
            <Card className={styles.cardsCustom} variant="dark">
              <Ratio aspectRatio="1x1">
                <Card.Img
                  src={imageUrl(data.category_image)}
                  alt={data.title || data.category_name}
                />
              </Ratio>
              <Card.Body>
                <Card.Title className={styles.cardTitleCustom}>
                  {data.title || data.category_name}
                </Card.Title>
              </Card.Body>
            </Card>
          </Link>
        </Col>
      ))}
    </>
  );
}

export default Cards;
