import React from "react";

const INK = "#1f1612";
const k = {
  stroke: INK,
  strokeWidth: 4,
  strokeLinejoin: "round" as const,
  strokeLinecap: "round" as const,
};
type P = { name: string; frame: number; level?: number; held?: boolean };

const lvl = (l: number, top: number, bottom: number) =>
  bottom - (bottom - top) * l;

// Every prop stands on y=0, about 60-300 px tall. Held props are gripped at (0,0).
const DRAW: Record<string, (p: { l: number; f: number }) => React.ReactNode> = {
  jar: ({ l }) => (
    <g>
      <path
        d="M-38 -104H38V-8Q38 0 30 0H-30Q-38 0 -38 -8Z"
        fill="#dff3fa"
        {...k}
      />
      <path
        d={`M-35 ${lvl(l, -94, -4)}H35V-8Q35 -3 30 -3H-30Q-35 -3 -35 -8Z`}
        fill="#4aa3d8"
      />
      <path d="M-42 -120H42V-102H-42Z" fill="#c9a04a" {...k} />
      <path
        d="M-26 -90V-30"
        stroke="#fff"
        strokeWidth={7}
        strokeLinecap="round"
      />
    </g>
  ),
  gauge: ({ l }) => (
    <g>
      <path d="M-22 -240H22V0H-22Z" fill="#f5efdf" {...k} />
      <path d={`M-12 ${lvl(l, -226, -10)}H12V-10H-12Z`} fill="#d8402c" />
      {Array.from({ length: 9 }, (_, i) => (
        <path
          key={i}
          d={`M-22 ${-24 - i * 24}h${i % 2 ? 10 : 17}`}
          {...k}
          strokeWidth={3}
        />
      ))}
    </g>
  ),
  notebook: () => (
    <g>
      <path d="M-46 -62H46V0H-46Z" fill="#fbf6e6" {...k} />
      <path
        d="M0 -62V0M-38 -46H-10M-38 -32H-10M-38 -18H-16M10 -46H38M10 -32H38"
        {...k}
        strokeWidth={3}
      />
    </g>
  ),
  candle: ({ f }) => (
    <g>
      <path d="M-14 -70H14V0H-14Z" fill="#f4ead0" {...k} />
      <path d="M0 -70V-80" {...k} />
      <path
        d={`M0 ${-116 + Math.sin(f * 0.5) * 4}Q17 -90 0 -78Q-17 -90 0 -116Z`}
        fill="#f7b32b"
        {...k}
        strokeWidth={3}
      />
    </g>
  ),
  lantern: ({ f }) => (
    <g>
      <path d="M-24 -88Q0 -126 24 -88" fill="none" {...k} />
      <path d="M-30 -88H30L24 0H-24Z" fill="#46545e" {...k} />
      <path
        d="M-18 -74H18L14 -14H-14Z"
        fill={f % 40 < 38 ? "#ffd866" : "#e0b040"}
        {...k}
        strokeWidth={3}
      />
    </g>
  ),
  torch: () => (
    <g>
      <path d="M-8 -14H54V14H-8Z" fill="#333b44" {...k} />
      <path d="M54 -22H78V22H54Z" fill="#ffd866" {...k} />
    </g>
  ),
  umbrella: () => (
    <g>
      <path d="M0 14V-190" {...k} strokeWidth={8} />
      <path
        d="M-130 -170Q-110 -280 0 -284Q110 -280 130 -170Q98 -192 66 -170Q32 -192 0 -170Q-32 -192 -66 -170Q-98 -192 -130 -170Z"
        fill="#c8452f"
        {...k}
      />
    </g>
  ),
  spade: () => (
    <g>
      <path d="M0 -150V40" stroke="#a9743c" strokeWidth={12} />
      <path d="M-18 -152H18" {...k} strokeWidth={10} />
      <path d="M-26 36H26V80Q0 112 -26 80Z" fill="#aab4bb" {...k} />
    </g>
  ),
  bucket: ({ l }) => (
    <g>
      <path d="M-44 -70Q0 -130 44 -70" fill="none" {...k} />
      <path d="M-48 -72H48L36 0H-36Z" fill="#8fa3ad" {...k} />
      <ellipse
        cy={-72}
        rx={48}
        ry={12}
        fill={l > 0.1 ? "#4aa3d8" : "#5b6b73"}
        {...k}
      />
    </g>
  ),
  mug: ({ f }) => (
    <g>
      <path d="M24 -44Q50 -40 24 -14" fill="none" {...k} />
      <path d="M-26 -52H26V0H-26Z" fill="#c8452f" {...k} />
      <path
        d={`M-8 -62Q${-16 + Math.sin(f * 0.1) * 5} -78 -8 -92M8 -62Q${16 + Math.sin(f * 0.1) * 5} -78 8 -92`}
        fill="none"
        stroke="#fff"
        strokeWidth={5}
        strokeLinecap="round"
      />
    </g>
  ),
  bottle: ({ l }) => (
    <g>
      <path
        d="M-10 -118H10V-92Q26 -84 26 -66V0H-26V-66Q-26 -84 -10 -92Z"
        fill="#dff3fa"
        {...k}
      />
      <path d={`M-23 ${lvl(l, -68, -4)}H23V-3H-23Z`} fill="#4aa3d8" />
      <path d="M-13 -130H13V-114H-13Z" fill="#2f6fae" {...k} />
    </g>
  ),
  tin: () => (
    <g>
      <path d="M-28 -66H28V0H-28Z" fill="#d8402c" {...k} />
      <ellipse cy={-66} rx={28} ry={8} fill="#c3ccd1" {...k} />
      <path d="M-28 -46H28V-20H-28Z" fill="#f5e6c0" {...k} strokeWidth={3} />
    </g>
  ),
  shelf: ({ l }) => (
    <g>
      <path d="M-150 -290H150V0H-150Z" fill="#8a5a34" {...k} />
      {[0, 1, 2].map((r) => (
        <g key={r} transform={`translate(0 ${-198 + r * 94})`}>
          <path
            d="M-138 -78H138V6H-138Z"
            fill="#5f3a20"
            {...k}
            strokeWidth={3}
          />
          {Array.from(
            { length: 5 },
            (_, i) =>
              ((2 - r) * 5 + i) / 15 < l && (
                <g
                  key={i}
                  transform={`translate(${-108 + i * 54} 4) scale(.82)`}
                >
                  {DRAW.tin({ l: 1, f: 0 })}
                </g>
              ),
          )}
        </g>
      ))}
    </g>
  ),
  radio: ({ f }) => (
    <g>
      <path d="M52 -84L92 -160" {...k} />
      <path d="M-76 -88H76V0H-76Z" fill="#a9743c" {...k} />
      <circle cx={-36} cy={-44} r={28} fill="#3b2a1c" {...k} />
      <path d="M10 -70H62V-46H10Z" fill="#f5e6c0" {...k} strokeWidth={3} />
      <path
        d={`M${22 + (f % 60) * 0.5} -68V-48`}
        stroke="#d8402c"
        strokeWidth={4}
      />
    </g>
  ),
  calendar: () => (
    <g>
      <path d="M-60 -140H60V0H-60Z" fill="#fff" {...k} />
      <path d="M-60 -140H60V-108H-60Z" fill="#c8452f" {...k} />
      {Array.from({ length: 12 }, (_, i) => (
        <path
          key={i}
          d={`M${-44 + (i % 4) * 26} ${-92 + Math.floor(i / 4) * 30}l14 16m0 -16l-14 16`}
          stroke="#c8452f"
          strokeWidth={4}
        />
      ))}
    </g>
  ),
  fire: ({ f }) => (
    <g>
      <path
        d="M-60 0L60 -20M-60 -20L60 0"
        stroke="#6f3f1d"
        strokeWidth={18}
        strokeLinecap="round"
      />
      <path
        d={`M0 ${-150 + Math.sin(f * 0.4) * 10}Q60 -80 44 -24Q0 0 -44 -24Q-60 -80 -22 -96Q-16 -70 0 -150Z`}
        fill="#ee7a1c"
        {...k}
      />
      <path
        d={`M4 ${-88 + Math.sin(f * 0.6) * 7}Q28 -44 14 -22Q0 -14 -14 -22Q-24 -48 4 -88Z`}
        fill="#ffd866"
      />
    </g>
  ),
  sandbags: () => (
    <g>
      {[
        [-90, 0],
        [0, 0],
        [90, 0],
        [-45, -42],
        [45, -42],
        [0, -84],
      ].map(([x, y], i) => (
        <path
          key={i}
          d={`M${x - 44} ${y - 6}Q${x - 50} ${y - 42} ${x} ${y - 42}Q${x + 50} ${y - 42} ${x + 44} ${y - 6}Q${x} ${y + 4} ${x - 44} ${y - 6}Z`}
          fill="#c9b07a"
          {...k}
        />
      ))}
    </g>
  ),
  boat: ({ f }) => (
    <g transform={`rotate(${Math.sin(f * 0.07) * 3})`}>
      <path
        d="M-190 -70H190Q160 0 110 0H-110Q-160 0 -190 -70Z"
        fill="#b5522e"
        {...k}
      />
      <path d="M-176 -46H176" {...k} />
    </g>
  ),
  car: () => (
    <g>
      <path
        d="M-130 -112Q-100 -176 -30 -176H50Q110 -176 140 -110Z"
        fill="#a9d6ea"
        {...k}
      />
      <path d="M10 -176V-110" {...k} />
      <path
        d="M-230 -30V-86Q-226 -112 -150 -114H170Q226 -108 232 -70V-30Z"
        fill="#c3ccd3"
        {...k}
      />
      <path
        d="M-200 -88H190"
        stroke="#fff"
        strokeWidth={8}
        strokeLinecap="round"
      />
      {[-140, 140].map((x) => (
        <g key={x}>
          <circle cx={x} cy={-30} r={40} fill="#2b2f34" {...k} />
          <circle cx={x} cy={-30} r={18} fill="#c3ccd3" {...k} />
        </g>
      ))}
    </g>
  ),
  duck: ({ f }) => (
    <g transform={`translate(0 ${Math.sin(f * 0.12) * 3})`}>
      <path
        d="M-60 -30Q-76 -58 -40 -46Q-10 -54 14 -46V-74A26 26 0 1 1 48 -56Q56 0 0 0Q-46 0 -60 -30Z"
        fill="#fff"
        {...k}
      />
      <circle cx={38} cy={-80} r={4} fill={INK} />
      <path d="M58 -76H86Q82 -62 58 -64Z" fill="#f09a1e" {...k} />
    </g>
  ),
  table: () => (
    <g>
      <path d="M-150 -110V0M150 -110V0" stroke="#6f3f1d" strokeWidth={20} />
      <path d="M-190 -130H190V-104H-190Z" fill="#a9743c" {...k} />
    </g>
  ),
  chair: () => (
    <g>
      <path d="M-50 -210V0M50 -86V0" stroke="#6f3f1d" strokeWidth={16} />
      <path d="M-60 -100H62V-78H-60Z" fill="#a9743c" {...k} />
      <path d="M-60 -216H-38V-100H-60Z" fill="#a9743c" {...k} />
    </g>
  ),
  bed: () => (
    <g>
      <path d="M-250 -190H-222V0H-250Z" fill="#8a5a34" {...k} />
      <path d="M-222 -86H230V-30H-222Z" fill="#f3ead7" {...k} />
      <path d="M-90 -100H236V-30H-90Z" fill="#4672a5" {...k} />
      <path d="M-206 -122H-110V-84H-206Z" fill="#fff" {...k} />
      <path d="M210 -120H238V0H210Z" fill="#8a5a34" {...k} />
    </g>
  ),
  sign: () => (
    <g>
      <path d="M0 -120V0" stroke="#6f3f1d" strokeWidth={16} />
      <path d="M-90 -210H70L104 -170L70 -130H-90Z" fill="#a9743c" {...k} />
    </g>
  ),
  rock: () => (
    <g>
      <path
        d="M-80 0Q-90 -70 -30 -90Q40 -110 76 -50Q92 0 80 0Z"
        fill="#8d9298"
        {...k}
      />
      <path
        d="M-30 -60Q0 -78 30 -66"
        stroke="#b9bec3"
        strokeWidth={7}
        fill="none"
      />
    </g>
  ),
  hailstone: () => (
    <g>
      <circle cy={-60} r={60} fill="#dcf1fa" {...k} />
      <circle cy={-60} r={34} fill="none" stroke="#9cc9dc" strokeWidth={5} />
      <path
        d="M-30 -92Q-14 -106 4 -106"
        stroke="#fff"
        strokeWidth={9}
        fill="none"
        strokeLinecap="round"
      />
    </g>
  ),
};

export const propNames = Object.keys(DRAW);

export const Prop: React.FC<P> = ({ name, frame, level = 0.6, held }) => {
  const draw = DRAW[name];
  if (!draw)
    throw new Error(
      `Unknown prop "${name}". Use one of: ${propNames.join(", ")}`,
    );
  const grip = ["umbrella", "spade", "torch"].includes(name);
  return (
    <g transform={held ? (grip ? "" : "translate(0 12) scale(.8)") : ""}>
      {draw({ l: level, f: frame })}
    </g>
  );
};
