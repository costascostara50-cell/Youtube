import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Mood, Pose, PuppetSpec } from "./types";
import { Prop } from "./Props";

export const INK = "#1f1612";
const WOOD = "#f0b06c";
const GRAIN = "#c98542";
const JOINT = "#8a4227";
const line = {
  stroke: INK,
  strokeWidth: 4,
  strokeLinejoin: "round" as const,
  strokeLinecap: "round" as const,
};
const grain = (c: string) => ({
  stroke: c,
  strokeWidth: 2,
  fill: "none",
  strokeLinecap: "round" as const,
});

const Joint: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={JOINT} {...line} />
    <path
      d={`M${-r * 0.4} ${-r * 0.8}Q${-r * 0.7} 0 ${-r * 0.4} ${r * 0.8}M${r * 0.3} ${-r * 0.85}Q${r * 0.55} 0 ${r * 0.3} ${r * 0.85}`}
      {...grain("#5c2814")}
    />
  </g>
);

// Brow: [inner end y, outer end y]. Mouth: path, plus an optional open mouth.
const FACES: Record<
  Mood,
  {
    brow: [number, number];
    mouth: string;
    open?: boolean;
    tongue?: string;
    eye: number;
    lid?: number;
  }
> = {
  happy: {
    brow: [-37, -36],
    mouth: "M-30 34Q0 40 44 34Q40 66 6 66Q-26 62 -30 34Z",
    open: true,
    eye: 1,
  },
  calm: { brow: [-34, -32], mouth: "M-38 34Q4 62 44 32", eye: 1 },
  worried: { brow: [-41, -28], mouth: "M-24 48Q6 32 36 48", eye: 1.05 },
  scared: {
    brow: [-44, -29],
    mouth: "M-22 58Q-20 34 6 34Q34 34 36 58Q22 50 6 51Q-10 50 -22 58Z",
    open: true,
    eye: 1.2,
  },
  shocked: {
    brow: [-46, -42],
    mouth: "M6 32Q26 32 26 52Q26 72 6 72Q-14 72 -14 52Q-14 32 6 32Z",
    open: true,
    eye: 1.35,
  },
  angry: { brow: [-26, -42], mouth: "M-24 50Q6 36 36 50", eye: 0.95 },
  tired: { brow: [-36, -28], mouth: "M-18 46Q8 42 30 47", eye: 1, lid: 0.5 },
  smug: { brow: [-30, -40], mouth: "M-16 46Q20 52 40 32", eye: 1, lid: 0.35 },
  sad: { brow: [-42, -27], mouth: "M-22 52Q6 34 34 52", eye: 1, lid: 0.2 },
  determined: { brow: [-28, -38], mouth: "M-20 44L34 42", eye: 1 },
};

// Spiral curls along the hairline, as in the reference picture.
const CURLS: [number, number, number][] = [
  [-70, 14, 16],
  [-78, -10, 17],
  [-72, -36, 18],
  [-56, -58, 19],
  [-34, -74, 19],
  [-10, -84, 19],
  [16, -85, 19],
  [40, -76, 19],
  [60, -58, 19],
  [74, -36, 18],
  [79, -10, 17],
  [72, 14, 16],
  [-46, -50, 14],
  [-24, -64, 15],
  [2, -69, 15],
  [27, -64, 15],
  [49, -50, 14],
];
const Curls: React.FC = () => (
  <g>
    {CURLS.map(([x, y, r], i) => (
      <g key={i} transform={`translate(${x} ${y}) rotate(${i * 47})`}>
        <circle r={r} fill="#6b3a1e" {...line} strokeWidth={3.5} />
        <path
          d={`M${-r * 0.6} 0A${r * 0.6} ${r * 0.6} 0 1 1 ${r * 0.45} ${r * 0.3}A${r * 0.35} ${r * 0.35} 0 1 1 ${-r * 0.1} ${-r * 0.2}`}
          {...grain("#3a1c0c")}
          strokeWidth={3}
        />
      </g>
    ))}
  </g>
);

export const Head: React.FC<{
  who: "A" | "B";
  mood: Mood;
  face: number;
  blink: boolean;
  sweat: boolean;
  wear: string[];
  frame: number;
}> = ({ who, mood, face, blink, sweat, wear, frame }) => {
  const f = FACES[mood];
  const dx = face * 18;
  const hat = wear.includes("hat");
  const cap = wear.includes("cap");
  const hood = wear.includes("hood");
  return (
    <g>
      {hood && <circle r={97} cy={2} fill="#d9a514" {...line} />}
      {who === "B" && !hood && (
        <ellipse
          cx={face > 0 ? -82 : 82}
          cy={6}
          rx={13}
          ry={19}
          fill={WOOD}
          {...line}
        />
      )}
      <circle r={82} fill={WOOD} {...line} />
      <path
        d="M36 -72A82 82 0 0 1 36 72A95 95 0 0 0 36 -72Z"
        fill="#dc9550"
        opacity={0.75}
      />
      <path
        d="M-58 -30Q-64 10 -52 46M-40 -66Q-46 -10 -38 62M-18 -74Q-14 -40 -20 -8M-14 60Q-18 70 -14 78M12 -76Q8 -40 14 -14M34 -70Q42 -20 36 26M58 -46Q64 4 54 48M22 66L22 76"
        {...grain(GRAIN)}
      />
      <g transform="translate(46 -44)">
        <ellipse rx={9} ry={12} {...grain(GRAIN)} />
        <ellipse rx={4} ry={6} {...grain(GRAIN)} />
      </g>
      {who === "B" && (
        <path
          d="M-62 -26Q-54 -52 -30 -62"
          stroke="#fbe0ba"
          strokeWidth={9}
          fill="none"
          strokeLinecap="round"
        />
      )}
      {who === "A" && !hood && <Curls />}
      <g transform={`translate(${dx} 0)`}>
        {[-24, 28].map((x, i) => {
          const out = i === 0 ? -1 : 1;
          return (
            <g key={x}>
              <g
                transform={`translate(${x} -6) scale(${f.eye} ${blink ? 0.1 : f.eye})`}
              >
                <ellipse rx={8.5} ry={13.5} fill="#120d0a" />
                <circle cx={-2} cy={-5} r={3.8} fill="#fff" />
              </g>
              {f.lid && !blink ? (
                <path
                  d={`M${x - 12} -22h24v${28 * f.lid}h-24Z`}
                  fill="#e6a35e"
                />
              ) : null}
              <path
                d={`M${x - out * 13} ${f.brow[0] + 4}Q${x} ${(f.brow[0] + f.brow[1]) / 2 - 7} ${x + out * 16} ${f.brow[1] + 5}`}
                stroke="#4a1f10"
                strokeWidth={8}
                fill="none"
                strokeLinecap="round"
              />
            </g>
          );
        })}
        <path
          d={
            face < -0.2
              ? "M2 -10Q-22 22 -14 26Q0 32 8 24Q9 8 2 -10Z"
              : "M4 -10Q28 22 20 26Q4 32 -6 24Q-6 8 4 -10Z"
          }
          fill="#eba862"
          {...line}
        />
        <path
          d={f.mouth}
          fill={f.open ? "#6d1313" : "none"}
          {...line}
          strokeWidth={4.5}
        />
        {mood === "happy" && (
          <path d="M-27 37Q0 42 41 37L38 46Q4 50 -24 46Z" fill="#fff" />
        )}
      </g>
      {sweat &&
        [0, 1].map((i) => {
          const t = ((frame + i * 22) % 45) / 45;
          return (
            <path
              key={i}
              d="M0 -11Q9 3 0 7Q-9 3 0 -11Z"
              transform={`translate(${(i ? 62 : -64) + face * 6} ${-26 + t * 44}) scale(1.4)`}
              fill="#8fd6f5"
              stroke={INK}
              strokeWidth={2}
              opacity={interpolate(t, [0, 0.15, 0.8, 1], [0, 1, 1, 0])}
            />
          );
        })}
      {hat && (
        <g>
          <path
            d="M-80 -34Q-78 -108 0 -110Q78 -108 80 -34Z"
            fill="#c8452f"
            {...line}
          />
          <path
            d="M-86 -46Q0 -66 86 -46L86 -22Q0 -42 -86 -22Z"
            fill="#a83522"
            {...line}
          />
          <path
            d="M-40 -100L-46 -58M0 -108L0 -62M40 -100L46 -58"
            {...grain("#7c2414")}
          />
          <circle cy={-114} r={14} fill="#f3ead7" {...line} />
        </g>
      )}
      {cap && (
        <g>
          <path
            d="M-78 -38Q-74 -106 0 -108Q74 -106 78 -38Z"
            fill="#e2791f"
            {...line}
          />
          <path
            d={
              face < 0
                ? "M40 -44Q-60 -60 -116 -30Q-50 -30 40 -34Z"
                : "M-40 -44Q60 -60 116 -30Q50 -30 -40 -34Z"
            }
            fill="#bd5f10"
            {...line}
          />
        </g>
      )}
      {wear.includes("goggles") && (
        <g transform={`translate(${dx} -6)`}>
          <path d="M-60 -16h124v32h-124z" fill="#3b4650" {...line} />
          <path
            d="M-48 -9h42v18h-42zM10 -9h42v18h-42z"
            fill="#a9def0"
            {...line}
            strokeWidth={3}
          />
        </g>
      )}
    </g>
  );
};

// [upper left, fore left, upper right, fore right], degrees; positive lifts outward.
const arms = (pose: Pose, t: number): [number, number, number, number] => {
  const w = Math.sin(t * 0.09) * 2;
  const step = Math.sin(t * (pose === "run" ? 0.42 : 0.24));
  switch (pose) {
    case "walk":
      return [12 + step * 24, -10, 12 - step * 24, -10];
    case "run":
      return [20 + step * 45, -50, 20 - step * 45, -50];
    case "wave":
      return [10 + w, -4, 125, 30 + Math.sin(t * 0.35) * 24];
    case "point":
      return [10 + w, -4, 88 + w, 0];
    case "hold":
      return [10 + w, -4, 42 + w, 62];
    case "carry":
      return [26 + w, -62, 26 + w, -62];
    case "shrug":
      return [30 + w, 66, 30 + w, 66];
    case "cheer":
      return [
        140 + Math.sin(t * 0.3) * 10,
        14,
        140 - Math.sin(t * 0.3) * 10,
        14,
      ];
    case "brace":
      return [118 + w * 2, 34, 118 - w * 2, 34];
    case "hug":
      return [18 + w, -88, 18 + w, -88];
    case "dig":
      return [30 + step * 14, -50, 34 + step * 14, -40];
    case "lookup":
      return [10 + w, -4, 120, 52];
    case "sit":
      return [14 + w, -36, 14 + w, -36];
    default:
      return [11 + w, -5, 11 - w, -5];
  }
};

export const Puppet: React.FC<PuppetSpec & { len: number }> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const who = p.who ?? "A";
  const s = p.s ?? 1.25;
  const from = p.x ?? 960;
  const x =
    p.to === undefined ? from : interpolate(frame, [0, p.len], [from, p.to]);
  const face = p.face ?? (p.to === undefined ? 0 : Math.sign(p.to - from));
  const pose = p.pose ?? (p.to === undefined ? "stand" : "walk");
  const switchAt = Math.round(p.len * (p.at2 ?? 0.5));
  const changed = Boolean(p.mood2) && frame >= switchAt;
  const mood = changed ? p.mood2! : (p.mood ?? "calm");
  const wear = p.wear ?? [];
  // Pop on entry and again when the mood changes: squash, stretch, wooden wobble.
  const since = changed ? frame - switchAt : frame;
  const pop = spring({
    frame: since,
    fps,
    config: { damping: 7, stiffness: 190, mass: 0.6 },
  });
  const sq = 1 + (1 - pop) * (changed ? 0.13 : 0.06);
  const wobble = Math.sin(since * 0.8) * 5 * Math.exp(-since / 9);
  const moving = pose === "walk" || pose === "run";
  const rate = pose === "run" ? 0.42 : 0.24;
  const bob = moving
    ? -Math.abs(Math.sin(frame * rate)) * (pose === "run" ? 16 : 9)
    : Math.sin(frame * 0.07) * 1.6;
  const swing = moving
    ? Math.sin(frame * rate) * (pose === "run" ? 36 : 22)
    : 0;
  const a = arms(pose, frame);
  const shiver = mood === "scared" ? Math.sin(frame * 1.7) * 1.8 : 0;
  const shirt =
    who === "A"
      ? ["#3b9a86", "#24705f", "#2f8271"]
      : ["#f6eedc", "#cdbd98", "#e3d6b8"];
  const legs = who === "A" ? ["#a98a5a", "#7b6038"] : ["#4672a5", "#2c4d78"];
  const coat = wear.includes("coat")
    ? ["#d9a514", "#a2770a", "#bd8d0c"]
    : shirt;
  const sit = pose === "sit";
  const drop = sit ? 100 : 0;

  const arm = (side: -1 | 1) => {
    const [u, l] = side < 0 ? [a[0], a[1]] : [a[2], a[3]];
    // Both arms are drawn as the left one, so side 1 is mirrored.
    return (
      <g
        transform={`translate(${side * 67} -322) scale(${-side} 1) rotate(${u})`}
      >
        <path d="M-15 -2L15 -2L20 62L-20 62Z" fill={coat[0]} {...line} />
        <path d="M-5 10L-8 52M6 12L7 50" {...grain(coat[1])} />
        <g transform={`translate(0 70) rotate(${l})`}>
          <path
            d="M-9 0h18v58h-18z"
            fill={wear.includes("coat") ? coat[0] : WOOD}
            {...line}
          />
          <path d="M-2 12v36" {...grain(GRAIN)} />
          <Joint x={0} y={0} r={16} />
          {side > 0 && p.hold && (
            <g transform={`translate(0 84) rotate(${-u - l}) scale(-1 1)`}>
              <Prop name={p.hold} frame={frame} level={0.6} held />
            </g>
          )}
          <Joint x={0} y={59} r={11} />
          <circle cy={84} r={20} fill={WOOD} {...line} />
          <path d="M-7 72Q-10 84 -6 96M5 70Q9 84 5 98" {...grain(GRAIN)} />
        </g>
        <Joint x={0} y={0} r={19} />
      </g>
    );
  };
  const leg = (side: -1 | 1) => {
    const h = sit ? 0 : side * swing;
    const k = moving
      ? Math.max(0, -side * Math.sin(frame * rate + 0.9)) *
        38 *
        (face < 0 ? -1 : 1)
      : 0;
    const shoe = (
      <g transform={`translate(0 ${sit ? 22 : 74})`}>
        <path
          d="M-21 27L-21 6Q-20 -2 0 -2Q20 -2 23 12L23 27Z"
          fill="#6f3120"
          {...line}
        />
        <path d="M-21 21h44" {...line} strokeWidth={3} />
      </g>
    );
    if (sit)
      return (
        <g transform={`translate(${side * 34} -178)`}>
          <path d="M-21 0h42v44h-42z" fill={legs[0]} {...line} />
          <Joint x={0} y={40} r={20} />
          <g transform="translate(0 34)">{shoe}</g>
        </g>
      );
    return (
      <g transform={`translate(${side * 29} -176) rotate(${h})`}>
        <path d="M-21 -4h42l-2 76h-38z" fill={legs[0]} {...line} />
        <path d="M-9 8Q-12 34 -8 62M7 8Q10 34 6 62" {...grain(legs[1])} />
        <g transform={`translate(0 75) rotate(${k})`}>
          <path d="M-19 0h38l-2 76h-34z" fill={legs[0]} {...line} />
          <path d="M-7 24L-5 66M7 24L6 66" {...grain(legs[1])} />
          {shoe}
          <Joint x={0} y={0} r={19} />
        </g>
      </g>
    );
  };
  const lie = pose === "lie";
  return (
    <g transform={`translate(${x + shiver} ${p.y ?? 970}) scale(${s})`}>
      <ellipse cy={2} rx={lie ? 230 : 112} ry={11} fill="#000" opacity={0.28} />
      <g
        transform={
          lie
            ? "translate(210 -92) rotate(-90)"
            : `translate(0 ${bob}) rotate(${wobble * 0.5}) scale(${2 - sq} ${sq})`
        }
      >
        <g transform={`translate(0 ${drop})`}>
          {wear.includes("backpack") && (
            <path
              d="M-80 -336Q-84 -356 -60 -354L60 -354Q84 -356 80 -336L84 -200Q0 -180 -84 -200Z"
              fill="#8a5a2b"
              {...line}
            />
          )}
          {leg(-1)}
          {leg(1)}
          <path d="M-13 -376h26v36h-26z" fill="#d9934e" {...line} />
          <path
            d="M-57 -346Q0 -354 57 -346L55 -178L-55 -178Z"
            fill={coat[0]}
            {...line}
          />
          <path d="M36 -347L57 -346L55 -178L34 -178Z" fill={coat[2]} />
          <path
            d="M-40 -326Q-44 -260 -40 -196M-24 -318L-26 -206M-8 -322Q-4 -262 -10 -192M10 -316L12 -210M26 -326Q22 -258 28 -194M44 -320L43 -200"
            {...grain(coat[1])}
          />
          <path d="M-26 -350Q0 -318 26 -350" fill={coat[2]} {...line} />
          {wear.includes("coat") ? (
            <path
              d="M0 -330V-160M-57 -190L-62 -150H62L57 -190"
              fill={coat[0]}
              {...line}
            />
          ) : (
            <path
              d="M-55 -178H55V-160Q50 -146 0 -146Q-50 -146 -55 -160Z"
              fill={legs[0]}
              {...line}
            />
          )}
          {wear.includes("backpack") && (
            <path
              d="M-44 -348L-40 -210M44 -348L40 -210"
              stroke="#5f3b18"
              strokeWidth={11}
            />
          )}
          {arm(-1)}
          {arm(1)}
          <g
            transform={`translate(0 -435) rotate(${wobble + Math.sin(frame * 0.05) * 1.5 + (pose === "lookup" ? -7 : 0)})`}
          >
            <Head
              who={who}
              mood={mood}
              face={face}
              blink={(frame + (who === "A" ? 0 : 37)) % 97 < 4}
              sweat={p.sweat ?? false}
              wear={wear}
              frame={frame}
            />
          </g>
          {wear.includes("scarf") && (
            <g>
              <path
                d="M-48 -360Q0 -336 48 -360L50 -334Q0 -308 -50 -334Z"
                fill="#b9382c"
                {...line}
              />
              <path
                d="M18 -330L40 -334L46 -262L22 -262Z"
                fill="#b9382c"
                {...line}
              />
            </g>
          )}
          {wear.includes("blanket") && (
            <path
              d="M-92 -330Q0 -376 92 -330L112 -150Q0 -120 -112 -150Z"
              fill="#7a5fa3"
              {...line}
            />
          )}
        </g>
      </g>
    </g>
  );
};
