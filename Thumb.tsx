import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import "./fonts";
import { Scene } from "./Scene";
import { SceneSpec } from "./types";

const fontFamily = "Montserrat";

export type ThumbSpec = {
  text: string; // 1-3 words
  yellow?: string; // the one word shown in yellow
  side: "left" | "right"; // corner for the text, opposite the character
  size?: number; // letter height in px, default 215
  frame?: number; // moment of the animation to freeze, default 81
  scene: Omit<SceneSpec, "start" | "end">;
};

export const Thumb: React.FC<{ thumb: ThumbSpec }> = ({ thumb }) => (
  <AbsoluteFill>
    <Sequence from={-(thumb.frame ?? 81)}>
      <Scene s={{ ...thumb.scene, start: 0, end: 120 }} />
    </Sequence>
    <div
      style={{
        position: "absolute",
        top: 34,
        [thumb.side]: 56,
        textAlign: thumb.side,
        maxWidth: 1250,
        fontFamily,
        fontWeight: 900,
        fontSize: thumb.size ?? 215,
        lineHeight: 0.98,
        letterSpacing: -6,
        color: "#fff",
        WebkitTextStroke: "34px #120c08",
        paintOrder: "stroke fill",
        strokeLinejoin: "round",
        filter: "drop-shadow(0 10px 6px rgba(0,0,0,.45))",
      }}
    >
      {thumb.text
        .toUpperCase()
        .split(" ")
        .map((w, i) => (
          <span
            key={i}
            style={{
              color: w === thumb.yellow?.toUpperCase() ? "#ffc814" : "#fff",
            }}
          >
            {i ? " " : ""}
            {w}
          </span>
        ))}
    </div>
  </AbsoluteFill>
);
