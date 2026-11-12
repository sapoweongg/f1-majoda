# Modelo entidad-relación de F1 Majoda

F1 Majoda trabaja con datos de tres orígenes:

| Origen | Qué guarda | Cómo se usa |
|---|---|---|
| **Supabase** (PostgreSQL) | La única base de datos propia: las valoraciones de cada carrera (`race_ratings`) y su resumen (`race_rating_summary`). | La web lee y escribe desde su servidor con la service role key. Está apagada hasta que se configure (ver `CLAUDE.md`). |
| **Jolpica-F1** (API, modelo de Ergast) | Temporadas, circuitos, carreras, pilotos, equipos, resultados, clasificaciones, vueltas, paradas y mundiales desde 1950. | Se consulta por HTTP y se guarda en la caché de datos de Next (`src/lib/api/jolpica.ts`). |
| **OpenF1** (API) | Datos de sesión desde 2023: sesiones, neumáticos, vueltas por sector, telemetría, meteorología y dirección de carrera. | Igual, en `src/lib/api/openf1.ts`. |

Los tres diagramas siguientes muestran cada parte. Las relaciones entre orígenes no son claves foráneas reales (están en sistemas distintos): son **relaciones lógicas** que resuelve el código, y se marcan como tales.

## 1. Modelo principal: carreras y resultados (Jolpica)

Es el corazón de la web: casi todas las páginas leen de aquí.

```mermaid
erDiagram
  TEMPORADA ||--o{ CARRERA : "se compone de"
  CIRCUITO ||--o{ CARRERA : "acoge"
  CARRERA ||--o{ RESULTADO : "tiene"
  CARRERA ||--o{ RESULTADO_SPRINT : "tiene"
  CARRERA ||--o{ CLASIFICACION : "tiene"
  CARRERA ||--o{ VUELTA : "registra"
  CARRERA ||--o{ PARADA : "registra"
  CARRERA ||--o{ MUNDIAL_PILOTOS : "deja"
  CARRERA ||--o{ MUNDIAL_EQUIPOS : "deja"
  PILOTO ||--o{ RESULTADO : "obtiene"
  EQUIPO ||--o{ RESULTADO : "obtiene"
  PILOTO ||--o{ RESULTADO_SPRINT : "obtiene"
  EQUIPO ||--o{ RESULTADO_SPRINT : "obtiene"
  PILOTO ||--o{ CLASIFICACION : "marca"
  EQUIPO ||--o{ CLASIFICACION : "marca"
  PILOTO ||--o{ VUELTA : "da"
  PILOTO ||--o{ PARADA : "hace"
  PILOTO ||--o{ MUNDIAL_PILOTOS : "ocupa"
  MUNDIAL_PILOTOS }o--|{ EQUIPO : "corre con"
  EQUIPO ||--o{ MUNDIAL_EQUIPOS : "ocupa"

  TEMPORADA {
    int season PK "año (1950…)"
  }
  CIRCUITO {
    string circuitId PK "p. ej. monza"
    string circuitName
    string locality
    string country
    float lat
    float long
    string url "Wikipedia"
  }
  CARRERA {
    int season PK, FK
    int round PK "1…24"
    string circuitId FK
    string raceName
    date date
    time time "UTC"
    datetime firstPractice "y demás sesiones del fin de semana"
    datetime qualifying
    datetime sprint "solo fines de semana con sprint"
  }
  PILOTO {
    string driverId PK "p. ej. max_verstappen"
    string code "VER (desde 2014; antes, a veces vacío)"
    int permanentNumber
    string givenName
    string familyName
    date dateOfBirth
    string nationality
    string url "Wikipedia"
  }
  EQUIPO {
    string constructorId PK "p. ej. red_bull"
    string name
    string nationality
    string url
  }
  RESULTADO {
    int resultId PK "un piloto puede tener dos filas (coches compartidos, años 50)"
    int season FK
    int round FK
    string driverId FK
    string constructorId FK
    int number "dorsal"
    int grid "posición de salida (1 = pole)"
    int position "nula si no se clasificó"
    string positionText "1…, R abandono, D descalificado, W retirado, N no clasificado"
    float points
    int laps
    string status "Finished, +1 Lap, Engine…"
    string time
    int fastestLapRank "desde 2004"
    string fastestLapTime
  }
  RESULTADO_SPRINT {
    int season PK, FK
    int round PK, FK
    string driverId PK, FK
    string constructorId FK
    int grid
    int position
    string positionText
    float points
  }
  CLASIFICACION {
    int season PK, FK
    int round PK, FK
    string driverId PK, FK
    string constructorId FK
    int position
    string q1
    string q2
    string q3
  }
  VUELTA {
    int season PK, FK
    int round PK, FK
    int lap PK
    string driverId PK, FK
    int position
    string time
  }
  PARADA {
    int season PK, FK
    int round PK, FK
    string driverId PK, FK
    int stop PK "1.ª, 2.ª…"
    int lap
    string time "hora del día"
    string duration
  }
  MUNDIAL_PILOTOS {
    int season PK, FK
    int round PK, FK "clasificación tras esa ronda"
    string driverId PK, FK
    int position
    string positionText
    float points
    int wins
  }
  MUNDIAL_EQUIPOS {
    int season PK, FK
    int round PK, FK
    string constructorId PK, FK
    int position
    string positionText
    float points
    int wins
  }
```

**Notas del modelo:**
- `CARRERA` tiene clave compuesta (`season`, `round`): es como la identifica la API en las URL (`/2021/22/results`).
- `RESULTADO` lleva una clave propia (`resultId`) porque en los años 50 los pilotos se cambiaban de coche en carrera y un mismo piloto puede tener dos filas en una carrera. Por eso la pole se calcula con `isPole` (`src/lib/poles.ts`) y no solo con `grid = 1`.
- `MUNDIAL_PILOTOS` se relaciona con varios `EQUIPO`: un piloto que cambió de equipo a mitad de temporada aparece con los dos.
- Las clasificaciones (`CLASIFICACION`) solo existen desde 1994 y las vueltas rápidas (`fastestLapRank`) desde 2004.

## 2. Valoraciones (Supabase, base de datos propia)

```mermaid
erDiagram
  CARRERA ||--o{ VALORACION : "recibe (relación lógica)"
  VALORACION }o--|| RESUMEN_VALORACIONES : "se resume en (vista)"

  CARRERA {
    int season PK "en Jolpica"
    int round PK
  }
  VALORACION {
    bigint id PK "identity"
    smallint season "1950…2100, junto con round apunta a CARRERA"
    smallint round "1…40"
    smallint rating "1…5 estrellas"
    char voter_hash "SHA-256 de sal + IP + navegador; la IP no se guarda"
    timestamptz created_at
  }
  RESUMEN_VALORACIONES {
    smallint season PK "vista: GROUP BY season, round"
    smallint round PK
    int votes
    numeric average "media con 2 decimales"
    int s1 "votos de 1 estrella"
    int s2
    int s3
    int s4
    int s5
  }
```

- Tabla `race_ratings` y vista `race_rating_summary` en `supabase/schema.sql`.
- Restricciones:
  - Única (`season`, `round`, `voter_hash`): un voto por persona y carrera.
  - `CHECK` en los rangos de `season`, `round` y `rating`.
  - Índice en (`season`, `round`).
- Seguridad: RLS activado y sin permisos para `anon` ni `authenticated`. Solo el servidor de la web accede, con la service role key.
- No hay clave foránea hacia `CARRERA` porque las carreras viven en la API de Jolpica, no en Supabase.
  - Hace su papel `validateVote` (`src/lib/ratings.ts`): antes de guardar comprueba que la carrera exista en el calendario de Jolpica y que hayan pasado 2 h desde la salida.
  - Si alguien vota dos veces, la restricción única hace fallar el insert (código 23505) y la web responde que ya votó.

## 3. Datos de sesión (OpenF1, desde 2023)

```mermaid
erDiagram
  EVENTO ||--|{ SESION : "agrupa"
  SESION ||--|{ PILOTO_SESION : "inscribe"
  SESION ||--o{ DIRECCION_CARRERA : "emite"
  SESION ||--o{ METEO : "mide"
  PILOTO_SESION ||--o{ VUELTA_SESION : "da"
  PILOTO_SESION ||--o{ STINT : "monta"
  PILOTO_SESION ||--o{ PARADA_SESION : "hace"
  PILOTO_SESION ||--o{ TELEMETRIA : "genera"
  PILOTO_SESION ||--o| RESULTADO_SESION : "termina"

  EVENTO {
    int meeting_key PK
    string meeting_name
    int year
    string country_name
    string circuit_short_name
    datetime date_start
  }
  SESION {
    int session_key PK
    int meeting_key FK
    string session_name "Race, Qualifying, Sprint…"
    string session_type
    datetime date_start
    datetime date_end
  }
  PILOTO_SESION {
    int session_key PK, FK
    int driver_number PK
    string name_acronym "VER, HAM…"
    string full_name
    string team_name
    string team_colour
    string headshot_url
  }
  VUELTA_SESION {
    int session_key PK, FK
    int driver_number PK, FK
    int lap_number PK
    float lap_duration
    float duration_sector_1
    float duration_sector_2
    float duration_sector_3
    bool is_pit_out_lap
  }
  STINT {
    int session_key PK, FK
    int driver_number PK, FK
    int stint_number PK
    int lap_start
    int lap_end
    string compound "SOFT, MEDIUM, HARD…"
    int tyre_age_at_start
  }
  PARADA_SESION {
    int session_key PK, FK
    int driver_number PK, FK
    int lap_number PK
    float pit_duration
  }
  TELEMETRIA {
    int session_key PK, FK
    int driver_number PK, FK
    datetime date PK
    int speed
    int throttle
    int brake
    int n_gear
    int rpm
    int drs
  }
  RESULTADO_SESION {
    int session_key PK, FK
    int driver_number PK, FK
    int position
    int number_of_laps
    bool dnf
    bool dns
    bool dsq
  }
  DIRECCION_CARRERA {
    int session_key FK
    datetime date
    string category "Flag, SafetyCar, Other…"
    string flag
    string message
    int lap_number
    int driver_number "opcional"
  }
  METEO {
    int session_key FK
    datetime date
    float air_temperature
    float track_temperature
    float humidity
    float rainfall
    float wind_speed
  }
```

`TELEMETRIA` resume varias series de OpenF1 con la misma clave (sesión, piloto e instante): `car_data` (velocidad, pedales, marcha), `location` (posición x, y, z en pista), `position` e `intervals`.

**Cómo se une con el modelo de Jolpica** (relaciones lógicas, en `src/lib/mapping.ts`):
- `CARRERA` ↔ `EVENTO`: `findWeekendSessions` busca la sesión `Race` que empieza a menos de 36 h de la hora de la carrera en Jolpica y toma las demás sesiones de ese mismo `meeting_key`.
- `PILOTO` ↔ `PILOTO_SESION`: `matchDriver` empareja por dorsal, después por código (`code` = `name_acronym`) y por último por apellido.

## Datos guardados en el repositorio

Para no pedir a la API lo que ya no cambia, la web guarda en `src/data` copias de partes del modelo. Se regeneran con los scripts de `scripts/`.

| Archivo | Qué es en el modelo |
|---|---|
| `champions.json` | El primero de `MUNDIAL_PILOTOS` y de `MUNDIAL_EQUIPOS` al final de cada temporada. |
| `standings.json` | La posición final de cada piloto y equipo en cada temporada cerrada. |
| `drivers.json`, `teams.json` | Índice de `PILOTO` y `EQUIPO` con temporadas, victorias y mejor resultado (buscador). |
| `races.json` | Índice de `CARRERA` por circuito (buscador y `/circuits`). |
| `circuits.json` | El trazado (SVG) de cada `CIRCUITO` según la época. No viene de Jolpica: es de julesr0y/f1-circuits-svg. |
| `max2023-radios.json`, `duel2021-radios.json` | Radios oficiales asociadas a una `CARRERA` y un `PILOTO`. |
