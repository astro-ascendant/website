import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import appCss from "@/styles/app.css?url";
import { RootProvider } from "fumadocs-ui/provider/tanstack";
import favicon from "../../assets/brand/favicon.svg";
import alloLatin from "../../assets/fonts/allo/allo-latin.woff2?url";
import { socialCard } from "@/lib/social-card";
import { siteUrl } from "@/lib/shared";

export const Route = createRootRoute({
  head: ({ matches }) => {
    // Canonical is the prerendered, extensionless URL form of the leaf route.
    const pathname = matches[matches.length - 1]?.pathname ?? "/";
    const bare = pathname.replace(/^\/+/, "").replace(/\/+$/, "");
    const canonical = bare === "" ? siteUrl : `${siteUrl}/${bare}`;

    const card = socialCard("/" + bare);
    const image = siteUrl + card.image;

    return {
      meta: [
        {
          charSet: "utf-8",
        },
        {
          name: "viewport",
          content: "width=device-width, initial-scale=1",
        },
        {
          title: "Ascendant",
        },
        {
          name: "description",
          content:
            "Explore your Vedic birth chart, moon sign, and dashas with Ascendant.",
        },
        {
          property: "og:type",
          content: "website",
        },
        {
          property: "og:site_name",
          content: "Ascendant",
        },
        {
          property: "og:url",
          content: canonical,
        },
        {
          property: "og:title",
          content: card.title,
        },
        {
          property: "og:description",
          content:
            "Explore your Vedic birth chart, moon sign, and dashas with Ascendant.",
        },
        {
          property: "og:image",
          content: image,
        },
        {
          property: "og:image:width",
          content: "1200",
        },
        {
          property: "og:image:height",
          content: "630",
        },
        {
          property: "og:image:alt",
          content: card.title,
        },
        {
          name: "twitter:title",
          content: card.title,
        },
        {
          name: "twitter:image:alt",
          content: card.title,
        },
        {
          name: "twitter:card",
          content: "summary_large_image",
        },
        {
          name: "twitter:image",
          content: image,
        },
      ],
      links: [
        { rel: "canonical", href: canonical },
        // Every page sets text in Allo's Latin cut; fetch it alongside the
        // stylesheet instead of after it. Fonts are always fetched in CORS
        // mode, so the preload must be too or the browser fetches it twice.
        {
          rel: "preload",
          href: alloLatin,
          as: "font",
          type: "font/woff2",
          crossOrigin: "anonymous",
        },
        { rel: "stylesheet", href: appCss },
        { rel: "icon", type: "image/svg+xml", href: favicon },
      ],
    };
  },
  component: RootComponent,
});

function RootComponent() {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="flex flex-col min-h-screen">
        <RootProvider>
          <Outlet />
        </RootProvider>
        <Scripts />
      </body>
    </html>
  );
}
