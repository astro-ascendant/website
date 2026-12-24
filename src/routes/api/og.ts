import { createFileRoute } from "@tanstack/react-router";
import { headlines } from "@/lib/social-card";
import { renderSocialCard } from "@/server/social-card";

export const Route = createFileRoute("/api/og")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const page = new URL(request.url).searchParams.get("page") ?? "home";
        const path = page === "home" ? "/" : "/" + page;
        if (!Object.hasOwn(headlines, path)) {
          return new Response("Unknown page", { status: 404 });
        }

        const png = await renderSocialCard(headlines[path]);
        return new Response(new Uint8Array(png), {
          headers: {
            "Content-Type": "image/png",
            "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
          },
        });
      },
    },
  },
});
