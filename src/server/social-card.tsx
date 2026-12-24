import { Resvg } from "@resvg/resvg-js";
import satori, { type Font } from "satori";
import background from "../../assets/brand/og-horizon.jpg?inline";
import regular from "../../assets/fonts/libre-baskerville-latin-400-normal.ttf?inline";
import italic from "../../assets/fonts/libre-baskerville-latin-400-italic.ttf?inline";

const width = 1200;
const height = 630;
const fonts: Font[] = [regular, italic].map((uri, index) => ({
  name: "Libre Baskerville",
  style: index ? "italic" : "normal",
  data: Buffer.from(uri.split(",")[1], "base64"),
}));

export async function renderSocialCard(headline: string) {
  const lines = headline.split("\n");
  const sizes = lines.map(() => 91);

  // Measure unwrapped lines using the actual font before fitting long titles.
  async function layout() {
    return satori(
      <div
        style={{
          display: "flex", flexDirection: "column", alignItems: "center",
          justifyContent: "center", width, height, paddingBottom: 72,
          backgroundImage: `url(${background})`, color: "#fffaf1",
          fontFamily: "Libre Baskerville", whiteSpace: "nowrap",
        }}
      >
        {lines.map((line, i) => (
          <span key={i} style={{
            fontSize: sizes[i], fontStyle: i ? "italic" : "normal",
            letterSpacing: -2.4, lineHeight: 110 / sizes[i],
          }}>
            {line}
          </span>
        ))}
      </div>,
      {
        width, height, fonts,
        onNodeDetected(node) {
          if (node.type === "span" && node.width > 1020) {
            const i = Number(node.key);
            sizes[i] = Math.floor(sizes[i] * 1010 / node.width);
          }
        },
      },
    );
  }
  const first = await layout();
  const svg = sizes.some(size => size < 91) ? await layout() : first;
  return new Resvg(svg, { font: { loadSystemFonts: false } }).render().asPng();
}
