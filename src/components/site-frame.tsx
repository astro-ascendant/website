import { useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Dialog } from "@base-ui/react/dialog";
import { Menu } from "@base-ui/react/menu";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowUpRightIcon,
  CaretDownIcon,
  ListIcon,
  MagnifyingGlassIcon,
  PauseIcon,
  PlayIcon,
  XIcon,
} from "@phosphor-icons/react";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import { ThemeSwitch } from "fumadocs-ui/layouts/shared/slots/theme-switch";
import { GithubDark } from "@/components/ui/svgs/githubDark";
import { GithubLight } from "@/components/ui/svgs/githubLight";
import { changelogUrl, gitConfig, libraryVersion } from "@/lib/shared";
import { cn } from "cn";
import { HorizonCanvas } from "./horizon-canvas";
import { BrandWordmark } from "@/components/brand-wordmark";

/**
 * The page column shared by the landing, chart and sky pages: centred, capped
 * in width, with the horizontal gutters. Bands inside it use `.section-rule`,
 * so their hairlines run the width of the content, not the screen.
 */
export function SiteFrame({
  children,
  className,
}: {
  children: ReactNode;
  /** `flex-none` for a frame that holds only the header above a banner. */
  className?: string;
}) {
  return (
    <div
      data-site-frame
      className={cn(
        "mx-auto flex w-full max-w-[84rem] flex-1 flex-col px-5 sm:px-8 lg:px-12",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Docs pages by their path under /docs; an empty path is the docs home. */
const DOCS_LINKS = [
  { label: "Docs", page: "" },
  { label: "Guides", page: "guides/settings" },
  { label: "Skills", page: "skills" },
  { label: "API reference", page: "api-reference/chart" },
] as const;

const githubUrl = `https://github.com/${gitConfig.user}`;

/** A link in the menu that folds out under the bar on small screens. */
const menuLinkClassName =
  "text-foreground px-1 py-2 text-[0.9375rem] whitespace-nowrap opacity-80 transition-opacity duration-150 ease-out hover:opacity-100 aria-[current=page]:opacity-100";

/** A link in the bar: a soft pill, filled a step darker on the current page. */
const pillClassName =
  "border-border bg-card text-foreground hover:bg-muted aria-[current=page]:bg-muted inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-[0.9375rem] whitespace-nowrap transition-colors duration-150 ease-out";

const iconButtonClassName =
  "border-border bg-card text-foreground hover:bg-muted inline-flex size-9 shrink-0 items-center justify-center rounded-[0.625rem] border transition-colors duration-150 ease-out";

/** The horoscope tools, grouped under one menu in the bar. */
const HOROSCOPE_LINKS = [
  {
    to: "/chart",
    label: "Birth chart",
    description: "Cast a horoscope from a birth date, time and place",
  },
  {
    to: "/sky",
    label: "Planets now",
    description: "Where the planets stand right now, where you are",
  },
] as const;

/**
 * "Horoscope" in the bar: opens on hover or click and lists the tools, each
 * with a one-line description.
 */
function HoroscopeMenu() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const active = HOROSCOPE_LINKS.some((link) => pathname.startsWith(link.to));
  return (
    <Menu.Root>
      <Menu.Trigger
        openOnHover
        delay={60}
        closeDelay={120}
        data-active={active ? "true" : undefined}
        className={`${pillClassName} group cursor-default outline-none data-[active=true]:bg-muted data-popup-open:bg-muted focus-visible:ring-2 focus-visible:ring-(--focus-ring)`}
      >
        Horoscope
        <CaretDownIcon
          aria-hidden="true"
          className="size-3.5 transition-transform duration-(--duration-fast) ease-(--ease-out) group-data-popup-open:rotate-180"
        />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          sideOffset={8}
          align="end"
          className="z-50 outline-none"
        >
          <Menu.Popup className="bg-popover text-popover-foreground ring-foreground/5 dark:ring-foreground/10 flex w-72 origin-(--transform-origin) flex-col gap-0.5 rounded-xl p-1.5 shadow-lg ring-1 outline-none transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
            {HOROSCOPE_LINKS.map((link) => (
              <Menu.LinkItem
                key={link.to}
                render={<Link to={link.to} />}
                className="data-highlighted:bg-muted aria-[current=page]:[&>span:first-child]:text-primary flex flex-col gap-0.5 rounded-lg px-3 py-2 outline-none"
              >
                <span className="text-foreground text-sm font-medium">
                  {link.label}
                </span>
                <span className="text-muted-foreground text-xs leading-snug">
                  {link.description}
                </span>
              </Menu.LinkItem>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

/** Opens the docs search dialog the root provider already mounts. */
function SearchButton() {
  const { enabled, setOpenSearch, dialogHandle } = useSearchContext();
  if (!enabled) {
    return null;
  }
  const openSearch = () => {
    // Keep focus inside the tap event: iOS won't open the keyboard from
    // the dialog's deferred autofocus alone.
    flushSync(() => setOpenSearch(true));
    document.querySelector<HTMLInputElement>("[data-fd-search-dialog-input]")?.focus({ preventScroll: true });
  };
  return (
    <Dialog.Trigger
      handle={dialogHandle}
      type="button"
      aria-label="Search docs"
      onClick={(event) => {
        // The trigger's own handler toggles the dialog, which would close
        // what openSearch opens, so it is told to stand down.
        event.preventBaseUIHandler();
        openSearch();
      }}
      className={iconButtonClassName}
    >
      <MagnifyingGlassIcon aria-hidden="true" className="size-[1.125rem]" />
    </Dialog.Trigger>
  );
}

/** Every destination, stacked, for the menu under the bar on small screens. */
function MenuLinks({ onNavigate }: { onNavigate: () => void }) {
  return (
    <>
      {DOCS_LINKS.map((link) => (
        <Link
          key={link.label}
          to="/docs/$"
          params={{ _splat: link.page }}
          activeOptions={{ exact: link.page === "" }}
          className={menuLinkClassName}
          onClick={onNavigate}
        >
          {link.label}
        </Link>
      ))}
      <span className="text-muted-foreground px-1 pt-3 pb-1 text-xs font-medium tracking-[0.14em] uppercase">
        Horoscope
      </span>
      {HOROSCOPE_LINKS.map((link) => (
        <Link
          key={link.to}
          to={link.to}
          className={menuLinkClassName}
          onClick={onNavigate}
        >
          {link.label}
        </Link>
      ))}
      <a
        href={changelogUrl}
        target="_blank"
        rel="noreferrer"
        aria-label={`Version ${libraryVersion} changelog`}
        className={`${menuLinkClassName} mt-3 inline-flex items-center gap-1 font-mono text-sm`}
        onClick={onNavigate}
      >
        v{libraryVersion}
        <ArrowUpRightIcon aria-hidden="true" className="size-3.5" />
      </a>
    </>
  );
}

/**
 * Docs links as pills on the left, the wordmark in the centre, and the
 * horoscope menu, search, GitHub and the theme toggle on the right.
 * Below the large breakpoint the wordmark moves left and the links fold into
 * a menu under the bar.
 */
export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header>
      <div className="flex w-full items-center justify-between gap-4 py-5 sm:py-6 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <nav aria-label="Primary" className="hidden items-center gap-2 lg:flex">
          {DOCS_LINKS.map((link) => (
            <Link
              key={link.label}
              to="/docs/$"
              params={{ _splat: link.page }}
              activeOptions={{ exact: link.page === "" }}
              className={pillClassName}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <a
          href="/"
          aria-label="Ascendant home"
          className="inline-flex shrink-0 items-center"
        >
          <BrandWordmark className="h-8" />
        </a>
        <div className="flex items-center justify-end gap-2">
          <div className="hidden lg:flex">
            <HoroscopeMenu />
          </div>
          <SearchButton />
          <a
            href={githubUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Ascendant on GitHub"
            className={iconButtonClassName}
          >
            <GithubLight aria-hidden="true" className="size-[1.125rem] dark:hidden" />
            <GithubDark
              aria-hidden="true"
              className="hidden size-[1.125rem] dark:block"
            />
          </a>
          {/* Control radius to match the icon buttons; the items sit inside
              the 4px padding and 1px border, so they take what is left. */}
          <ThemeSwitch className="bg-card rounded-[0.625rem] *:rounded-[calc(var(--radius)-5px)]" />
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            onClick={() => setMenuOpen((open) => !open)}
            className={`${iconButtonClassName} lg:hidden`}
          >
            {menuOpen ? (
              <XIcon aria-hidden="true" className="size-5" />
            ) : (
              <ListIcon aria-hidden="true" className="size-5" />
            )}
          </button>
        </div>
      </div>
      {menuOpen ? (
        <nav
          id="site-menu"
          aria-label="Menu"
          className="section-rule flex flex-col items-start py-3 lg:hidden"
        >
          <MenuLinks onNavigate={() => setMenuOpen(false)} />
        </nav>
      ) : null}
    </header>
  );
}

/**
 * How far the banner has opened, 0 to 1, written to `--expand` on the element
 * as the page scrolls. It is fully open once the page has scrolled as far as
 * the banner started from the top, so it meets the screen edges as it reaches
 * the top of the screen. Under reduced motion it starts open and stays so.
 */
function useScrollExpand() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      element.style.setProperty("--expand", "1");
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const start = element.getBoundingClientRect().top + window.scrollY;
      const progress = Math.min(1, window.scrollY / Math.max(start, 160));
      // Ease out, so the edges move most at the first touch of the scroll.
      const eased = 1 - (1 - progress) ** 2;
      element.style.setProperty("--expand", eased.toFixed(4));
    };
    const schedule = () => {
      if (frame === 0) {
        frame = requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return ref;
}

/**
 * The banner opens to the full screen width on scroll. The title, lead and
 * actions rise into place in turn over the animated sky.
 */
export function HeroBanner({
  id,
  label,
  title,
  lead,
  children,
}: {
  id?: string;
  label: string;
  title: string;
  lead: ReactNode;
  /** The actions under the lead. */
  children: ReactNode;
}) {
  const ref = useScrollExpand();
  const [paused, setPaused] = useState(false);
  return (
    <section
      ref={ref}
      id={id}
      aria-label={label}
      className="hero-banner relative isolate flex min-h-[36rem] w-full flex-col items-center justify-center overflow-hidden bg-[#0f0f0e] px-10 py-20 text-center text-white sm:min-h-[42rem] sm:px-16 lg:min-h-[46rem]"
    >
      <button
        type="button"
        aria-label={paused ? "Play animation" : "Pause animation"}
        onClick={() => setPaused(!paused)}
        className="absolute bottom-4 right-[max(2rem,calc((100%-76rem)/2+1rem))] grid size-10 cursor-pointer place-items-center rounded-full border border-white/40 bg-black/40 hover:bg-black/70 motion-reduce:hidden sm:right-[max(4rem,calc((100%-76rem)/2+1rem))]"
      >
        {paused ? <PlayIcon weight="fill" /> : <PauseIcon weight="fill" />}
      </button>
      <h1 className="banner-rise max-w-4xl font-serif text-[2.5rem] leading-[1.1] tracking-tight text-balance sm:text-6xl lg:text-7xl">
        {title}
      </h1>
      <div className="relative h-24 w-full sm:h-36">
        <HorizonCanvas paused={paused} />
      </div>
      <p className="banner-rise max-w-xl text-lg leading-relaxed text-pretty sm:text-2xl sm:leading-snug">
        {lead}
      </p>
      <div className="banner-rise mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
        {children}
      </div>
    </section>
  );
}

/** The serif statement that opens a page above its banner. */
export function PageStatement({ children }: { children: ReactNode }) {
  return (
    <p className="text-foreground pt-4 pb-8 font-serif text-xl leading-snug text-pretty sm:pt-8 sm:pb-12 sm:text-2xl sm:leading-snug lg:text-3xl lg:leading-snug">
      {children}
    </p>
  );
}

/** A soft panel that holds a hero's illustration, as a card beside the text. */
export const mediaPanelClassName =
  "reveal bg-card flex items-center justify-center rounded-[1.75rem] px-5 py-10 sm:px-10 sm:py-14";

/**
 * A closing band: a soft card with its title on the left and action on the
 * right. An illustration, when given, sits between them on wide screens and
 * under the text on narrow ones.
 */
export function ClosingBand({
  title,
  description,
  art,
  children,
}: {
  title: string;
  description: ReactNode;
  art?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="reveal bg-card my-10 flex flex-col gap-8 rounded-[1.75rem] px-6 py-12 sm:my-16 sm:px-12 sm:py-16 lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0 lg:flex-1">
        <h2 className="text-foreground font-serif text-2xl leading-tight tracking-tight text-balance sm:text-3xl lg:text-4xl">
          {title}
        </h2>
        <p className="text-muted-foreground mt-3 max-w-xl text-sm leading-relaxed text-pretty sm:text-base">
          {description}
        </p>
      </div>
      {art ? <div className="w-full max-w-sm shrink-0 lg:w-60 xl:w-72">{art}</div> : null}
      <div className="shrink-0">{children}</div>
    </section>
  );
}

const footerLinkClassName =
  "text-sm text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground";

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3">
      <h2 className="text-foreground text-sm font-medium">{title}</h2>
      {children}
    </div>
  );
}

/** Wordmark and a line about the project, then link columns, then copyright. */
export function SiteFooter() {
  return (
    <footer className="section-rule w-full pt-12 pb-10 sm:pt-16">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <BrandWordmark className="h-8" />
          <p className="text-muted-foreground mt-4 text-sm leading-relaxed text-pretty">
            Modern developer ecosystem for sidereal astrology
          </p>
        </div>
        <nav
          aria-label="Footer"
          className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7"
        >
          <FooterColumn title="Horoscope">
            {HOROSCOPE_LINKS.map((link) => (
              <Link key={link.to} to={link.to} className={footerLinkClassName}>
                {link.label}
              </Link>
            ))}
          </FooterColumn>
          <FooterColumn title="Developers">
            {DOCS_LINKS.map((link) => (
              <Link
                key={link.label}
                to="/docs/$"
                params={{ _splat: link.page }}
                className={footerLinkClassName}
              >
                {link.label}
              </Link>
            ))}
          </FooterColumn>
          <FooterColumn title="Project">
            <Link to="/about" className={footerLinkClassName}>
              About
            </Link>
            <Link to="/privacy" className={footerLinkClassName}>
              Privacy
            </Link>
            <a href={githubUrl} target="_blank" rel="noreferrer" className={footerLinkClassName}>
              GitHub
            </a>
            <a href={changelogUrl} target="_blank" rel="noreferrer" className={footerLinkClassName}>
              Changelog
            </a>
          </FooterColumn>
        </nav>
      </div>
      <p className="text-muted-foreground mt-12 text-xs sm:mt-16">
        © 2026{" "}
        <a
          href="https://thaletto.vercel.app"
          target="_blank"
          rel="noreferrer"
          className="hover:text-foreground underline-offset-4 transition-colors duration-150 ease-out hover:underline"
        >
          Laxman K R
        </a>
      </p>
    </footer>
  );
}

/** Closing space under the last band, for pages without the footer. */
export function SiteFrameEnd() {
  return <div aria-hidden="true" className="pb-6 sm:pb-10" />;
}

/** A band's title and lead, set large on the left. `info` sits beside the title. */
export function SectionHeading({
  id,
  title,
  subtitle,
  info,
}: {
  id?: string;
  title: string;
  subtitle?: ReactNode;
  info?: ReactNode;
}) {
  return (
    <div className="flex max-w-2xl flex-col">
      <h2
        id={id}
        className="text-foreground font-serif text-2xl leading-tight tracking-tight text-balance sm:text-3xl"
      >
        {title}
        {info ? <span className="ms-2 inline-flex align-middle">{info}</span> : null}
      </h2>
      {subtitle ? (
        <p className="text-muted-foreground mt-3 text-sm leading-relaxed text-pretty sm:text-base">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
