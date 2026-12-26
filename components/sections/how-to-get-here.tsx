"use client"

import Image from "next/image"
import { useState } from "react"

import { BUSINESS } from "@/lib/site-content"
import { WALKING_MAP } from "@/lib/walking-map"

import { SectionHeading } from "./section-heading"

type Route = (typeof WALKING_MAP.routes)[number]
type RouteId = Route["id"]
type LandmarkId =
  | (typeof WALKING_MAP.landmarks)[number]["id"]
  | (typeof WALKING_MAP.references)[number]["id"]
type Anchor = "start" | "middle" | "end"

const SHOP_DESTINATION =
  "destination=18.4801674%2C-69.9498448&destination_place_id=ChIJqX-RDUiJr44RC2yG2fkCkTM"

const ROUTE_ORIGINS: Record<RouteId, { lat: number; lon: number }> = {
  "metro-plaza": { lat: 18.4783568, lon: -69.9490466 },
  infotep: { lat: 18.4810507, lon: -69.9491898 },
}

// Cada ruta lleva su propio color para que, al cambiar de origen, no se confundan.
const ROUTE_COLORS: Record<Route["color"], string> = {
  red: "hsl(var(--primary))",
  amber: "#E9B44C",
}

const ROUTE_SHORT_NAMES: Record<RouteId, string> = {
  "metro-plaza": "Metro Plaza",
  infotep: "INFOTEP",
}

// Las fotos reales se agregan aqui cuando existan, en public/assets/mapa/.
// Sin foto, la tarjeta muestra solo el nombre y la descripcion.
const LANDMARK_PHOTOS: Partial<Record<LandmarkId, { src: string; alt: string }>> = {}

const LANDMARK_DETAILS: Record<LandmarkId, { name: string; description: string }> = {
  ibi: {
    name: "Iglesia Bautista Internacional",
    description: "Queda a pocos metros del local, frente al play.",
  },
  play: {
    name: "El play",
    description: "El play de pelota. Es una buena referencia: D' Rafa queda cerca, junto a la iglesia.",
  },
  "metro-plaza": {
    name: "Metro Plaza Charles Sumner",
    description: "Centro comercial sobre la avenida Charles Sumner.",
  },
  infotep: {
    name: "INFOTEP",
    description: "Dirección Regional Metropolitana del INFOTEP.",
  },
}

// Posicion de cada rotulo respecto de su punto. Se ajusta a mano para que ningun
// texto quede encima de la ruta, del local ni de otro rotulo.
const REFERENCE_PLACEMENT: Record<RouteId, { dx: number; dy: number; anchor: Anchor }> = {
  "metro-plaza": { dx: 18, dy: -10, anchor: "start" },
  // Encima del circulo: es el unico hueco entre la Calle 4 y la subida a la Kennedy.
  infotep: { dx: 10, dy: -40, anchor: "middle" },
}

const LANDMARK_PLACEMENT: Record<
  (typeof WALKING_MAP.landmarks)[number]["id"],
  { dx: number; dy: number; anchor: Anchor; text: string }
> = {
  ibi: { dx: 22, dy: -28, anchor: "end", text: "IGLESIA IBI" },
  play: { dx: 0, dy: 39, anchor: "middle", text: "EL PLAY" },
}

function activateWithKeyboard(event: React.KeyboardEvent<SVGGElement>, onActivate: () => void) {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault()
    onActivate()
  }
}

export function HowToGetHere() {
  const [selectedRouteId, setSelectedRouteId] = useState<RouteId>("metro-plaza")
  const [activeLandmarkId, setActiveLandmarkId] = useState<LandmarkId | null>(null)

  const selectedRoute = WALKING_MAP.routes.find((route) => route.id === selectedRouteId)
  if (!selectedRoute) return null

  const toggleLandmark = (id: LandmarkId) =>
    setActiveLandmarkId((current) => (current === id ? null : id))

  const activeLandmark = activeLandmarkId ? LANDMARK_DETAILS[activeLandmarkId] : null
  const activePhoto = activeLandmarkId ? LANDMARK_PHOTOS[activeLandmarkId] : undefined
  const origin = ROUTE_ORIGINS[selectedRoute.id]
  const directionsUrl =
    `https://www.google.com/maps/dir/?api=1&origin=${origin.lat}%2C${origin.lon}` +
    `&${SHOP_DESTINATION}&travelmode=walking`

  return (
    <section id="como-llegar" className="border-t border-border py-24 lg:py-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-10">
        <SectionHeading title="Cómo llegar" ghost="Ubicación" />

        <div className="mt-16 grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-16">
          <div className="min-w-0 lg:col-span-7">
            <div
              role="tablist"
              aria-label="Elige desde dónde vienes"
              className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              {WALKING_MAP.routes.map((route) => {
                const selected = route.id === selectedRouteId
                return (
                  <button
                    key={route.id}
                    id={`route-tab-${route.id}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls="route-map"
                    onClick={() => setSelectedRouteId(route.id)}
                    className={`flex min-h-11 items-center justify-between border px-4 py-3 text-left text-sm font-semibold uppercase tracking-[0.1em] transition-colors ${
                      selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-surface text-foreground hover:border-muted-foreground"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 rounded-full ring-1 ring-foreground/60"
                        style={{ backgroundColor: ROUTE_COLORS[route.color] }}
                      />
                      Desde {ROUTE_SHORT_NAMES[route.id]}
                    </span>
                    <span className="text-xs tracking-normal">{route.minutes} min</span>
                  </button>
                )
              })}
            </div>

            <div
              id="route-map"
              role="tabpanel"
              aria-labelledby={`route-tab-${selectedRoute.id}`}
              className="overflow-hidden border border-border bg-surface"
            >
              <svg
                viewBox={WALKING_MAP.viewBox}
                role="group"
                aria-label="Mapa con los recorridos a pie desde Metro Plaza Charles Sumner e INFOTEP hasta D' Rafa Peluquería"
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
                    Maps, y el edificio de la iglesia. Son referencias, no llevan ruta. */}
                <path
                  d={WALKING_MAP.churchOutline}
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

                {/* Solo la ruta elegida va marcada; la otra queda tenue para que se vea que existe. */}
                <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                  {WALKING_MAP.routes.map((route) =>
                    route.id === selectedRoute.id ? (
                      <path
                        key={`${route.id}-selected`}
                        d={route.d}
                        pathLength="1"
                        className="walking-route walking-route--selected"
                        stroke={ROUTE_COLORS[route.color]}
                        strokeWidth="9"
                      />
                    ) : (
                      <path
                        key={route.id}
                        d={route.d}
                        className="stroke-muted-foreground"
                        strokeWidth="3"
                        strokeDasharray="7 9"
                        opacity="0.18"
                      />
                    ),
                  )}
                </g>

                {WALKING_MAP.references.map((reference) => {
                  const route = WALKING_MAP.routes.find((item) => item.id === reference.id)!
                  const placement = REFERENCE_PLACEMENT[reference.id]
                  const textX = reference.x + placement.dx
                  const textY = reference.y + placement.dy
                  return (
                    <g
                      key={reference.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`Ver información de ${reference.label}`}
                      className="cursor-pointer outline-none"
                      onClick={() => toggleLandmark(reference.id)}
                      onKeyDown={(event) =>
                        activateWithKeyboard(event, () => toggleLandmark(reference.id))
                      }
                    >
                      <circle cx={reference.x} cy={reference.y} r="22" fill="transparent" />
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
                    <g
                      key={landmark.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`Ver información de ${landmark.label}`}
                      className="cursor-pointer outline-none"
                      onClick={() => toggleLandmark(landmark.id)}
                      onKeyDown={(event) =>
                        activateWithKeyboard(event, () => toggleLandmark(landmark.id))
                      }
                    >
                      <circle cx={landmark.x} cy={landmark.y} r="21" fill="transparent" />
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

            <div aria-live="polite" className="mt-4">
              {activeLandmark && (
                <div className="flex gap-4 border border-border bg-surface p-4 sm:p-5">
                  {activePhoto && (
                    <Image
                      src={activePhoto.src}
                      alt={activePhoto.alt}
                      width={120}
                      height={90}
                      className="h-[90px] w-[120px] object-cover"
                    />
                  )}
                  <div>
                    <p className="font-display text-xl font-semibold text-foreground">
                      {activeLandmark.name}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {activeLandmark.description}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <p className="max-w-[48ch] text-[1.02rem] leading-relaxed text-muted-foreground">
              Estamos en {BUSINESS.street}, {BUSINESS.neighborhood}, cerca de Metro Plaza, del
              INFOTEP y de la Iglesia Bautista Internacional.
            </p>

            <div className="mt-9 border border-border bg-surface p-5 sm:p-6">
              <p className="text-[0.68rem] font-medium uppercase tracking-[0.16em] text-faint">
                Desde {selectedRoute.from}
              </p>
              <p className="mt-2 font-display text-3xl font-semibold text-foreground">
                {selectedRoute.minutes} min a pie · {selectedRoute.meters} m
              </p>
              <ol className="mt-6 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-muted-foreground">
                {selectedRoute.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <p className="mt-6 text-sm text-faint">Tiempos estimados según Google Maps.</p>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 inline-flex min-h-11 items-center bg-primary px-6 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-primary-foreground transition-colors hover:bg-primary-hot"
              >
                Cómo llegar en Google Maps
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
