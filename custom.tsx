// One-off drawings for the current film. Export a component, then use its name
// as "custom" in an @scene line. It draws SVG in a 1920x1080 space.
import React from "react";
import { useCurrentFrame } from "remotion";
import { SceneSpec } from "../src/types";

export const Example: React.FC<{ s: SceneSpec; len: number }> = ({ len }) => {
  const f = useCurrentFrame();
  return (
    <circle
      cx={300 + (f / len) * 1300}
      cy={420}
      r={50}
      fill="#ffd866"
      stroke="#1f1612"
      strokeWidth={4}
    />
  );
};
