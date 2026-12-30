import React from "react";
import { Composition, Still } from "remotion";
import { Film } from "./Film";
import { Thumb, ThumbSpec } from "./Thumb";
import { FilmData } from "./types";
import raw from "./data.json";
import thumbs from "../film/thumbs.json";

const data = raw as unknown as FilmData;

export const Root: React.FC = () => (
  <>
    <Composition
      id="Film"
      component={Film}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={data.duration}
      defaultProps={{ data }}
    />
    {(thumbs as unknown as ThumbSpec[]).map((thumb, i) => (
      <Still
        key={i}
        id={`Thumb${i + 1}`}
        component={Thumb}
        width={1920}
        height={1080}
        defaultProps={{ thumb }}
      />
    ))}
  </>
);
