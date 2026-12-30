import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Backdrop, Lightning, Tint, Water, Weather } from "./Backdrop";
import { Prop } from "./Props";
import { Puppet } from "./Puppet";
import { PropSpec, SceneSpec } from "./types";
import * as custom from "../film/custom";

export const Scene: React.FC<{ s: SceneSpec }> = ({ s }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const len = Math.max(1, s.end - s.start);
  const [z0, z1] = s.zoom ?? [1, 1.06];
  let z = interpolate(f, [0, len], [z0, z1], {
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });
  if (s.snap !== undefined)
    z *=
      1 +
      0.28 *
        spring({
          frame: f - s.snap * len,
          fps,
          config: { damping: 14, stiffness: 260 },
        });
  const [fx, fy] = s.focus ?? [960, 1000];
  const sh = s.shake ?? 0;
  const jx = (random(`jx${f}`) - 0.5) * sh * 2;
  const jy = (random(`jy${f}`) - 0.5) * sh * 2;
  const props = (front: boolean) =>
    (s.props ?? [])
      .filter((p) => Boolean(p.front) === front)
      .map((p: PropSpec, i) => {
        const pop = spring({
          frame: f - i * 3,
          fps,
          config: { damping: 9, stiffness: 170 },
        });
        const level = interpolate(
          f,
          [0, len],
          [p.level ?? 0.6, p.levelTo ?? p.level ?? 0.6],
        );
        return (
          <g
            key={i}
            transform={`translate(${p.x} ${p.y ?? 970}) rotate(${p.rot ?? 0}) scale(${p.s ?? 1}) scale(${2 - (0.9 + pop * 0.1)} ${0.9 + pop * 0.1})`}
          >
            <Prop name={p.name} frame={f} level={level} />
          </g>
        );
      });
  const Custom = s.custom
    ? (custom as Record<string, React.FC<{ s: SceneSpec; len: number }>>)[
        s.custom
      ]
    : null;
  if (s.custom && !Custom)
    throw new Error(`film/custom.tsx has no component called ${s.custom}`);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill>
        <svg viewBox="0 0 1920 1080" width="100%" height="100%">
          <g
            transform={`translate(${fx + jx} ${fy + jy}) scale(${z}) translate(${-fx} ${-fy})`}
          >
            <Backdrop s={s} len={len} />
            <Tint s={s} part="back" />
            {s.bg !== "room" && <Lightning s={s} />}
            {props(false)}
            {Custom && <Custom s={s} len={len} />}
            {(s.puppets ?? []).map((p, i) => (
              <Puppet key={i} {...p} len={len} />
            ))}
            {props(true)}
            <Water s={s} len={len} />
          </g>
          {s.bg !== "room" && <Weather s={s} />}
          <Tint s={s} part="all" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
