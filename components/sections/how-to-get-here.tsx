import type { CSSProperties } from "react"

import { BUSINESS } from "@/lib/site-content"
import { WALKING_MAP } from "@/lib/walking-map"

import { PlayWhenVisible } from "./play-when-visible"

type Route = (typeof WALKING_MAP.routes)[number]
type RouteId = Route["id"]
type Anchor = "start" | "middle" | "end"

// Cada ruta lleva su propio color para que se distinga aun cuando queda tenue.
const ROUTE_COLORS: Record<Route["color"], string> = {
  red: "hsl(var(--primary))",
  amber: "#E9B44C",
}

// Posicion de cada rotulo respecto de su punto. Se ajusta a mano para que ningun
// texto quede encima de la ruta, del local ni de otro rotulo.
const REFERENCE_PLACEMENT: Record<RouteId, { dx: number; dy: number; anchor: Anchor }> = {
  "metro-plaza": { dx: 18, dy: -10, anchor: "start" },
  // A la derecha de la puerta: evita la Kennedy y el primer tramo de la ruta.
  infotep: { dx: 18, dy: 16, anchor: "start" },
}

const LANDMARK_PLACEMENT: Record<
  (typeof WALKING_MAP.landmarks)[number]["id"],
  { dx: number; dy: number; anchor: Anchor; text: string }
> = {
  ibi: { dx: 22, dy: -28, anchor: "end", text: "IGLESIA IBI" },
  play: { dx: 0, dy: 39, anchor: "middle", text: "EL PLAY" },
}

function routeCycleStyle(route: Route): CSSProperties {
  return {
    "--route-color": ROUTE_COLORS[route.color],
    "--route-delay": route.id === "infotep" ? "-6s" : "0s",
  } as CSSProperties
}

const mapLabel =
  "Mapa con los recorridos a pie hasta D' Rafa Peluquería: " +
  WALKING_MAP.routes.map((route) => `desde ${route.from} (${route.minutes} min a pie)`).join(" y ")

// Solo el cuadro del mapa: vive dentro de la seccion de contacto.
export function HowToGetHere() {
  return (
    <PlayWhenVisible className="min-w-0">
        <div className="overflow-hidden border border-border bg-surface">
          <svg
            viewBox={WALKING_MAP.viewBox}
            role="img"
            aria-label={mapLabel}
            className="block h-auto w-full"
          >
            <rect x="0" y="0" width="900" height="602" className="fill-background" />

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

            {/* Figuras reales de OpenStreetMap: la cancha en verde, como se ve en Google
                Maps, y las huellas de los edificios. Son referencias, no llevan ruta. */}
            <path
              d={WALKING_MAP.churchOutline}
              className="fill-muted-foreground/25 stroke-muted-foreground/70"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d={WALKING_MAP.metroPlazaOutline}
              className="fill-muted-foreground/25 stroke-muted-foreground/70"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d={WALKING_MAP.infotepOutline}
              className="fill-muted-foreground/25 stroke-muted-foreground/70"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d={WALKING_MAP.playOutline}
              className="fill-[#3f8f55]/40 stroke-[#6fc58a]/70"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />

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

            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              {WALKING_MAP.routes.map((route) => (
                <g key={route.id} style={routeCycleStyle(route)}>
                  <path
                    d={route.d}
                    className="walking-route-base"
                    stroke={ROUTE_COLORS[route.color]}
                    strokeWidth="3"
                    strokeDasharray="7 9"
                  />
                  <path
                    d={route.d}
                    pathLength="1"
                    className="walking-route-overlay"
                    stroke={ROUTE_COLORS[route.color]}
                    strokeWidth="9"
                  />
                </g>
              ))}
            </g>

            {WALKING_MAP.references.map((reference) => {
              const route = WALKING_MAP.routes.find((item) => item.id === reference.id)!
              const placement = REFERENCE_PLACEMENT[reference.id]
              const textX = reference.x + placement.dx
              const textY = reference.y + placement.dy
              return (
                <g key={reference.id}>
                  <circle
                    cx={reference.x}
                    cy={reference.y}
                    r="9"
                    className="fill-background"
                    stroke={ROUTE_COLORS[route.color]}
                    strokeWidth="4"
                  />
                  <text
                    x={textX}
                    y={textY}
                    textAnchor={placement.anchor}
                    className="fill-foreground font-sans text-[21px] font-semibold"
                    stroke="hsl(var(--background))"
                    strokeWidth="5"
                    paintOrder="stroke"
                  >
                    {reference.label}
                    <tspan
                      x={textX}
                      dy="19"
                      className="fill-muted-foreground text-[15px] font-medium"
                    >
                      {route.minutes} min a pie
                    </tspan>
                  </text>
                </g>
              )
            })}

            {WALKING_MAP.landmarks.map((landmark) => {
              const placement = LANDMARK_PLACEMENT[landmark.id]
              return (
                <g key={landmark.id}>
                  <circle
                    cx={landmark.x}
                    cy={landmark.y}
                    r="6"
                    className="fill-background stroke-foreground"
                    strokeWidth="2.5"
                  />
                  <text
                    x={landmark.x + placement.dx}
                    y={landmark.y + placement.dy}
                    textAnchor={placement.anchor}
                    className="fill-foreground font-sans text-[14px] font-semibold"
                    stroke="hsl(var(--background))"
                    strokeWidth="4"
                    paintOrder="stroke"
                  >
                    {placement.text}
                  </text>
                </g>
              )
            })}

            <g role="img" aria-label="D' Rafa Peluquería, aquí estamos">
              <circle
                cx={WALKING_MAP.shop.x}
                cy={WALKING_MAP.shop.y}
                r="25"
                className="map-shop-pulse fill-primary/20"
              />
              <circle
                cx={WALKING_MAP.shop.x}
                cy={WALKING_MAP.shop.y}
                r="13"
                className="fill-background stroke-primary"
                strokeWidth="5"
              />
              <circle
                cx={WALKING_MAP.shop.x}
                cy={WALKING_MAP.shop.y}
                r="5"
                className="fill-primary"
              />
              <text
                x={WALKING_MAP.shop.x + 25}
                y={WALKING_MAP.shop.y - 15}
                className="fill-foreground font-display text-[30px] font-bold"
                stroke="hsl(var(--background))"
                strokeWidth="6"
                paintOrder="stroke"
              >
                D&apos; RAFA
              </text>
              <text
                x={WALKING_MAP.shop.x + 27}
                y={WALKING_MAP.shop.y + 9}
                className="fill-muted-foreground font-sans text-[15px] font-medium"
                stroke="hsl(var(--background))"
                strokeWidth="4"
                paintOrder="stroke"
              >
                Aquí estamos
              </text>
            </g>
          </svg>
        </div>
      <a
        href={BUSINESS.directions}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 inline-flex min-h-11 items-center border border-border px-6 py-3 text-[0.78rem] font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:border-primary hover:text-primary"
      >
        Cómo llegar en Google Maps
      </a>
    </PlayWhenVisible>
  )
}
