import type { Metadata } from "next"

import { YEARS_OF_CRAFT } from "@/lib/site-content"

export const metadata: Metadata = {
  title: "Servicios de Barbería en Ensanche Carmelita",
  description: `Barbería y peluquería en Ensanche Carmelita, Santo Domingo: corte clásico y a tijera, barba, corte femenino y de niños. Más de ${YEARS_OF_CRAFT} años de oficio.`,
  keywords: [
    "servicios barbería Santo Domingo",
    "servicios peluquería Santo Domingo",
    "barbería cerca de mi",
    "peluquería cerca de mi",
    "corte de pelo Santo Domingo",
    "barbería Ensanche Carmelita",
    "peluquería Ensanche Carmelita",
    "barbería República Dominicana",
    "servicios barbería cerca de mi",
    "corte masculino Santo Domingo",
    "corte femenino Santo Domingo",
    "barbería profesional Santo Domingo",
    "mejor barbería Santo Domingo",
    "peluquería Distrito Nacional"
  ],
  openGraph: {
    title: "Servicios de Barbería Premium en Santo Domingo - D' Rafa Peluquería",
    description: `Cortes profesionales y más de ${YEARS_OF_CRAFT} años de oficio. Desde cortes clásicos hasta estilos modernos, para todas las edades.`,
    images: ['/assets/banner2.webp'],
  },
  alternates: {
    canonical: '/servicios',
  },
}

export default function ServiciosLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
} 