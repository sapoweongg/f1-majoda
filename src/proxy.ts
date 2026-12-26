import type { NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { isBlockedBot } from "./lib/bots";

const intl = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  // Se corta aquí para no calcular la página
  if (isBlockedBot(request.headers.get("user-agent"))) return new Response(null, { status: 403 });
  return intl(request);
}

export const config = {
  // Todo excepto API, archivos internos de Next y archivos con extensión
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
