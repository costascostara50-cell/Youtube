export type Mood =
  | "happy"
  | "calm"
  | "worried"
  | "scared"
  | "shocked"
  | "angry"
  | "tired"
  | "smug"
  | "sad"
  | "determined";

export type Pose =
  | "stand"
  | "walk"
  | "run"
  | "wave"
  | "point"
  | "hold"
  | "carry"
  | "shrug"
  | "cheer"
  | "brace"
  | "hug"
  | "dig"
  | "sit"
  | "lie"
  | "lookup";

export type PuppetSpec = {
  who?: "A" | "B";
  x?: number; // 0-1920, centre
  to?: number; // walks to this x during the scene
  y?: number; // ground line, default 970
  s?: number; // scale, default 1.25
  mood?: Mood;
  mood2?: Mood; // snaps to this mood...
  at2?: number; // ...at this fraction of the scene (default 0.5)
  pose?: Pose;
  face?: number; // -1 looks left, 1 looks right
  hold?: string; // prop name held in the hand
  wear?: string[]; // hat, cap, scarf, coat, backpack, hood, blanket, goggles
  sweat?: boolean;
};

export type PropSpec = {
  name: string;
  x: number;
  y?: number;
  s?: number;
  rot?: number;
  level?: number; // 0-1, for jars, gauges and tanks
  levelTo?: number;
  front?: boolean; // draw in front of the characters
};

export type SceneSpec = {
  start: number; // frame
  end: number;
  bg?: "street" | "room" | "hills" | "coast" | "city" | "plain";
  time?: "day" | "dusk" | "night" | "storm" | "fog" | "heat";
  weather?: string[]; // rain, snow, wind, lightning, hail, fog, dust
  power?: number; // weather strength, 0.3-2
  flood?: number; // 0-1
  floodTo?: number;
  snow?: number; // 0-1 lying snow
  snowTo?: number;
  damage?: boolean; // broken roofs and windows
  puppets?: PuppetSpec[];
  props?: PropSpec[];
  zoom?: [number, number]; // slow push-in
  focus?: [number, number]; // the point the camera pushes towards
  snap?: number; // fraction of the scene when a quick push-in lands
  shake?: number; // pixels
  custom?: string; // name of a component in film/custom.tsx
};

export type Caption = { text: string; start: number; end: number };
export type DayMark = { word: string; day: number; start: number };
export type FilmData = {
  duration: number;
  audio: string | null;
  captions: Caption[];
  days: DayMark[];
  scenes: SceneSpec[];
};
