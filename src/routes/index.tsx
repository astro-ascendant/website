import type { ReactNode } from "react";
import { createFileRoute, createLink, Link } from "@tanstack/react-router";
import { ArrowRightIcon } from "@phosphor-icons/react";
import { StickerCollage, type Sticker } from "../components/sticker-collage";
import { ExpandingArrowButton } from "../components/motion/expanding-arrow-button";
import { ButtonLink } from "../components/motion/button/base";
import { HeroConversation } from "../components/chart/hero-conversation";
import {
  ClosingBand,
  HeroBanner,
  mediaPanelClassName,
  PageStatement,
  SectionHeading,
  SiteFooter,
  SiteFrame,
  SiteHeader,
} from "../components/site-frame";

export const Route = createFileRoute("/")({
  component: LandingPage,
  head: () => ({
    meta: [
      { title: "Ascendant - Free Horoscope Calculator" },
      {
        name: "description",
        content:
          "Understand your horoscope with a free Vedic horoscope calculator. Enter your birth date, time, and place to see your ascendant, moon sign, and dashas.",
      },
      {
        property: "og:description",
        content:
          "Understand your horoscope with a free Vedic horoscope calculator. Enter your birth date, time, and place to see your ascendant, moon sign, and dashas.",
      },
    ],
  }),
});

/** Router-aware versions: client navigation, preloading and typed routes. */
const ArrowLink = createLink(ExpandingArrowButton);
const BaseLink = createLink(ButtonLink);

const FEATURES = [
  {
    title: "Rashi and Varga charts",
    description:
      "Your main birth chart, plus fifteen divisional charts from Hora to Shashtiamsa, Navamsha included.",
  },
  {
    title: "Krishnamurthi Paddhati",
    description: "Star lords, sub lords, and the houses each planet signifies.",
  },
  {
    title: "Dashas",
    description:
      "Vimshottari, Chara, and Sthira timelines, with the period you are in now.",
  },
  {
    title: "Jaimini and Sarvashtakavarga",
    description: "Karakas, Arudha Pada, and a score for every sign.",
  },
] as const;

const DOCS_PAGES = [
  {
    title: "Quickstart",
    description: "Calculate your first chart and the dasha running today",
    page: "quickstart",
  },
  {
    title: "Guides",
    description: "Settings, divisional charts, dashas, transits, errors, and more",
    page: "guides/settings",
  },
  {
    title: "Skills and plugins",
    description: "Analyse saved charts from OpenCode, Claude Code, Codex, and more",
    page: "skills",
  },
  {
    title: "API reference",
    description: "Effect services for charts, dashas, and transits",
    page: "api-reference/chart",
  },
] as const;

/** One sticker per thing the chart page calculates, beside the feature list. */
const FEATURE_STICKERS: Sticker[] = [
  { label: "Navamsha", note: "D9", shape: "circle", tone: "dusk", x: 26, y: 20, rotate: -8, size: 35 },
  { label: "Vimshottari", note: "120 years", shape: "burst", tone: "gold", x: 72, y: 22, rotate: 10, size: 35 },
  { label: "KP sub lord", note: "Ve / Sa / Me", shape: "ticket", tone: "paper", x: 30, y: 52, rotate: 4, size: 35 },
  { label: "Ashtakavarga", note: "337 bindus", shape: "torn", tone: "sage", x: 72, y: 53, rotate: -6, size: 35 },
  { label: "Chara dasha", note: "Jaimini", shape: "pill", tone: "oxblood", x: 28, y: 83, rotate: -3, size: 35 },
  { label: "Arudha", note: "AL", shape: "star", tone: "amber", x: 72, y: 84, rotate: 14, size: 35 },
];

const DEVELOPER_STICKERS: Sticker[] = [
  { label: "astro-ascendant", note: "npm", shape: "torn", tone: "paper", x: 34, y: 28, rotate: -5, size: 54, mono: true },
  { label: "Effect", note: "first", shape: "circle", tone: "dusk", x: 78, y: 24, rotate: 9, size: 36 },
  { label: "TypeScript", note: "typed end to end", shape: "ticket", tone: "gold", x: 64, y: 70, rotate: 4, size: 50 },
  { label: "Open source", note: "AGPL-3.0", shape: "burst", tone: "sage", x: 22, y: 72, rotate: -12, size: 40 },
];

const CLOSING_STICKERS: Sticker[] = [
  { label: "Free", shape: "burst", tone: "amber", x: 18, y: 50, rotate: -10, size: 36 },
  { label: "No sign-up", shape: "pill", tone: "oxblood", x: 63, y: 24, rotate: 5, size: 56 },
  { label: "Save as PDF", note: "yours to keep", shape: "ticket", tone: "paper", x: 64, y: 75, rotate: -4, size: 60 },
];

const rowClassName =
  "grid gap-x-8 gap-y-1.5 py-6 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:items-baseline sm:py-7";
const rowTitleClassName = "text-foreground text-lg font-medium sm:text-xl";
const rowTextClassName =
  "text-muted-foreground text-base leading-relaxed text-pretty";

/**
 * A band with its heading in a narrow left column and its content in a wide
 * right one; they stack below the large breakpoint.
 */
function SplitSection({
  title,
  subtitle,
  art,
  children,
}: {
  title: string;
  subtitle: string;
  /** An illustration under the heading. */
  art?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="reveal section-rule grid gap-x-12 gap-y-10 py-16 sm:py-24 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <SectionHeading title={title} subtitle={subtitle} />
        {art ? <div className="mt-10 max-w-sm">{art}</div> : null}
      </div>
      <div className="lg:col-span-8">{children}</div>
    </section>
  );
}

function LandingPage() {
  return (
    <main className="bg-background text-foreground flex min-h-screen flex-col antialiased">
      <div aria-hidden="true" className="paper-grain" />

      <SiteFrame className="flex-none">
        <SiteHeader />
        <PageStatement>
          Unlike the broad and vague magazine horoscopes that only use your{" "}
          <span className="italic">sun sign</span>, we use a complete picture
          of the sky when and where you were born to generate your full
          horoscope.
        </PageStatement>
      </SiteFrame>

      <HeroBanner
        label="Ascendant horoscope calculator"
        title="Understand your horoscope."
        lead="Wondering what's ahead in your life? Your birth chart maps the years to come. See it for free."
      >
        <ArrowLink to="/chart" className="w-full sm:w-auto">Create horoscope</ArrowLink>
        <BaseLink to="/docs/$" params={{ _splat: "" }} variant="secondary" size="lg" className="w-full sm:w-auto">
          Read the docs
        </BaseLink>
      </HeroBanner>

      <SiteFrame>
        {/* Stacked, the stickers sit between the heading and the list; side by
            side, they span the left column beside both. */}
        <section className="grid gap-x-12 gap-y-8 py-16 sm:py-24 lg:grid-cols-2 lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-y-0">
          <div className="reveal lg:col-start-2 lg:row-start-2">
            <SectionHeading
              title="More than your sun sign"
              subtitle="The charts, timelines, and scores astrologers read, calculated from your birth date, time, and place."
            />
          </div>
          <div className={`${mediaPanelClassName} lg:col-start-1 lg:row-span-4 lg:row-start-1 lg:self-center`}>
            <StickerCollage stickers={FEATURE_STICKERS} className="aspect-[1.1] w-full max-w-lg" />
          </div>
          <div className="reveal lg:col-start-2 lg:row-start-3 lg:mt-8">
            <ul className="divide-border border-border divide-y border-t">
              {FEATURES.map((feature) => (
                <li key={feature.title} className="py-5">
                  <h3 className={rowTitleClassName}>{feature.title}</h3>
                  <p className={`mt-1.5 ${rowTextClassName}`}>{feature.description}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="reveal bg-card mb-16 grid items-center gap-10 rounded-[1.75rem] px-6 py-12 sm:mb-24 sm:px-12 sm:py-16 lg:grid-cols-2 lg:gap-12">
          <div className="flex flex-col items-start">
            <h2 className="text-foreground font-serif text-3xl leading-tight tracking-tight text-balance sm:text-4xl lg:text-5xl">
              Ask an assistant about your chart
            </h2>
            <p className="text-muted-foreground mt-4 max-w-lg text-base leading-relaxed text-pretty sm:text-lg">
              Send your horoscope to ChatGPT, Claude, or Gemini, or install
              the skill.
            </p>
            <BaseLink
              to="/docs/$"
              params={{ _splat: "skills" }}
              size="lg"
              className="mt-8 w-full sm:w-auto"
            >
              Get the skill
            </BaseLink>
          </div>
          <div className="flex justify-center">
            <HeroConversation />
          </div>
        </section>

        <SplitSection
          title="For developers"
          subtitle="Ascendant is also an open-source, Effect-first TypeScript library for sidereal astrology."
          art={<StickerCollage stickers={DEVELOPER_STICKERS} className="aspect-[1.5] w-full" />}
        >
          <ul className="divide-border -my-6 divide-y sm:-my-7">
            {DOCS_PAGES.map((doc) => (
              <li key={doc.page}>
                <Link
                  to="/docs/$"
                  params={{ _splat: doc.page }}
                  className={`group relative pe-10 ${rowClassName}`}
                >
                  <h3 className={rowTitleClassName}>{doc.title}</h3>
                  <p className={rowTextClassName}>{doc.description}</p>
                  <ArrowRightIcon
                    aria-hidden="true"
                    className="text-muted-foreground group-hover:text-foreground absolute end-0 top-1/2 size-5 -translate-y-1/2 transition-[translate,color] duration-(--duration-fast) ease-(--ease-out) motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </SplitSection>

        <ClosingBand
          title="Create your horoscope today"
          description="All it takes is your birth date, time, and place. No account, no cost, and a PDF of your chart to keep."
          art={<StickerCollage stickers={CLOSING_STICKERS} className="aspect-[1.3] w-full" />}
        >
          <ArrowLink to="/chart" className="w-full sm:w-auto">
            Create horoscope
          </ArrowLink>
        </ClosingBand>

        <SiteFooter />
      </SiteFrame>
    </main>
  );
}
