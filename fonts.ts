import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Kept in the repo, because cloud sessions often can't reach Google Fonts.
// Remotion waits for both before it renders, so no fallback font appears.
loadFont({
  family: "Comic Neue",
  url: staticFile("fonts/ComicNeue-Bold.woff2"),
  weight: "700",
});
loadFont({
  family: "Montserrat",
  url: staticFile("fonts/Montserrat-Black.woff2"),
  weight: "900",
});
