import { BUSINESS } from "@/lib/site-content"
import { WALKING_MAP } from "@/lib/walking-map"
import { SectionHeading } from "./section-heading"

// Encuadre recortado a la zona util: el lienzo generado es mas grande y casi
// vacio alrededor, y en pantallas chicas las etiquetas quedaban ilegibles.
const MAP_CROP = "120 85 690 460"

const PLACE_LABELS = {
  shop: { x: 346, y: 226, anchor: "start", emphasized: true },
  "metro-plaza": { x: 418, y: 424, anchor: "start", emphasized: false },
  infotep: { x: 406, y: 138, anchor: "start", emphasized: false },
} as const

export function HowToGetHere() {
  const metroRoute = WALKING_MAP.routes.find((route) => route.id === "metro-plaza")
  const infotepRoute = WALKING_MAP.routes.find((route) => route.id === "infotep")

  if (!metroRoute || !infotepRoute) {
    return null
  }

  return (
    <section id="como-llegar" className="border-t border-border py-24 lg:py-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-10">
        <SectionHeading title="Cómo llegar" ghost="Ubicación" />

        <div className="mt-16 grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
          <div className="lg:col-span-7">
            <div className="overflow-hidden border border-border bg-surface">
              <svg
                viewBox={MAP_CROP}
                role="img"
                aria-labelledby="walking-map-title walking-map-description"
                className="block h-auto w-full"
              >
                <title id="walking-map-title">Rutas a pie a D&apos; Rafa Peluquería</title>
                <desc id="walking-map-description">
                  Rutas a pie desde Metro Plaza Charles Sumner e INFOTEP hasta D&apos; Rafa
                  Peluquería en Ensanche Carmelita.
                </desc>
                <rect width="900" height="602" className="fill-background" />

                <g fill="none">
                  {WALKING_MAP.streets.map((street, index) => (
                    <path
                      key={`${street.d}-${index}`}
                      d={street.d}
                      className={street.major ? "stroke-muted-foreground/45" : "stroke-border"}
                      strokeWidth={street.major ? 4.5 : 2.2}
                    />
                  ))}
                </g>

                {WALKING_MAP.labels.map((label) => (
                  <text
                    key={label.text}
                    x={label.x}
                    y={label.y}
                    transform={`rotate(${label.rotate} ${label.x} ${label.y})`}
                    textAnchor="middle"
                    className="fill-muted-foreground font-sans text-[17px] font-medium uppercase tracking-[0.14em]"
                    stroke="hsl(var(--background))"
                    strokeWidth="6"
                    paintOrder="stroke"
                  >
                    {label.text}
                  </text>
                ))}

                <g fill="none">
                  {WALKING_MAP.routes.map((route) => (
                    <path
                      key={route.id}
                      d={route.d}
                      pathLength="1"
                      className="walking-route stroke-primary"
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ))}
                </g>

                {WALKING_MAP.places.map((place) => {
                  const label = PLACE_LABELS[place.id]

                  return (
                    <g key={place.id}>
                      {label.emphasized ? (
                        <>
                          <circle cx={place.x} cy={place.y} r="19" className="fill-primary/20" />
                          <circle cx={place.x} cy={place.y} r="9" className="fill-primary" />
                        </>
                      ) : (
                        <circle
                          cx={place.x}
                          cy={place.y}
                          r="8"
                          className="fill-background stroke-primary"
                          strokeWidth="3.5"
                        />
                      )}
                      <text
                        x={label.x}
                        y={label.y}
                        textAnchor={label.anchor}
                        className={
                          label.emphasized
                            ? "fill-foreground font-display text-[30px] font-bold"
                            : "fill-foreground/80 font-sans text-[21px] font-semibold"
                        }
                      >
                        {place.label}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </div>
          </div>

          <div className="lg:col-span-5">
            <p className="max-w-[48ch] text-[1.02rem] leading-relaxed text-muted-foreground">
              Estamos en {BUSINESS.street}, {BUSINESS.neighborhood}, a {metroRoute.minutes} minutos
              a pie de {metroRoute.from} y a {infotepRoute.minutes} minutos del {infotepRoute.from}.
            </p>

            <ul className="mt-9 space-y-3" aria-label="Rutas a pie a la barbería">
              {WALKING_MAP.routes.map((route) => (
                <li key={route.id} className="border border-border bg-surface p-5 sm:p-6">
                  <p className="text-[0.68rem] font-medium uppercase tracking-[0.16em] text-faint">
                    Desde {route.from}
                  </p>
                  <p className="mt-2 font-display text-2xl font-semibold text-foreground">
                    {route.minutes} min a pie
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {route.meters} m · por {route.streets.join(" y ")}
                  </p>
                </li>
              ))}
            </ul>

            <p className="mt-5 text-sm text-faint">Tiempos estimados a pie.</p>

            <a
              href={BUSINESS.directions}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex bg-primary px-6 py-4 text-sm font-semibold uppercase tracking-[0.12em] text-primary-foreground transition-colors hover:bg-primary-hot"
            >
              Cómo llegar en Google Maps
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
