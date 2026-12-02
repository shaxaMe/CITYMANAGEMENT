import { useEffect, useRef } from 'react'
import * as maplibregl from 'maplibre-gl'

export interface Shot {
  center: [number, number]
  zoom: number
  pitch: number
  bearing: number
  duration: number
  pause: number
  title: string
  description: string
  type: 'overview' | 'new_building' | 'construction_site' | 'contour_change' | 'infrastructure'
  confidence?: number
  area?: number
}

export const DEMO_SHOTS: Shot[] = [
  { center: [69.2401, 41.2995] as [number,number], zoom: 11.5, pitch: 45, bearing: -20, duration: 3000, pause: 2500,
    title: 'Обзор Ташкента', description: 'Единая цифровая карта городской территории. Мониторинг 5 районов.', type: 'overview' },
  { center: [69.288, 41.332] as [number,number], zoom: 15.5, pitch: 60, bearing: 25, duration: 2500, pause: 3000,
    title: 'Новое здание — ул. Амира Темура 45', description: 'Выявлен объект площадью 320 м². ИИ сравнил снимки за 2 периода.', type: 'new_building', confidence: 94, area: 320 },
  { center: [69.283, 41.337] as [number,number], zoom: 14, pitch: 40, bearing: -45, duration: 2000, pause: 2500,
    title: 'Патрулирование БПЛА — Yunusabad', description: 'DJI Matrice 5TD выполняет плановый облёт зоны мониторинга.', type: 'overview' },
  { center: [69.204, 41.288] as [number,number], zoom: 15.5, pitch: 55, bearing: 60, duration: 2500, pause: 3000,
    title: 'Изменение контура — пр. Бунёдкор 12', description: 'Зафиксировано расширение существующего объекта на 180 м².', type: 'contour_change', confidence: 87, area: 180 },
  { center: [69.265, 41.298] as [number,number], zoom: 15, pitch: 60, bearing: -30, duration: 2000, pause: 3000,
    title: 'Стройплощадка — ул. Навои 78', description: 'Мониторинг этапов строительства. Площадь объекта: 850 м².', type: 'construction_site', confidence: 91, area: 850 },
  { center: [69.258, 41.272] as [number,number], zoom: 13, pitch: 45, bearing: 90, duration: 2500, pause: 2500,
    title: 'Инженерная инфраструктура — Яккасарой', description: 'Обследование дорог, каналов и ЛЭП. Выделены участки для проверки.', type: 'infrastructure' },
  { center: [69.234, 41.325] as [number,number], zoom: 14.5, pitch: 55, bearing: -55, duration: 2000, pause: 2500,
    title: 'Новое здание — ул. Мустакиллик 33', description: 'Новое строение 445 м². Передано на проверку специалистам.', type: 'new_building', confidence: 89, area: 445 },
  { center: [69.2401, 41.2995] as [number,number], zoom: 11, pitch: 30, bearing: 0, duration: 3000, pause: 3000,
    title: 'City Management — общая картина', description: 'Единая платформа цифрового мониторинга и управления городом.', type: 'overview' },
]

export function useCinematicTour(
  map: maplibregl.Map | null,
  active: boolean,
  onShot?: (shot: Shot | null) => void
) {
  const idxRef = useRef(0)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!map || !active) {
      if (timerRef.current) clearTimeout(timerRef.current)
      onShot?.(null)
      return
    }
    idxRef.current = 0

    function next() {
      if (!map) return
      const s = DEMO_SHOTS[idxRef.current % DEMO_SHOTS.length]
      onShot?.(s)
      map.flyTo({ center: s.center, zoom: s.zoom, pitch: s.pitch, bearing: s.bearing, duration: s.duration, essential: true })
      timerRef.current = setTimeout(() => { idxRef.current++; next() }, s.duration + s.pause)
    }
    next()
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [map, active])
}
