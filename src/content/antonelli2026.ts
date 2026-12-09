// Textos de la página especial "Kimi Antonelli, campeón 2026" (es / en): su historia completa, de los
// karts de Bolonia al título. Las cifras de la temporada se calculan con datos de Jolpica
// (src/lib/duel.ts); aquí van los hechos ya cerrados, comprobados con la API y con su biografía.
// Las claves numéricas de `moments` y `radios` son rondas de 2026.

type Card = { title: string; text: string };
export type StoryPhoto = "f4" | "freca" | "f2" | "debut" | "firstWin";
type Chapter = { year: string; title: string; text: string; photo?: StoryPhoto; caption?: string };
type RecordCard = { value: string; label: string; note: string };

type Copy = {
  eyebrow: string;
  title: string;
  subtitle: string;
  badge: string;
  heroAlt: string;
  intro: string;
  stats: { wins: string; points: string; podiums: string; poles: string; margin: string; age: string };
  ageValue: string;
  storyTitle: string;
  storyIntro: string;
  story: Chapter[];
  recordsTitle: string;
  recordsIntro: string;
  records: RecordCard[];
  scaleTitle: string;
  scaleIntro: string;
  scale: { aAhead: string; bAhead: string; tie: string; table: string; round: string; gp: string; gap: string };
  rivalName: string;
  quote: string;
  bannerCaption: string;
  seasonTitle: string;
  seasonIntro: string;
  started: (grid: number) => string;
  pitLane: string;
  retired: string;
  leader: string;
  tie: string;
  sprintWin: string;
  fastestLap: string;
  momentsTitle: string;
  moments: Partial<Record<number, string>>;
  finalEyebrow: string;
  finalTitle: string;
  finalText: string[];
  radiosTitle: string;
  radiosIntro: string;
  radios: Partial<Record<number, string>>;
  play: string;
  pause: string;
  legacyTitle: string;
  legacy: Card[];
  galleryTitle: string;
  gallery: Record<"portrait" | "pole" | "suzuka" | "zandvoort", string>;
  creditsTitle: string;
  credits: string[];
  back: string;
};

export const ANTONELLI_2026: Record<"es" | "en", Copy> = {
  es: {
    eyebrow: "Campeón del mundo · Temporada 2026",
    title: "El campeón más joven",
    subtitle:
      "De los karts de Bolonia al título mundial con 20 años: la historia del piloto más joven en ser campeón de Fórmula 1 y del primer italiano en lograrlo desde 1953",
    badge: "Campeón del mundo 2026",
    heroAlt: "El Mercedes de Antonelli en el Red Bull Ring en 2026",
    intro:
      "En 2026, en su segunda temporada en la Fórmula 1, Andrea Kimi Antonelli ganó diez carreras con Mercedes, lideró el Mundial desde la tercera cita y se proclamó campeón en México con cuatro carreras por delante. Tenía 20 años y 68 días: nadie había sido campeón tan joven. Esta es su historia, desde el principio.",
    stats: {
      wins: "Victorias",
      points: "Puntos",
      podiums: "Podios",
      poles: "Salidas desde la pole",
      margin: "Puntos de ventaja al final",
      age: "Años al ser campeón",
    },
    ageValue: "20",
    storyTitle: "La historia",
    storyIntro: "Quince años de carreras, de un kart en Forlì al título mundial.",
    story: [
      {
        year: "2006",
        title: "Bolonia",
        text: "Nació el 25 de agosto de 2006 en Bolonia y creció en Casalecchio di Reno, rodeado de carreras: su padre, Marco Antonelli, fue piloto de gran turismo y dirige su propio equipo, AKM Motorsport. Su segundo nombre, Kimi, no es un homenaje a Räikkönen: se lo sugirió a su padre un amigo, el expiloto Enrico Bertaggia. Su ídolo era Ayrton Senna.",
      },
      {
        year: "2011–2021",
        title: "Los karts",
        text: "Empezó a correr con cinco años en el circuito de Galliano Park, en Forlì. En 2018 entró en el programa de jóvenes de Mercedes; en 2019 ganó seis títulos internacionales y el campeonato de Italia, y en 2020 y 2021 fue campeón de Europa en la categoría reina, la OK.",
      },
      {
        year: "2022",
        title: "Doble campeón de Fórmula 4",
        text: "En su primera temporada completa en monoplazas, con el equipo Prema, ganó a la vez la Fórmula 4 italiana y la alemana, y se llevó el oro con Italia en los FIA Motorsport Games.",
        photo: "f4",
        caption: "En el podio de Spa · Fórmula 4 alemana 2022",
      },
      {
        year: "2023",
        title: "Fórmula Regional",
        text: "Fue campeón de la Fórmula Regional de Oriente Medio y de la Fórmula Regional europea, otra vez con Prema. Mercedes decidió entonces que se saltara la Fórmula 3.",
        photo: "freca",
        caption: "Con el Prema en Hockenheim · Fórmula Regional europea 2023",
      },
      {
        year: "2024",
        title: "Directo a la Fórmula 2",
        text: "Con 17 años dio el salto a la Fórmula 2 con Prema y ganó dos carreras: el sprint de Silverstone y la carrera principal de Hungría. En el fin de semana de Monza, Mercedes lo anunció como sustituto de Lewis Hamilton para 2025.",
        photo: "f2",
        caption: "En Silverstone, el fin de semana de su primera victoria · Fórmula 2 2024",
      },
      {
        year: "2025",
        title: "El debut",
        text: "Debutó en Australia bajo la lluvia y remontó del 16.º al 4.º puesto. En Miami fue el más joven en lograr una pole, la del sprint, y en Canadá subió a su primer podio. Tras un verano difícil, cerró el año con un segundo puesto en Brasil y un tercero en Las Vegas: séptimo en el Mundial con 150 puntos, el récord de un novato.",
        photo: "debut",
        caption: "Su Mercedes en Imola · GP de Emilia-Romaña 2025",
      },
      {
        year: "2026",
        title: "Campeón del mundo",
        text: "Mercedes acertó con el nuevo reglamento de motores y aerodinámica activa, y Antonelli lo aprovechó como nadie: diez victorias, siete salidas desde la pole y el título asegurado en México con cuatro carreras por delante.",
        photo: "firstWin",
        caption: "Subido a su Mercedes tras su primera victoria · GP de China 2026",
      },
    ],
    recordsTitle: "Los récords",
    recordsIntro: "Algunas de las marcas que batió en dos temporadas.",
    records: [
      { value: "20 años", label: "El campeón más joven de la historia", note: "Con 20 años y 68 días. Antes: Sebastian Vettel, 23 años y 134 días (2010)." },
      { value: "19 años", label: "El poleman más joven", note: "En China 2026. Antes: Sebastian Vettel, 21 años y 72 días (Monza 2008)." },
      { value: "19 años", label: "El líder del Mundial más joven", note: "Tras ganar en Japón, la tercera carrera de 2026." },
      { value: "5", label: "Victorias seguidas desde la primera", note: "China, Japón, Miami, Canadá y Mónaco." },
      { value: "Mónaco", label: "El grand chelem más joven", note: "Pole, victoria, vuelta rápida y todas las vueltas en cabeza, con 19 años." },
      { value: "Silverstone", label: "El ganador más joven de un sprint", note: "En el Gran Premio de Gran Bretaña de 2026, con 19 años." },
      { value: "150", label: "Puntos en su primera temporada", note: "El récord de un novato, en 2025." },
      { value: "1953", label: "El primer italiano campeón desde Ascari", note: "Alberto Ascari ganó los títulos de 1952 y 1953 con Ferrari." },
    ],
    scaleTitle: "La balanza",
    scaleIntro:
      "Puntos de ventaja de Antonelli sobre el segundo del Mundial después de cada carrera, fuera quien fuera ese segundo en cada momento: su compañero George Russell casi todo el año, Lewis Hamilton en algunas carreras y Max Verstappen al final. Solo estuvo por detrás tras las dos primeras.",
    scale: {
      aAhead: "Antonelli por delante",
      bAhead: "El segundo por delante",
      tie: "Empate",
      table: "Ver como tabla",
      round: "Ronda",
      gp: "Gran Premio",
      gap: "Diferencia",
    },
    rivalName: "El segundo",
    quote: "De Monza a campeón del mundo.",
    bannerCaption: "Antonelli en Monza, el día que ganó en casa · GP de Italia 2026",
    seasonTitle: "Carrera a carrera",
    seasonIntro:
      "Las 23 carreras de 2026, con el resultado de Antonelli y el de su compañero, George Russell, con el mismo coche. La corona marca las carreras tras las que lideraba el Mundial. Toca cualquiera para verla completa.",
    started: (grid) => `Salió ${grid}.º`,
    pitLane: "Salió del pit lane",
    retired: "ABD",
    leader: "Líder del Mundial",
    tie: "Empate a puntos",
    sprintWin: "Ganó el sprint",
    fastestLap: "Vuelta rápida",
    momentsTitle: "El año del título",
    moments: {
      1: "Segundo en Australia, por detrás de su compañero George Russell, en el estreno del nuevo reglamento.",
      2: "Primera pole y primera victoria, con vuelta rápida incluida. Con 19 años, es el poleman más joven de la historia.",
      3: "Gana en Suzuka y se pone líder del Mundial por primera vez. Ya no lo soltará.",
      6: "Grand chelem en Mónaco: pole, victoria, vuelta rápida y todas las vueltas en cabeza. Es su quinta victoria seguida.",
      7: "El primer tropiezo: 16.º en Barcelona, el día que Lewis Hamilton gana con Ferrari.",
      9: "Gana el sprint de Silverstone, pero el domingo se le complica y termina 15.º.",
      10: "Vuelve a ganar desde la pole, en Spa.",
      13: "Sale 19.º en Monza y gana en casa. Ningún italiano ganaba el Gran Premio de Italia desde Ludovico Scarfiotti en 1966.",
      14: "Gana el primer Gran Premio de España en el nuevo circuito de Madrid.",
      15: "Desde el 16.º puesto de la parrilla de Bakú remonta hasta el quinto.",
      18: "Pole y victoria en Austin: llega a México con 123 puntos de ventaja sobre Russell.",
      19: "Tercero en México: es campeón del mundo con cuatro carreras por delante.",
      20: "Un trompo en Brasil le cuesta el liderato de la carrera, pero Mercedes celebra allí su noveno título de constructores.",
      21: "Hace el mejor tiempo en la clasificación de Las Vegas, pero una sanción por cambiar piezas del motor lo manda al sexto puesto; termina cuarto.",
      22: "Décima victoria del año en Catar, con más de 31 segundos de ventaja sobre Russell.",
      23: "Cierra la temporada con un podio en Abu Dabi, tercero.",
    },
    finalEyebrow: "Ciudad de México · 1 de noviembre de 2026",
    finalTitle: "Campeón",
    finalText: [
      "Antonelli llegó a México con 123 puntos de ventaja sobre su compañero George Russell, segundo en el Mundial, y solo quedaban cinco carreras.",
      "Max Verstappen ganó la carrera y pasó a ser segundo. Antonelli terminó tercero: con 119 puntos de ventaja y solo 100 en juego en las cuatro carreras restantes, el título ya era suyo.",
      "Con 20 años y 68 días se convirtió en el campeón más joven de la historia de la Fórmula 1 y en el primer italiano campeón del mundo desde Alberto Ascari en 1953. Solo había necesitado dos temporadas, como Jacques Villeneuve y Lewis Hamilton.",
    ],
    radiosTitle: "Radios para el recuerdo",
    radiosIntro:
      "Radios oficiales del equipo, grabadas justo después de cruzar la meta en algunas de sus victorias y el día del título. De las primeras carreras del año no se conservan.",
    radios: {
      5: "Canadá · tras su cuarta victoria seguida",
      10: "Spa · tras ganar desde la pole",
      13: "Monza · tras ganar en casa desde el 19.º puesto",
      14: "Madrid · tras ganar en el estreno del nuevo circuito",
      18: "Austin · tras su novena victoria del año",
      19: "México · al proclamarse campeón del mundo",
      22: "Catar · tras su décima victoria",
    },
    play: "Reproducir",
    pause: "Pausa",
    legacyTitle: "Lo que significa",
    legacy: [
      { title: "El más joven", text: "Rebajó en más de tres años el récord de Sebastian Vettel como campeón más joven de la historia." },
      { title: "Italia vuelve", text: "Ningún italiano era campeón del mundo de Fórmula 1 desde Alberto Ascari en 1953." },
      { title: "Mercedes, otra vez", text: "Su temporada llevó a Mercedes a su noveno título de constructores, el primero desde 2021." },
      { title: "Y es solo el principio", text: "Tiene contrato con Mercedes al menos hasta el final de 2027." },
    ],
    galleryTitle: "Galería",
    gallery: {
      portrait: "Antonelli en Zandvoort · GP de los Países Bajos 2026",
      pole: "Con el premio a la pole, la primera de su carrera · GP de China 2026",
      suzuka: "Camino de la curva Spoon en Suzuka · GP de Japón 2026",
      zandvoort: "En pista en Zandvoort · GP de los Países Bajos 2026",
    },
    creditsTitle: "Créditos",
    credits: [
      "Estadísticas calculadas con datos de Jolpica-F1; las poles cuentan las salidas desde la primera posición. Récords y datos de su biografía comprobados con la Wikipedia.",
      "Radios: grabaciones oficiales de Formula 1 Live Timing, obtenidas a través de OpenF1. © Formula 1.",
      "Fotos de Wikimedia Commons: Lukas Raich, Steffen Prößdorf, Jen Ross, Liauzh, Gzzz y Martin Lee (CC BY y CC BY-SA). Cada foto enlaza a su ficha con autor y licencia. Retrato oficial: © Formula 1.",
    ],
    back: "Volver a Kimi Antonelli",
  },
  en: {
    eyebrow: "World champion · 2026 season",
    title: "The youngest champion",
    subtitle:
      "From the karts of Bologna to the world title at 20: the story of the youngest Formula 1 world champion and the first Italian to win it since 1953",
    badge: "2026 world champion",
    heroAlt: "Antonelli's Mercedes at the Red Bull Ring in 2026",
    intro:
      "In 2026, in his second Formula 1 season, Andrea Kimi Antonelli won ten races with Mercedes, led the championship from the third round and clinched the title in Mexico with four races to spare. He was 20 years and 68 days old: nobody had ever been champion so young. This is his story, from the beginning.",
    stats: {
      wins: "Wins",
      points: "Points",
      podiums: "Podiums",
      poles: "Starts from pole",
      margin: "Final points margin",
      age: "Age when crowned",
    },
    ageValue: "20",
    storyTitle: "The story",
    storyIntro: "Fifteen years of racing, from a kart in Forlì to the world title.",
    story: [
      {
        year: "2006",
        title: "Bologna",
        text: "He was born on 25 August 2006 in Bologna and grew up in Casalecchio di Reno, surrounded by racing: his father, Marco Antonelli, raced GT cars and runs his own team, AKM Motorsport. His middle name, Kimi, is not a tribute to Räikkönen: it was suggested to his father by a friend, former driver Enrico Bertaggia. His idol was Ayrton Senna.",
      },
      {
        year: "2011–2021",
        title: "Karting",
        text: "He started racing at five at the Galliano Park circuit in Forlì. In 2018 he joined the Mercedes junior programme; in 2019 he won six international titles and the Italian championship, and in 2020 and 2021 he was European champion in the top OK class.",
      },
      {
        year: "2022",
        title: "Double Formula 4 champion",
        text: "In his first full single-seater season, with Prema, he won the Italian and German Formula 4 championships at the same time, and took gold for Italy at the FIA Motorsport Games.",
        photo: "f4",
        caption: "On the Spa podium · 2022 German Formula 4",
      },
      {
        year: "2023",
        title: "Formula Regional",
        text: "He was champion of Formula Regional Middle East and of the Formula Regional European Championship, again with Prema. Mercedes then decided he would skip Formula 3.",
        photo: "freca",
        caption: "In the Prema at Hockenheim · 2023 Formula Regional European Championship",
      },
      {
        year: "2024",
        title: "Straight to Formula 2",
        text: "Aged 17, he stepped up to Formula 2 with Prema and won two races: the Silverstone sprint and the Hungary feature race. On the Monza weekend, Mercedes announced him as Lewis Hamilton's replacement for 2025.",
        photo: "f2",
        caption: "At Silverstone, the weekend of his first win · 2024 Formula 2",
      },
      {
        year: "2025",
        title: "The debut",
        text: "He made his debut in Australia in the rain and climbed from 16th to 4th. In Miami he became the youngest driver to take a pole, for the sprint, and in Canada he scored his first podium. After a difficult summer he ended the year with second in Brazil and third in Las Vegas: seventh in the championship with 150 points, a record for a rookie.",
        photo: "debut",
        caption: "His Mercedes at Imola · 2025 Emilia Romagna GP",
      },
      {
        year: "2026",
        title: "World champion",
        text: "Mercedes got the new engine and active-aero rules right, and Antonelli made the most of it: ten wins, seven starts from pole and the title sealed in Mexico with four races to go.",
        photo: "firstWin",
        caption: "Standing on his Mercedes after his first win · 2026 Chinese GP",
      },
    ],
    recordsTitle: "The records",
    recordsIntro: "Some of the marks he broke in two seasons.",
    records: [
      { value: "20 years", label: "The youngest champion in history", note: "Aged 20 years and 68 days. Before: Sebastian Vettel, 23 years and 134 days (2010)." },
      { value: "19 years", label: "The youngest polesitter", note: "In China 2026. Before: Sebastian Vettel, 21 years and 72 days (Monza 2008)." },
      { value: "19 years", label: "The youngest championship leader", note: "After winning in Japan, the third race of 2026." },
      { value: "5", label: "Consecutive wins from his first", note: "China, Japan, Miami, Canada and Monaco." },
      { value: "Monaco", label: "The youngest grand chelem", note: "Pole, win, fastest lap and every lap led, aged 19." },
      { value: "Silverstone", label: "The youngest sprint winner", note: "At the 2026 British Grand Prix, aged 19." },
      { value: "150", label: "Points in his first season", note: "A record for a rookie, in 2025." },
      { value: "1953", label: "The first Italian champion since Ascari", note: "Alberto Ascari won the 1952 and 1953 titles with Ferrari." },
    ],
    scaleTitle: "The balance",
    scaleIntro:
      "Antonelli's points lead over the second-placed driver after every race, whoever that was at the time: team-mate George Russell for most of the year, Lewis Hamilton for a few races and Max Verstappen at the end. He was only behind after the first two.",
    scale: {
      aAhead: "Antonelli ahead",
      bAhead: "The runner-up ahead",
      tie: "Level",
      table: "View as table",
      round: "Round",
      gp: "Grand Prix",
      gap: "Gap",
    },
    rivalName: "Runner-up",
    quote: "From Monza to world champion.",
    bannerCaption: "Antonelli at Monza, the day he won at home · 2026 Italian GP",
    seasonTitle: "Race by race",
    seasonIntro:
      "All 23 races of 2026, with Antonelli's result and that of his team-mate George Russell, in the same car. The crown marks the races after which he led the championship. Tap any of them to see the full race.",
    started: (grid) => `Started P${grid}`,
    pitLane: "Started from the pit lane",
    retired: "DNF",
    leader: "Championship leader",
    tie: "Level on points",
    sprintWin: "Won the sprint",
    fastestLap: "Fastest lap",
    momentsTitle: "The title year",
    moments: {
      1: "Second in Australia, behind team-mate George Russell, as the new rules make their debut.",
      2: "First pole and first win, with the fastest lap too. At 19, he is the youngest polesitter in history.",
      3: "He wins at Suzuka and takes the championship lead for the first time. He will never give it up.",
      6: "Grand chelem at Monaco: pole, win, fastest lap and every lap led. It is his fifth win in a row.",
      7: "The first stumble: 16th in Barcelona, the day Lewis Hamilton wins for Ferrari.",
      9: "He wins the Silverstone sprint, but Sunday goes wrong and he finishes 15th.",
      10: "Back to winning from pole, at Spa.",
      13: "He starts 19th at Monza and wins at home. No Italian had won the Italian Grand Prix since Ludovico Scarfiotti in 1966.",
      14: "He wins the first Spanish Grand Prix at the new Madrid circuit.",
      15: "From 16th on the grid in Baku he climbs to fifth.",
      18: "Pole and victory in Austin: he arrives in Mexico 123 points clear of Russell.",
      19: "Third in Mexico: he is world champion with four races to spare.",
      20: "A spin in Brazil costs him the lead of the race, but Mercedes celebrates its ninth constructors' title there.",
      21: "He sets the fastest qualifying time in Las Vegas, but a penalty for changing engine parts drops him to sixth; he finishes fourth.",
      22: "His tenth win of the year in Qatar, more than 31 seconds clear of Russell.",
      23: "He ends the season with a podium in Abu Dhabi, in third.",
    },
    finalEyebrow: "Mexico City · 1 November 2026",
    finalTitle: "Champion",
    finalText: [
      "Antonelli arrived in Mexico 123 points clear of team-mate George Russell, second in the championship, with only five races left.",
      "Max Verstappen won the race and moved up to second. Antonelli finished third: with a 119-point lead and only 100 points left in the last four races, the title was his.",
      "At 20 years and 68 days he became the youngest champion in Formula 1 history and the first Italian world champion since Alberto Ascari in 1953. He had needed only two seasons, like Jacques Villeneuve and Lewis Hamilton.",
    ],
    radiosTitle: "Radios to remember",
    radiosIntro:
      "Official team radio recorded right after crossing the line at some of his wins and on the day of the title. None survive from the first races of the year.",
    radios: {
      5: "Canada · after his fourth win in a row",
      10: "Spa · after winning from pole",
      13: "Monza · after winning at home from 19th",
      14: "Madrid · after winning on the new circuit's debut",
      18: "Austin · after his ninth win of the year",
      19: "Mexico · becoming world champion",
      22: "Qatar · after his tenth win",
    },
    play: "Play",
    pause: "Pause",
    legacyTitle: "What it means",
    legacy: [
      { title: "The youngest", text: "He beat Sebastian Vettel's record as the youngest champion in history by more than three years." },
      { title: "Italy is back", text: "No Italian had been Formula 1 world champion since Alberto Ascari in 1953." },
      { title: "Mercedes, again", text: "His season took Mercedes to its ninth constructors' title, the first since 2021." },
      { title: "Only the beginning", text: "He is under contract with Mercedes until at least the end of 2027." },
    ],
    galleryTitle: "Gallery",
    gallery: {
      portrait: "Antonelli at Zandvoort · 2026 Dutch GP",
      pole: "With the pole award, the first of his career · 2026 Chinese GP",
      suzuka: "Heading for Spoon Curve at Suzuka · 2026 Japanese GP",
      zandvoort: "On track at Zandvoort · 2026 Dutch GP",
    },
    creditsTitle: "Credits",
    credits: [
      "Statistics computed from Jolpica-F1 data; poles count starts from first place on the grid. Records and biographical facts checked against Wikipedia.",
      "Radio: official Formula 1 Live Timing recordings, obtained through OpenF1. © Formula 1.",
      "Photos from Wikimedia Commons: Lukas Raich, Steffen Prößdorf, Jen Ross, Liauzh, Gzzz and Martin Lee (CC BY and CC BY-SA). Each photo links to its page with author and licence. Official portrait: © Formula 1.",
    ],
    back: "Back to Kimi Antonelli",
  },
};

export const PHOTOS = {
  hero: "File:FIA F1 Austria 2026 Nr. 12 Antonelli (4).jpg",
  monza: "File:Antonelli Italian Grand Prix 2026 (cropped).jpg",
  f4: "File:F4 Germany 2022 Spa Podium Race 1 (1).jpg",
  freca: "File:2023-10-20 Motorsport, Formula Regional, Hockenheimring 2023 1DX 3712.jpg",
  f2: "File:2024 FIA Formula 2 Silverstone (54042418346).jpg",
  debut: "File:FIA F1 Imola 2025 No. 12 Antonelli.jpg",
  firstWin: "File:2026 Chinese GP - Mercedes - Kimi Antonelli - Post Race Celebration.jpg",
  portrait: "File:2026-08-22 Motorsport, Formel 1, Großer Preis der Niederlande 2026 STP 2547.jpg",
  pole: "File:2026 Chinese GP - Mercedes - Kimi Antonelli - Pole Position Award.jpg",
  suzuka: "File:Mercedes W17 - Kimi Antonelli approaches Spoon Curve at Suzuka during the 2026 Japanese GP (55194289192).jpg",
  zandvoort: "File:2026-08-23 Motorsport, Formel 1, Großer Preis der Niederlande 2026 STP 2931.jpg",
};
