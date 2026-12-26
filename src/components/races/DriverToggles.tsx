"use client";

import { useTransition } from "react";
import { useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/format";

/**
 * Chips para elegir qué pilotos aparecen en un gráfico (estado en la URL: ?d=ver,nor).
 *
 * Son botones y no enlaces a propósito: con 20 pilotos hay más de un millón de combinaciones por
 * gráfico, y un rastreador que las seguía una por una agotó la CPU de Vercel en diciembre de 2026.
 */
export function DriverToggles({
  drivers,
  selected,
  base,
  query,
  param,
}: {
  drivers: { id: string; label: string; color: string }[];
  selected: string[];
  /** Ruta de la página, sin idioma ni parámetros. */
  base: string;
  /** Parámetros que se conservan (la pestaña y la selección del otro gráfico). */
  query: Record<string, string>;
  /** Parámetro que cambia este grupo de botones. */
  param: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function toggle(id: string) {
    const next = selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id];
    if (!next.length) return; // siempre queda al menos un piloto
    const params = new URLSearchParams({ ...query, [param]: next.join(",") });
    startTransition(() => router.push(`${base}?${params}`, { scroll: false }));
  }

  return (
    <div className={cn("mb-4 flex flex-wrap gap-1.5 transition-opacity", pending && "opacity-60")} aria-busy={pending}>
      {drivers.map((d) => {
        const on = selected.includes(d.id);
        return (
          <button
            key={d.id}
            type="button"
            aria-pressed={on}
            onClick={() => toggle(d.id)}
            className={cn(
              "flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors",
              on ? "border-line-strong bg-white/10 text-ink" : "border-line text-ink-3 hover:text-ink-2",
            )}
          >
            <span className="h-2 w-2 rounded-full" style={{ background: on ? d.color : "#3a3a3e" }} aria-hidden />
            {d.label}
          </button>
        );
      })}
    </div>
  );
}
