import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Outlet, Link, createRootRouteWithContext, useRouter, useRouterState, HeadContent, Scripts, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { isLocale } from "../lib/i18n";

function NotFoundComponent() {
  return <div className="app-background not-found"><div><p className="eyebrow">TikDrop</p><h1 className="mt-6 font-display text-7xl font-bold text-foreground">404</h1><h2 className="mt-4 font-display text-2xl font-semibold text-foreground">Esta página no existe</h2><p className="mx-auto mt-3 max-w-md text-muted-foreground">El enlace puede haber cambiado. Vuelve al descargador para probar una URL pública.</p><Link to="/$locale" params={{ locale: "es" }} className="button-primary mt-7">Volver al inicio</Link></div></div>;
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => { reportLovableError(error, { boundary: "tanstack_root_error_component" }); }, [error]);
  return <div className="app-background not-found"><div><h1 className="font-display text-2xl font-semibold text-foreground">No pudimos cargar esta página</h1><p className="mt-3 text-muted-foreground">Puedes reintentar o volver al inicio.</p><div className="mt-6 flex flex-wrap justify-center gap-2"><button className="button-primary" onClick={() => { void router.invalidate(); reset(); }}>Reintentar</button><Link to="/$locale" params={{ locale: "es" }} className="button-secondary">Volver al inicio</Link></div></div></div>;
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "TikDrop" },
      { name: "description", content: "Descarga contenido público de TikTok que tengas derecho a guardar, sin registro." },
      { name: "author", content: "TikDrop" },
      { property: "og:title", content: "TikDrop" },
      { property: "og:description", content: "Descarga pública, clara y sin registro." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const segment = pathname.split("/")[1] ?? "es";
  const lang = isLocale(segment) ? segment : "es";
  return <html lang={lang}><head><HeadContent /></head><body>{children}<Scripts /></body></html>;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return <QueryClientProvider client={queryClient}><Outlet /></QueryClientProvider>;
}
