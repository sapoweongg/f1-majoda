import "server-only";
import { unstable_cache } from "next/cache";

/** Separa el inicio de peticiones para respetar el límite por segundo de cada API. */
export function createThrottle(perSecond: number) {
  const gap = 1000 / perSecond;
  let next = 0;
  return async function wait() {
    const now = Date.now();
    const at = Math.max(now, next);
    next = at + gap;
    if (at > now) await new Promise((r) => setTimeout(r, at - now));
  };
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public url: string,
  ) {
    super(`HTTP ${status} en ${url}`);
  }
}

type Options = {
  /** Segundos que dura la respuesta en caché (false = para siempre). */
  revalidate: number | false;
  tags?: string[];
  /** Separa entradas de la misma URL (p. ej. datos provisionales y definitivos de una sesión). */
  variant?: string;
  throttle?: () => Promise<void>;
  headers?: () => Promise<Record<string, string>> | Record<string, string>;
};

/**
 * User-Agent propio para todas las APIs: con el de Node por defecto ("node") Jolpica ha llegado a
 * responder 403. Cada API puede cambiarlo con `headers`.
 */
export const USER_AGENT = "F1Majoda/1.0 (sitio de fans sin fines comerciales)";

async function rawJson<T>(url: string, opts: Options): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    await opts.throttle?.();
    const res = await fetch(url, {
      cache: "no-store",
      headers: { accept: "application/json", "user-agent": USER_AGENT, ...(await opts.headers?.()) },
    });
    if (res.ok) return (await res.json()) as T;
    // 429 = límite alcanzado; 5xx = fallo temporal. Reintentamos con espera creciente.
    if ((res.status === 429 || res.status >= 500) && attempt < 4) {
      // Si la API indica cuánto esperar (Retry-After), lo respetamos (máx. 10 s)
      const retryAfter = Number(res.headers.get("retry-after"));
      const wait = Number.isFinite(retryAfter) && retryAfter > 0 ? Math.min(retryAfter, 10) * 1000 : 1000 * 2 ** attempt;
      await new Promise((r) => setTimeout(r, wait));
      continue;
    }
    throw new ApiError(res.status, url);
  }
}

/**
 * Pide JSON y lo guarda en la caché de datos de Next (compartida entre visitantes en Vercel).
 * El throttle solo se aplica cuando la respuesta no está en caché.
 */
export function cachedJson<T>(url: string, opts: Options): Promise<T> {
  const key = opts.variant ? ["json", url, opts.variant] : ["json", url];
  return unstable_cache(() => rawJson<T>(url, opts), key, {
    revalidate: opts.revalidate,
    tags: opts.tags,
  })();
}

/** Sin caché: para datos en vivo que ya se agregan en /api/live. */
export function freshJson<T>(url: string, opts: Omit<Options, "revalidate">): Promise<T> {
  return rawJson<T>(url, { ...opts, revalidate: 0 });
}
