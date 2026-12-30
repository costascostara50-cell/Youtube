import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import "./fonts";
import { Scene } from "./Scene";
import { Caption, DayMark, FilmData } from "./types";

const fontFamily = "Comic Neue";
const DARK = "#1f1612";
const BAR = 54;
const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
const outlined = (px: number): React.CSSProperties => ({
  fontFamily,
  fontWeight: 700,
  color: "#fff",
  WebkitTextStroke: `${px * 2}px ${DARK}`,
  paintOrder: "stroke fill",
  strokeLinejoin: "round",
});

const Captions: React.FC<{ list: Caption[] }> = ({ list }) => {
  const f = useCurrentFrame();
  const i = list.findIndex((c, n) => {
    const prev = list[n - 1];
    const next = list[n + 1];
    return f >= inAt(c, prev) && f < outAt(c, next);
  });
  if (i < 0) return null;
  const c = list[i];
  const a = inAt(c, list[i - 1]);
  const b = outAt(c, list[i + 1]);
  // With no pause: fade out over the last 3 frames, in over the first 3.
  const fi = Math.max(1, Math.min(6, a < c.start ? c.start - a : 3));
  const fo = Math.max(1, Math.min(6, b > c.end ? b - c.end : 3));
  const o = Math.min(
    interpolate(f, [a, a + fi], [0, 1], clamp),
    interpolate(f, [b - fo, b], [1, 0], clamp),
  );
  return (
    <div
      style={{
        ...outlined(8),
        position: "absolute",
        top: BAR + 40,
        left: 260,
        width: 1400,
        textAlign: "center",
        fontSize: 60,
        lineHeight: 1.25,
        whiteSpace: "pre",
        opacity: o,
      }}
    >
      {c.text}
    </div>
  );
};
// The pause between two captions is shared, so they never overlap.
const inAt = (c: Caption, prev?: Caption) =>
  c.start -
  Math.min(6, prev ? Math.max(0, Math.floor((c.start - prev.end) / 2)) : 6);
const outAt = (c: Caption, next?: Caption) => {
  const room = next ? inAt(next, c) : Infinity;
  return Math.min(room, Math.max(c.end + 6, c.start + 30));
};

const DayCounter: React.FC<{ days: DayMark[] }> = ({ days }) => {
  const f = useCurrentFrame();
  let i = 0;
  while (i + 1 < days.length && f >= days[i + 1].start) i++;
  const d = days[i];
  if (!d) return null;
  const from = i ? days[i - 1].day : d.day;
  const n = Math.round(
    interpolate(f, [d.start, d.start + 10], [from, d.day], clamp),
  );
  return (
    <div
      style={{
        ...outlined(6),
        position: "absolute",
        top: BAR + 40,
        left: 40,
        fontSize: 48,
        lineHeight: 1.25,
        whiteSpace: "pre",
      }}
    >
      {d.word} {n}
    </div>
  );
};

export const Film: React.FC<{ data: FilmData }> = ({ data }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    {data.scenes.map((s, i) => (
      <Sequence
        key={i}
        from={s.start}
        durationInFrames={Math.max(1, s.end - s.start)}
      >
        <Scene s={s} />
      </Sequence>
    ))}
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: 0,
          width: "100%",
          height: BAR,
          background: "#000",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 0,
          width: "100%",
          height: BAR,
          background: "#000",
        }}
      />
    </AbsoluteFill>
    <Captions list={data.captions} />
    <DayCounter days={data.days} />
    {data.audio && <Audio src={staticFile(data.audio)} />}
  </AbsoluteFill>
);
