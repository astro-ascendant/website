export const headlines: Record<string, string> = {
  "/": "You are more than\nyour sun sign.",
  "/chart": "What does your\nbirth chart reveal?",
  "/sky": "Where are the planets\nright now?",
  "/about": "Behind Ascendant.",
  "/privacy": "Who can see\nyour birth details?",
  "/docs": "Explore Vedic astrology\nwith Ascendant.",
  "/docs/quickstart": "Calculate your\nfirst birth chart.",
  "/docs/concepts": "How a birth chart\ncomes together.",
  "/docs/agents": "Teach your coding agent\nastrology.",
  "/docs/skills": "Ask AI about\nyour birth chart.",
  "/docs/guides/settings": "Why do two calculators\ngive different results?",
  "/docs/guides/located-moments": "Getting birth time right.",
  "/docs/guides/divisional-charts": "One birth chart.\nFifteen more perspectives.",
  "/docs/guides/dashas": "Which Dasha are you in?",
  "/docs/guides/ashtakavarga": "How do you score\na horoscope?",
  "/docs/guides/jaimini": "Find your Atmakaraka.",
  "/docs/guides/transits": "When will Jupiter\nchange signs?",
  "/docs/guides/errors": "What went wrong\nwith your calculation?",
  "/docs/guides/ephemeris-and-caching": "Calculate once.\nReuse planetary positions.",
  "/docs/guides/provenance": "Can you reproduce\nyour horoscope?",
  "/docs/api-reference/astro-params": "Choose your ayanamsa\nand house system.",
  "/docs/api-reference/chart": "Generate Vedic\nbirth charts.",
  "/docs/api-reference/dasha": "Calculate\nplanetary periods.",
  "/docs/api-reference/ephemeris": "Get precise\nplanetary positions.",
  "/docs/api-reference/jaimini": "Calculate\nJaimini indicators.",
  "/docs/api-reference/provenance": "Trace every calculation.",
  "/docs/api-reference/sav": "Calculate\nAshtakavarga scores.",
  "/docs/api-reference/swisseph": "Swiss Ephemeris\nin TypeScript.",
  "/docs/api-reference/transit": "Find the exact moment\nof a transit.",
};

export function socialCard(path: string) {
  const key = Object.hasOwn(headlines, path) ? path : path.startsWith("/docs/") ? "/docs" : "/";
  return {
    title: headlines[key].replace("\n", " "),
    image: `/api/og?page=${key.slice(1) || "home"}`,
  };
}
