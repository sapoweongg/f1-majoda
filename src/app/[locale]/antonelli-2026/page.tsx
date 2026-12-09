import type { Metadata } from "next";
import Image from "next/image";
import { setRequestLocale } from "next-intl/server";
import { ArrowLeft, Crown, Trophy } from "lucide-react";
import radios from "@/data/antonelli2026-radios.json";
import { Link } from "@/i18n/navigation";
import { ANTONELLI_2026, PHOTOS } from "@/content/antonelli2026";
import { getCommonsFiles } from "@/lib/api/wikimedia";
import { trackShape } from "@/lib/circuits";
import { countryToIso } from "@/lib/countries";
import { getDuel, getFieldLead } from "@/lib/duel";
import { cn } from "@/lib/format";
import { gpName } from "@/lib/gp-names";
import { driverBodyImage } from "@/lib/media";
import { safe } from "@/lib/safe";
import { CountUp } from "@/components/special/CountUp";
import { DuelMoments, DuelRadios, DuelRaceGrid, HonourCards, resultLabel, type DuelTheme } from "@/components/special/DuelParts";
import { GapChart } from "@/components/special/GapChart";
import { CommonsImg, GALLERY_NARROW, GALLERY_WIDE, PhotoBanner, SectionTitle as Title } from "@/components/special/SpecialParts";
import { TrackOutline } from "@/components/track/TrackOutline";
import { EmptyState, Flag } from "@/components/ui/primitives";

// Se genera en cada visita (los datos de 2026 vienen de la caché de datos): así un fallo puntual de
// la API durante el build no deja la página vacía en caché.
export const dynamic = "force-dynamic";

/** Negro con un toque verdoso y el turquesa de Mercedes como acento. */
const SURFACE = "#071211";
const TEAL = "#00d7b6";
/** Colores de datos (validados contra el fondo, también para daltonismo): Antonelli y el segundo del Mundial. */
const ANT_COLOR = "#00a991";
const SECOND_COLOR = "#d9603b";

const THEME = {
  season: 2026,
  me: "a",
  a: { code: "ANT", color: ANT_COLOR },
  b: { code: "RUS", color: "#8e8b83" },
  accent: TEAL,
  surface: SURFACE,
} as const satisfies DuelTheme;

export async function generateMetadata({ params }: PageProps<"/[locale]/antonelli-2026">): Promise<Metadata> {
  const { locale } = await params;
  const c = ANTONELLI_2026[locale === "en" ? "en" : "es"];
  return { title: `Kimi Antonelli 2026 · ${c.title}`, description: c.subtitle };
}

const SectionTitle = (props: { eyebrow?: string; title: string; intro?: string }) => <Title {...props} accent={TEAL} />;

export default async function Antonelli2026Page({ params }: PageProps<"/[locale]/antonelli-2026">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const lang = locale === "en" ? "en" : "es";
  const c = ANTONELLI_2026[lang];

  const [duel, lead, photos] = await Promise.all([
    safe(getDuel(2026, "antonelli", "russell"), null),
    safe(getFieldLead(2026, "antonelli"), []),
    safe(getCommonsFiles(Object.values(PHOTOS), 1800), new Map()),
  ]);
  if (!duel?.rounds.length) return <EmptyState>{lang === "en" ? "Data unavailable right now." : "Datos no disponibles ahora mismo."}</EmptyState>;

  const photo = (key: keyof typeof PHOTOS) => photos.get(PHOTOS[key]);
  const hero = photo("hero");
  const monza = photo("monza");
  // Orden pensado para la cuadrícula: retrato 2×2, dos fotos pequeñas a su lado y debajo Suzuka a lo ancho
  const gallery = (["portrait", "pole", "zandvoort", "suzuka"] as const)
    .map((key) => ({ key, img: photo(key) }))
    .filter((g): g is { key: (typeof g)["key"]; img: NonNullable<typeof g.img> } => Boolean(g.img));
  // Retrato oficial de cuerpo entero de 2026 (fondo transparente)
  const portrait = driverBodyImage("mercedes", "andant01", 2026, "front");

  const { rounds, a: ant } = duel;
  const finalLead = lead.at(-1);
  const mexico = rounds.find((r) => r.circuitId === "rodriguez");
  const mexicoShape = mexico && trackShape(mexico.circuitId, 2026);
  // Cifras directas en la balanza: el peor momento, el mejor y el final
  const gaps = lead.map((l) => l.me - l.rival);
  const highlight = lead.length
    ? [lead[gaps.indexOf(Math.min(...gaps))].round, lead[gaps.indexOf(Math.max(...gaps))].round, lead.at(-1)!.round]
    : [];

  return (
    <div className="space-y-24">
      {/* ---------- PORTADA ---------- */}
      <section
        className="relative -mx-4 overflow-hidden border-y border-white/10 sm:mx-0 sm:rounded-[2rem] sm:border"
        style={{ background: SURFACE }}
      >
        {hero && <CommonsImg img={hero} alt={c.heroAlt} priority sizes="100vw" className="object-[50%_60%] opacity-60" />}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(90deg, ${SURFACE} 0%, ${SURFACE}e6 40%, ${SURFACE}66 75%, ${SURFACE}33 100%), linear-gradient(0deg, ${SURFACE} 0%, transparent 50%)`,
          }}
        />
        <span
          className="display pointer-events-none absolute -bottom-10 right-2 select-none text-[13rem] leading-none text-transparent sm:-bottom-20 sm:right-8 sm:text-[26rem]"
          style={{ WebkitTextStroke: "2px rgb(0 215 182 / 0.3)" }}
          aria-hidden
        >
          12
        </span>
        <div className="relative grid min-h-[36rem] items-end gap-6 p-6 sm:p-12 lg:grid-cols-[1.3fr_1fr]">
          <div className="relative z-10 space-y-5 pb-4">
            <Link href="/drivers/antonelli" className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-white">
              <ArrowLeft size={16} /> {c.back}
            </Link>
            {/* Tricolor italiana */}
            <div className="flex h-1 w-16 overflow-hidden rounded-full" aria-hidden>
              <span className="flex-1 bg-[#009246]" />
              <span className="flex-1 bg-white" />
              <span className="flex-1 bg-[#ce2b37]" />
            </div>
            <p className="eyebrow" style={{ color: TEAL }}>
              {c.eyebrow}
            </p>
            <div>
              <p className="text-2xl font-semibold text-white/85 sm:text-3xl">Andrea Kimi Antonelli</p>
              <h1 className="display text-6xl uppercase sm:text-8xl">{c.title}</h1>
            </div>
            <p className="max-w-xl text-lg text-white/80">{c.subtitle}</p>
            <span
              className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold uppercase tracking-wider"
              style={{ background: TEAL, color: SURFACE }}
            >
              <Crown size={16} /> {c.badge}
            </span>
          </div>
          {portrait && (
            <Image
              src={portrait}
              alt="Andrea Kimi Antonelli"
              width={520}
              height={680}
              priority
              className="relative z-10 -mb-12 hidden h-[32rem] w-auto justify-self-end object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.6)] lg:block"
            />
          )}
        </div>
      </section>

      {/* ---------- INTRO + CIFRAS ---------- */}
      <section>
        <p className="max-w-3xl text-xl leading-relaxed text-ink-2">{c.intro}</p>
        <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 xl:grid-cols-6">
          {[
            { v: ant.wins, l: c.stats.wins, s: ` / ${rounds.length}` },
            { v: ant.points, l: c.stats.points },
            { v: ant.podiums, l: c.stats.podiums },
            { v: ant.poles, l: c.stats.poles },
            { v: finalLead ? finalLead.me - finalLead.rival : 0, l: c.stats.margin, p: "+" },
            { v: Number(c.ageValue), l: c.stats.age },
          ].map((x) => (
            <div key={x.l}>
              <p className="display text-6xl sm:text-7xl" style={{ color: TEAL }}>
                {x.p}
                <CountUp value={x.v} />
                {x.s && <span className="text-2xl text-ink-3">{x.s}</span>}
              </p>
              <p className="eyebrow mt-1">{x.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- LA HISTORIA ---------- */}
      <section>
        <SectionTitle title={c.storyTitle} intro={c.storyIntro} />
        <ol className="relative space-y-10 border-l pl-6 sm:pl-10" style={{ borderColor: `${TEAL}4d` }}>
          {c.story.map((ch) => {
            const img = ch.photo ? photo(ch.photo) : undefined;
            return (
              <li key={ch.year} className="relative">
                <span
                  className="absolute -left-[31px] top-2 h-3.5 w-3.5 rounded-full border-2 sm:-left-[47px]"
                  style={{ borderColor: TEAL, background: ch.year === "2026" ? TEAL : SURFACE }}
                  aria-hidden
                />
                <div className={cn("grid gap-5", img && "lg:grid-cols-[1fr_24rem] lg:items-center")}>
                  <div>
                    <p className="display text-5xl sm:text-6xl" style={{ color: TEAL }}>
                      {ch.year}
                    </p>
                    <h3 className="display mt-1 text-2xl sm:text-3xl">{ch.title}</h3>
                    <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-2">{ch.text}</p>
                  </div>
                  {img && ch.caption && (
                    <PhotoBanner img={img} caption={ch.caption} small sizes="(min-width: 1024px) 24rem, 100vw" className="h-56 sm:h-64" />
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* ---------- RÉCORDS ---------- */}
      <section>
        <SectionTitle title={c.recordsTitle} intro={c.recordsIntro} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {c.records.map((r) => (
            <div
              key={r.label}
              className="rounded-[1.5rem] border p-5"
              style={{ borderColor: `${TEAL}40`, background: `radial-gradient(120% 100% at 100% 0%, ${TEAL}24, ${SURFACE} 60%)` }}
            >
              <Trophy size={18} style={{ color: TEAL }} aria-hidden />
              <p className="display mt-3 text-4xl">{r.value}</p>
              <p className="mt-1 font-semibold">{r.label}</p>
              <p className="mt-3 border-t border-white/10 pt-3 text-xs text-ink-3">{r.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- LA BALANZA ---------- */}
      {lead.length > 0 && (
        <section>
          <SectionTitle eyebrow="2026" title={c.scaleTitle} intro={c.scaleIntro} />
          <div className="glass p-4 sm:p-6">
            <GapChart
              locale={lang}
              points={lead.map((l) => ({
                round: l.round,
                label: gpName(l.raceName, locale),
                href: `/races/2026/${l.round}`,
                a: l.me,
                b: l.rival,
                bName: l.rivalName,
              }))}
              a={{ name: "Antonelli", color: ANT_COLOR }}
              b={{ name: c.rivalName, color: SECOND_COLOR }}
              labels={c.scale}
              highlight={highlight}
              surface={SURFACE}
            />
          </div>
        </section>
      )}

      {/* ---------- FOTO: MONZA ---------- */}
      {monza && <PhotoBanner img={monza} caption={c.bannerCaption} quote={c.quote} className="h-[20rem] sm:h-[28rem]" position="object-[50%_55%]" />}

      {/* ---------- CARRERA A CARRERA ---------- */}
      <section>
        <SectionTitle title={c.seasonTitle} intro={c.seasonIntro} />
        <DuelRaceGrid
          rounds={rounds}
          theme={THEME}
          locale={locale}
          labels={{
            started: c.started,
            pitLane: c.pitLane,
            retired: c.retired,
            leader: c.leader,
            tie: c.tie,
            sprintWin: c.sprintWin,
            fastestLap: c.fastestLap,
          }}
          lead={lead}
        />
      </section>

      {/* ---------- MOMENTOS ---------- */}
      <section>
        <SectionTitle title={c.momentsTitle} />
        <DuelMoments
          items={Object.entries(c.moments).map(([k, text]) => [Number(k), text ?? ""])}
          rounds={rounds}
          theme={THEME}
          locale={locale}
          retired={c.retired}
        />
      </section>

      {/* ---------- MÉXICO: CAMPEÓN ---------- */}
      <section
        className="relative -mx-4 overflow-hidden border-y px-6 py-12 sm:mx-0 sm:rounded-[2rem] sm:border sm:p-12"
        style={{ borderColor: `${TEAL}4d`, background: `radial-gradient(90% 120% at 100% 0%, ${TEAL}29, ${SURFACE} 55%)` }}
      >
        <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="eyebrow" style={{ color: TEAL }}>
              {c.finalEyebrow}
            </p>
            <h2 className="display mt-2 text-7xl uppercase sm:text-9xl">{c.finalTitle}</h2>
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-ink-2">
              {c.finalText.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
            {mexico && (
              <Link
                href={`/races/2026/${mexico.round}`}
                className="mt-6 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold hover:bg-white/5"
                style={{ borderColor: `${TEAL}80` }}
              >
                <Flag iso={countryToIso(mexico.country)} /> {gpName(mexico.raceName, locale)} · {resultLabel(mexico.a, c.retired)}
              </Link>
            )}
          </div>
          {mexicoShape && (
            <div className="mx-auto aspect-square w-full max-w-sm">
              <TrackOutline shape={mexicoShape} variant="flat" color={TEAL} duration={14} className="h-full w-full" />
            </div>
          )}
        </div>
      </section>

      {/* ---------- LO QUE SIGNIFICA ---------- */}
      <section>
        <SectionTitle title={c.legacyTitle} />
        <HonourCards cards={c.legacy} theme={THEME} icon={<Crown size={18} aria-hidden />} />
      </section>

      {/* ---------- RADIOS ---------- */}
      <section>
        <SectionTitle title={c.radiosTitle} intro={c.radiosIntro} />
        <DuelRadios clips={radios} titles={c.radios} theme={THEME} labels={{ play: c.play, pause: c.pause }} />
      </section>

      {/* ---------- GALERÍA ---------- */}
      {gallery.length > 0 && (
        <section>
          <SectionTitle title={c.galleryTitle} />
          <div className="grid auto-rows-[11rem] grid-cols-2 gap-3 sm:auto-rows-[14rem] lg:grid-cols-4">
            {gallery.map(({ key, img }) => (
              <PhotoBanner
                key={key}
                img={img}
                caption={c.gallery[key]}
                small
                sizes={["portrait", "suzuka"].includes(key) ? GALLERY_WIDE : GALLERY_NARROW}
                className={cn("h-full", key === "portrait" && "col-span-2 row-span-2", key === "suzuka" && "col-span-2")}
                position={key === "portrait" ? "object-[50%_25%]" : undefined}
              />
            ))}
          </div>
        </section>
      )}

      {/* ---------- CRÉDITOS ---------- */}
      <section className="border-t border-line pt-8 text-xs leading-relaxed text-ink-3">
        <p className="eyebrow mb-2">{c.creditsTitle}</p>
        {c.credits.map((line) => (
          <p key={line} className="mb-1">
            {line}
          </p>
        ))}
        <Link href="/drivers/antonelli" className="mt-4 inline-flex items-center gap-2 text-sm text-ink-2 hover:text-ink">
          <ArrowLeft size={14} /> {c.back}
        </Link>
      </section>
    </div>
  );
}
