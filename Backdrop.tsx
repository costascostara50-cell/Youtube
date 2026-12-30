import React from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import { SceneSpec } from "./types";

const INK = "#1f1612";
const k = {
  stroke: INK,
  strokeWidth: 4,
  strokeLinejoin: "round" as const,
  strokeLinecap: "round" as const,
};

const SKY: Record<string, [string, string]> = {
  day: ["#2f8fe0", "#a9daf8"],
  dusk: ["#54408c", "#f39a5c"],
  night: ["#0d1730", "#2b4270"],
  storm: ["#37465a", "#8d9dac"],
  fog: ["#a9b4ba", "#dfe5e6"],
  heat: ["#e08a2c", "#fbe0a0"],
};
const TINT: Record<string, [string, number]> = {
  day: ["#000", 0],
  dusk: ["#5a2a6a", 0.2],
  night: ["#0a1438", 0.5],
  storm: ["#1c2c44", 0.28],
  fog: ["#cfd8da", 0.3],
  heat: ["#f0900c", 0.14],
};

const Cloud: React.FC<{ x: number; y: number; s: number; c: string }> = ({
  x,
  y,
  s,
  c,
}) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M-110 0Q-100 -34 -62 -32Q-46 -66 -8 -56Q24 -74 44 -34Q92 -40 110 0Z"
    fill={c}
  />
);
const Tree: React.FC<{ x: number; y: number; s: number; sway: number }> = ({
  x,
  y,
  s,
  sway,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-16 0V-120H16V0Z" fill="#7a4a26" {...k} />
    <g transform={`rotate(${sway})`}>
      <path
        d="M-120 -120Q-170 -190 -110 -240Q-100 -310 -20 -300Q60 -330 96 -254Q160 -220 124 -150Q96 -90 0 -104Q-80 -84 -120 -120Z"
        fill="#5a9a3e"
        {...k}
      />
      <path
        d="M-84 -236Q-56 -272 -16 -268M20 -262Q54 -262 66 -234M-70 -160Q-40 -184 -6 -168"
        stroke="#86bd5c"
        strokeWidth={12}
        fill="none"
        strokeLinecap="round"
      />
    </g>
  </g>
);
const Win: React.FC<{
  x: number;
  y: number;
  dark: boolean;
  broken?: boolean;
}> = ({ x, y, dark, broken }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 0H70V90H0Z" fill="#f6ecd4" {...k} />
    <path
      d="M9 9H61V81H9Z"
      fill={broken ? "#20262c" : dark ? "#33435a" : "#8fc7e4"}
      {...k}
      strokeWidth={3}
    />
    <path d="M35 9V81M9 45H61" stroke="#f6ecd4" strokeWidth={6} />
    {broken && (
      <path d="M-6 6L76 82M76 6L-6 82" stroke="#a9743c" strokeWidth={13} />
    )}
  </g>
);
const House: React.FC<{
  x: number;
  y: number;
  wall: string;
  flip?: boolean;
  dark: boolean;
  damage?: boolean;
}> = ({ x, y, wall, flip, dark, damage }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
    <path d="M-250 0V-190H70V0Z" fill={wall} {...k} />
    <path d="M-290 -180L-230 -330H120V-180Z" fill="#8f5233" {...k} />
    <path
      d="M-270 -230H110M-250 -280H110M-180 -330V-280M-60 -330V-280M-120 -280V-230M0 -280V-230M-200 -230V-180M-70 -230V-180"
      stroke="#5e3019"
      strokeWidth={4}
    />
    <path d="M40 0V-220L160 -350L280 -220V0Z" fill={wall} {...k} />
    <path
      d="M10 -196L160 -372L310 -196L292 -180L160 -334L28 -180Z"
      fill="#7a3f27"
      {...k}
    />
    {damage && (
      <path
        d="M-180 -300L-110 -316L-60 -260L-96 -214L-170 -236Z"
        fill="#221a16"
        {...k}
      />
    )}
    <Win x={-210} y={-130} dark={dark} broken={damage} />
    <Win x={-90} y={-130} dark={dark} />
    <Win x={190} y={-140} dark={dark} broken={damage} />
    <path d="M90 0V-130H160V0Z" fill="#8a3324" {...k} />
    <circle cx={148} cy={-62} r={5} fill="#f0c94a" />
  </g>
);

const Hedge: React.FC<{ y: number }> = ({ y }) => (
  <path
    d={`M-40 ${y}${Array.from({ length: 17 }, (_, i) => `Q${-10 + i * 125} ${y - 62} ${85 + i * 125} ${y - 20}`).join("")}V${y + 20}H-40Z`}
    fill="#3f7d36"
    {...k}
  />
);

export const Backdrop: React.FC<{ s: SceneSpec; len: number }> = ({
  s,
  len,
}) => {
  const f = useCurrentFrame();
  const time = s.time ?? "day";
  const bg = s.bg ?? "street";
  const dark = time === "night";
  const [a, b] = SKY[time];
  const wind = (s.weather ?? []).includes("wind") ? (s.power ?? 1) : 0;
  const sway = Math.sin(f * 0.06) * (1 + wind * 4) + wind * 6;
  const cc = time === "storm" ? "#5d6b7b" : dark ? "#3a4c78" : "#fff";
  const snow = interpolate(f, [0, len], [s.snow ?? 0, s.snowTo ?? s.snow ?? 0]);
  const grass = snow > 0.05 ? "#eef5f9" : "#7cc04f";
  const id = `sky-${time}`;
  const sky = (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect x={-100} y={-100} width={2120} height={1280} fill={`url(#${id})`} />
      {dark &&
        Array.from({ length: 40 }, (_, i) => (
          <circle
            key={i}
            cx={random(`sx${i}`) * 1920}
            cy={random(`sy${i}`) * 520}
            r={1.5 + random(`sr${i}`) * 2.5}
            fill="#fff"
            opacity={0.5 + 0.5 * Math.sin(f * 0.05 + i)}
          />
        ))}
      {dark && <circle cx={1560} cy={300} r={52} fill="#f4ecc8" />}
      {time === "heat" && (
        <circle
          cx={1500}
          cy={330}
          r={84 + Math.sin(f * 0.1) * 4}
          fill="#fff3bd"
          stroke="#f7b32b"
          strokeWidth={10}
        />
      )}
      {[0, 1, 2, 3, 4].map((i) => {
        const span = 2500;
        const x =
          ((random(`cx${i}`) * span +
            i * 480 +
            f * (0.4 + wind * 3) * (1 + i * 0.12)) %
            span) -
          280;
        return (
          <Cloud
            key={i}
            x={x}
            y={200 + random(`cy${i}`) * 240}
            s={(time === "storm" ? 2.1 : 0.9) + random(`cs${i}`) * 0.6}
            c={cc}
          />
        );
      })}
    </g>
  );
  const drift =
    snow > 0
      ? (y: number) => (
          <path
            d={`M-60 1140V${y - snow * 240}Q300 ${y - snow * 240 - 40} 660 ${y - snow * 235}T1380 ${y - snow * 250}T2000 ${y - snow * 235}V1140Z`}
            fill="#f4f9fc"
            {...k}
          />
        )
      : () => null;

  let land: React.ReactNode = null;
  if (bg === "street")
    land = (
      <g>
        <Tree x={130} y={690} s={1.15} sway={sway} />
        <Tree x={900} y={690} s={1.3} sway={sway * 0.9} />
        <Tree x={1800} y={690} s={1.05} sway={sway * 1.1} />
        <House x={440} y={690} wall="#e9d0a2" dark={dark} damage={s.damage} />
        <House
          x={1400}
          y={690}
          wall="#f3e2bc"
          flip
          dark={dark}
          damage={s.damage}
        />
        <Hedge y={690} />
        <path d="M-40 700H1960V790H-40Z" fill={grass} />
        <path
          d="M-40 722H1960"
          stroke={snow > 0.05 ? "#fff" : "#9bd66c"}
          strokeWidth={10}
        />
        <path d="M-40 786H1960V812H-40Z" fill="#cfcac0" {...k} />
        <path d="M-40 812H1960V1000H-40Z" fill="#5b6068" {...k} />
        <path d="M-40 996H1960V1100H-40Z" fill="#cbc2b0" {...k} />
        <path
          d="M260 1000L210 1100M900 1000L880 1100M1540 1000L1580 1100"
          stroke="#8d8576"
          strokeWidth={5}
        />
        {snow > 0.05 &&
          [440, 1400].map((x) => (
            <path
              key={x}
              transform={`translate(${x} 690) scale(${x > 1000 ? -1 : 1} 1)`}
              d="M-290 -186L-236 -350Q-60 -372 60 -350L160 -392L306 -200L160 -350L40 -210Q-120 -230 -290 -186Z"
              fill="#fff"
              {...k}
            />
          ))}
        {drift(1010)}
      </g>
    );
  if (bg === "hills")
    land = (
      <g>
        <path
          d="M-40 700Q260 470 620 620T1240 560T1960 640V1140H-40Z"
          fill={snow > 0.05 ? "#dbe9f1" : "#6fa95a"}
          {...k}
        />
        <path
          d="M-40 800Q400 640 900 760T1960 720V1140H-40Z"
          fill={snow > 0.05 ? "#e8f2f7" : "#7cbc56"}
          {...k}
        />
        <Tree x={260} y={790} s={0.9} sway={sway} />
        <Tree x={1560} y={790} s={1.1} sway={sway} />
        <path
          d="M-40 880Q600 820 1200 880T1960 850V1140H-40Z"
          fill={grass}
          {...k}
        />
        {drift(1010)}
      </g>
    );
  if (bg === "coast")
    land = (
      <g>
        <path d="M-40 640H1960V1140H-40Z" fill="#2f82b8" {...k} />
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            d={Array.from(
              { length: 22 },
              (_, j) =>
                `${j ? "Q" : "M"}${j * 100 - 150 + Math.sin(f * 0.04 + i) * 40} ${690 + i * 52 - (j % 2 ? 16 + wind * 16 : 0)}${j ? ` ${j * 100 - 100 + Math.sin(f * 0.04 + i) * 40} ${690 + i * 52}` : ""}`,
            ).join("")}
            stroke="#a7d9ee"
            strokeWidth={7}
            fill="none"
          />
        ))}
        <path
          d="M-40 900Q500 850 1100 910T1960 890V1140H-40Z"
          fill={snow > 0.05 ? "#eef5f9" : "#ecd69a"}
          {...k}
        />
        {drift(1010)}
      </g>
    );
  if (bg === "city")
    land = (
      <g>
        {Array.from({ length: 13 }, (_, i) => {
          const h = 240 + random(`b${i}`) * 300;
          const x = i * 156 - 30;
          return (
            <g key={i}>
              <path
                d={`M${x} 860V${860 - h}H${x + 140}V860Z`}
                fill={["#a99c8c", "#8b97a3", "#b98d6c"][i % 3]}
                {...k}
              />
              {Array.from({ length: Math.floor(h / 62) }, (_, r) => (
                <path
                  key={r}
                  d={`M${x + 18} ${884 - h + r * 58}h28v30h-28zM${x + 56} ${884 - h + r * 58}h28v30h-28zM${x + 94} ${884 - h + r * 58}h28v30h-28z`}
                  fill={dark ? "#27324a" : "#9cd0e8"}
                  stroke={INK}
                  strokeWidth={2.5}
                />
              ))}
            </g>
          );
        })}
        <path d="M-40 850H1960V1140H-40Z" fill="#5b6068" {...k} />
        <path d="M-40 990H1960V1140H-40Z" fill="#cbc2b0" {...k} />
        {drift(1010)}
      </g>
    );
  if (bg === "room")
    return (
      <g>
        <defs>
          <clipPath id="pane">
            <rect x={1240} y={320} width={400} height={330} />
          </clipPath>
        </defs>
        <rect
          x={-100}
          y={-100}
          width={2120}
          height={1000}
          fill={dark ? "#5b6386" : "#e9d3a6"}
        />
        {Array.from({ length: 17 }, (_, i) => (
          <path
            key={i}
            d={`M${i * 124} -100V900`}
            stroke={dark ? "#4d5576" : "#dcc290"}
            strokeWidth={10}
          />
        ))}
        <g clipPath="url(#pane)">
          {sky}
          <path d="M1200 620Q1440 540 1700 610V700H1200Z" fill={grass} {...k} />
          <Lightning s={s} />
          <Weather s={s} />
          {s.flood || s.floodTo ? (
            <rect
              x={1240}
              y={
                650 -
                330 *
                  interpolate(
                    f,
                    [0, len],
                    [s.flood ?? 0, s.floodTo ?? s.flood ?? 0],
                  )
              }
              width={400}
              height={400}
              fill="#3f8fc4"
              opacity={0.85}
            />
          ) : null}
          {snow > 0 && (
            <rect
              x={1240}
              y={650 - 330 * snow}
              width={400}
              height={400}
              fill="#f4f9fc"
            />
          )}
        </g>
        <path
          d="M1240 320H1640V650H1240ZM1440 320V650M1240 485H1640"
          fill="none"
          stroke="#f6ecd4"
          strokeWidth={20}
        />
        <path d="M1228 308H1652V662H1228Z" fill="none" {...k} />
        {s.damage && (
          <path
            d="M1210 380L1670 440M1210 600L1670 520"
            stroke="#a9743c"
            strokeWidth={44}
          />
        )}
        <path d="M-100 850H2020V1180H-100Z" fill="#a9743c" {...k} />
        <path d="M-100 830H2020V856H-100Z" fill="#f6ecd4" {...k} />
        <path
          d="M-100 920H2020M-100 1000H2020M300 856V920M1100 856V920M700 920V1000M1500 920V1000"
          stroke="#7d5024"
          strokeWidth={4}
        />
      </g>
    );
  if (bg === "plain")
    return (
      <g>
        <rect x={-100} y={-100} width={2120} height={1280} fill={b} />
        <rect x={-100} y={900} width={2120} height={300} fill="#cbb48a" />
        <path d="M-100 900H2020" {...k} />
      </g>
    );
  return (
    <g>
      {sky}
      {land}
    </g>
  );
};

export const Weather: React.FC<{ s: SceneSpec }> = ({ s }) => {
  const f = useCurrentFrame();
  const w = s.weather ?? [];
  const p = s.power ?? 1;
  const gust = w.includes("wind") ? 0.55 : 0.14;
  const n = (base: number) => Math.round(base * Math.min(p, 2));
  const fall = (key: string, i: number, speed: number, drift: number) => {
    const y =
      ((random(`${key}y${i}`) * 1300 +
        f * speed * (0.8 + random(`${key}v${i}`) * 0.4)) %
        1300) -
      110;
    const x =
      ((((random(`${key}x${i}`) * 2300 + y * drift) % 2300) + 2300) % 2300) -
      180;
    return [x, y];
  };
  return (
    <g>
      {w.includes("rain") && (
        <path
          d={Array.from({ length: n(150) }, (_, i) => {
            const [x, y] = fall("r", i, 44, gust);
            return `M${x.toFixed(0)} ${y.toFixed(0)}l${(42 * gust).toFixed(0)} 42`;
          }).join("")}
          stroke="#d5ecf8"
          strokeWidth={4}
          strokeLinecap="round"
          opacity={0.75}
        />
      )}
      {w.includes("snow") &&
        Array.from({ length: n(110) }, (_, i) => {
          const [x, y] = fall("s", i, 7 + p * 3, gust);
          return (
            <circle
              key={i}
              cx={x + Math.sin(f * 0.05 + i) * 16}
              cy={y}
              r={4 + random(`sz${i}`) * 7}
              fill="#fff"
            />
          );
        })}
      {w.includes("hail") &&
        Array.from({ length: n(45) }, (_, i) => {
          const [x, y] = fall("h", i, 38, gust);
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={10 + random(`hz${i}`) * 13}
              fill="#e6f5fb"
              stroke={INK}
              strokeWidth={3}
            />
          );
        })}
      {w.includes("wind") &&
        Array.from({ length: n(16) }, (_, i) => {
          const x =
            ((random(`wx${i}`) * 2600 +
              f * (30 + p * 18) * (0.7 + random(`wv${i}`) * 0.6)) %
              2600) -
            340;
          const y = 270 + random(`wy${i}`) * 640 + Math.sin(f * 0.1 + i) * 14;
          return i % 3 ? (
            <path
              key={i}
              d={`M${x} ${y}q90 -22 180 0t150 -6`}
              stroke="#fff"
              strokeWidth={5}
              fill="none"
              opacity={0.6}
              strokeLinecap="round"
            />
          ) : (
            <path
              key={i}
              transform={`translate(${x} ${y}) rotate(${f * 14 + i * 40})`}
              d="M-18 0Q0 -16 18 0Q0 16 -18 0Z"
              fill="#c9782b"
              stroke={INK}
              strokeWidth={3}
            />
          );
        })}
      {w.includes("dust") &&
        Array.from({ length: n(9) }, (_, i) => (
          <ellipse
            key={i}
            cx={((random(`dx${i}`) * 2700 + f * (12 + p * 8)) % 2700) - 380}
            cy={400 + random(`dy${i}`) * 560}
            rx={330}
            ry={90}
            fill="#c99a54"
            opacity={0.38}
          />
        ))}
      {w.includes("fog") &&
        Array.from({ length: n(8) }, (_, i) => (
          <ellipse
            key={i}
            cx={
              ((random(`fx${i}`) * 2800 + f * 1.6 * (1 + (i % 3))) % 2800) - 440
            }
            cy={470 + random(`fy${i}`) * 520}
            rx={460}
            ry={95}
            fill="#eef2f3"
            opacity={0.42}
          />
        ))}
    </g>
  );
};

export const Lightning: React.FC<{ s: SceneSpec }> = ({ s }) => {
  const f = useCurrentFrame();
  const p = s.power ?? 1;
  if (!s.weather?.includes("lightning")) return null;
  const cycle = Math.max(24, Math.round(75 / p));
  const t = f % cycle;
  const c = Math.floor(f / cycle);
  if (t > 9) return null;
  let x = 250 + random(`lx${c}`) * 1420,
    y = -20,
    d = `M${x} ${y}`;
  for (let i = 0; i < 8; i++) {
    x += (random(`lj${c}${i}`) - 0.5) * 170;
    y += 95;
    d += `L${x} ${y}`;
  }
  return (
    <g opacity={t === 3 ? 0.3 : 1 - t / 11}>
      <rect
        x={-100}
        y={-100}
        width={2120}
        height={1280}
        fill="#fff"
        opacity={0.3}
      />
      <path
        d={d}
        stroke={INK}
        strokeWidth={24}
        fill="none"
        strokeLinejoin="round"
      />
      <path
        d={d}
        stroke="#fff27a"
        strokeWidth={13}
        fill="none"
        strokeLinejoin="round"
      />
    </g>
  );
};

export const Water: React.FC<{ s: SceneSpec; len: number }> = ({ s, len }) => {
  const f = useCurrentFrame();
  const level = interpolate(
    f,
    [0, len],
    [s.flood ?? 0, s.floodTo ?? s.flood ?? 0],
  );
  if (level <= 0 || s.bg === "room") return null;
  const y = 1010 - level * 520;
  const wave = (o: number, amp: number) =>
    `M-120 ${y + o}` +
    Array.from(
      { length: 18 },
      (_, i) =>
        `q60 ${(i % 2 ? amp : -amp) * (1 + 0.3 * Math.sin(f * 0.1))} 120 0`,
    ).join("") +
    "V1200H-120Z";
  return (
    <g>
      <path
        d={wave(0, 16)}
        transform={`translate(${Math.sin(f * 0.05) * 40} 0)`}
        fill="#3f8fc4"
        stroke={INK}
        strokeWidth={4}
        opacity={0.86}
      />
      <path
        d={wave(46, 12)}
        transform={`translate(${-Math.sin(f * 0.05) * 40} 0)`}
        fill="#2c719f"
        opacity={0.6}
      />
    </g>
  );
};

// Full strength over the background, lighter over the characters, so they stand out.
export const Tint: React.FC<{ s: SceneSpec; part: "back" | "all" }> = ({
  s,
  part,
}) => {
  const [c, o] = TINT[s.time ?? "day"];
  return o ? (
    <rect
      x={-400}
      y={-400}
      width={2720}
      height={1880}
      fill={c}
      opacity={o * (part === "back" ? 0.75 : 0.3)}
    />
  ) : null;
};
