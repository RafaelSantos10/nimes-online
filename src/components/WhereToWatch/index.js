import React from "react";
import Button from "react-bootstrap/Button";

// Botões "onde assistir" com os links oficiais externos da AniList
// (Crunchyroll, Netflix etc.). Sem links, não renderiza nada.
function WhereToWatch({ links }) {
  const valid = (links || []).filter(
    (link) => link && link.url && /^https:\/\//.test(link.url)
  );
  if (!valid.length) return null;

  return (
    <div style={{ margin: "1rem 0" }}>
      <h3 style={{ color: "#FAD82D" }}>Onde assistir</h3>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        {valid.map((link) => (
          <Button
            key={link.url}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            variant="warning"
          >
            ▶ {link.site}
          </Button>
        ))}
      </div>
    </div>
  );
}

export default WhereToWatch;
