import React from "react";
import { Composition, registerRoot } from "remotion";
import { HeroFilm } from "./trustcheck-film";

function FilmRoot() {
  return <Composition id="TrustCheckHero" component={HeroFilm} durationInFrames={300} fps={60} width={1280} height={720} />;
}

registerRoot(FilmRoot);
