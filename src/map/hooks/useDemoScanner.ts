import { useEffect, useRef } from 'react'
import * as maplibregl from 'maplibre-gl'
import { useCityStore } from '../../store/useCityStore'

const SCAN_TARGETS = [
  { lon: 69.288, lat: 41.332 },
  { lon: 69.204, lat: 41.288 },
  { lon: 69.265, lat: 41.298 },
  { lon: 69.239, lat: 41.321 },
  { lon: 69.260, lat: 41.267 },
  { lon: 69.277, lat: 41.316 },
]

function makeConeGeoJSON(lon: number, lat: number, bearingDeg: number) {
  const fov = 55
  const range = 0.0035
  const steps = 20
  const pts: [number, number][] = [[lon, lat]]
  for (let i = 0; i <= steps; i++) {
    const a = (bearingDeg - fov / 2 + (fov / steps) * i) * (Math.PI / 180)
    pts.push([lon + Math.sin(a) * range, lat + Math.cos(a) * range])
  }
  pts.push([lon, lat])
  return {
    type: 'FeatureCollection' as const,
    features: [
      { type: 'Feature' as const, properties: { kind: 'fill' }, geometry: { type: 'Polygon' as const, coordinates: [pts] } },
      { type: 'Feature' as const, properties: { kind: 'line' }, geometry: { type: 'LineString' as const, coordinates: pts.slice(1, -1) } },
    ],
  }
}

function getDroneScale(zoom: number): number {
  return Math.max(0.4, Math.min(2.5, Math.pow(2, (zoom - 11) * 0.65)))
}

const SPEED = 0.0008 / 120

export function useDemoScanner(map: maplibregl.Map | null, active: boolean) {
  const rafRef = useRef(0)
  const markerRef = useRef<maplibregl.Marker | null>(null)
  const posRef = useRef({ lon: SCAN_TARGETS[0].lon, lat: SCAN_TARGETS[0].lat })
  const targetIdxRef = useRef(0)
  const angleRef = useRef(0)
  const lastTsRef = useRef(0)
  const addedRef = useRef(false)
  const addVisitedScanTarget = useCityStore(s => s.addVisitedScanTarget)
  const resetVisitedScanTargets = useCityStore(s => s.resetVisitedScanTargets)

  useEffect(() => {
    if (!map || !active) {
      cancelAnimationFrame(rafRef.current)
      if (markerRef.current) { markerRef.current.remove(); markerRef.current = null }
      if (map && addedRef.current) {
        if (map.getLayer('scanner-cone-fill')) map.removeLayer('scanner-cone-fill')
        if (map.getLayer('scanner-cone-line')) map.removeLayer('scanner-cone-line')
        if (map.getSource('scanner-cone')) map.removeSource('scanner-cone')
        addedRef.current = false
      }
      lastTsRef.current = 0
      resetVisitedScanTargets()
      return
    }

    // Drone marker
    const el = document.createElement('div')
    el.style.transformOrigin = 'center center'
    el.style.transform = `scale(${getDroneScale(map.getZoom())})`
    el.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36">
      <circle cx="18" cy="18" r="15" fill="none" stroke="#00ffcc" stroke-width="1" opacity="0.35"/>
      <line x1="9" y1="9" x2="27" y2="27" stroke="#00ffcc" stroke-width="1.5"/>
      <line x1="27" y1="9" x2="9" y2="27" stroke="#00ffcc" stroke-width="1.5"/>
      <circle cx="9" cy="9" r="4.5" fill="none" stroke="#00ffcc" stroke-width="1.5"/>
      <circle cx="27" cy="9" r="4.5" fill="none" stroke="#00ffcc" stroke-width="1.5"/>
      <circle cx="9" cy="27" r="4.5" fill="none" stroke="#00ffcc" stroke-width="1.5"/>
      <circle cx="27" cy="27" r="4.5" fill="none" stroke="#00ffcc" stroke-width="1.5"/>
      <circle cx="18" cy="18" r="4" fill="#00ffcc" opacity="0.9"/>
    </svg>`

    markerRef.current = new maplibregl.Marker({ element: el, anchor: 'center' })
      .setLngLat([posRef.current.lon, posRef.current.lat])
      .addTo(map)

    function addCone() {
      if (addedRef.current) return
      map!.addSource('scanner-cone', {
        type: 'geojson',
        data: makeConeGeoJSON(posRef.current.lon, posRef.current.lat, 0),
      })
      map!.addLayer({ id: 'scanner-cone-fill', type: 'fill', source: 'scanner-cone',
        filter: ['==', ['get', 'kind'], 'fill'],
        paint: { 'fill-color': '#00ffcc', 'fill-opacity': 0.07 } })
      map!.addLayer({ id: 'scanner-cone-line', type: 'line', source: 'scanner-cone',
        filter: ['==', ['get', 'kind'], 'line'],
        paint: { 'line-color': '#00ffcc', 'line-opacity': 0.65, 'line-width': 1.5 } })
      addedRef.current = true
    }
    if (map.isStyleLoaded()) addCone(); else map.once('load', addCone)

    function onZoom() {
      if (markerRef.current) {
        markerRef.current.getElement().style.transform = `scale(${getDroneScale(map!.getZoom())})`
      }
    }
    map.on('zoom', onZoom)

    function tick(ts: number) {
      const dt = lastTsRef.current === 0 ? 16 : Math.min(ts - lastTsRef.current, 100)
      lastTsRef.current = ts

      const target = SCAN_TARGETS[targetIdxRef.current % SCAN_TARGETS.length]
      const dLon = target.lon - posRef.current.lon
      const dLat = target.lat - posRef.current.lat
      const dist = Math.hypot(dLon, dLat)
      const step = SPEED * dt

      if (dist < step * 0.5) {
        posRef.current = { lon: target.lon, lat: target.lat }
        addVisitedScanTarget(targetIdxRef.current % SCAN_TARGETS.length)
        targetIdxRef.current++
      } else {
        posRef.current.lon += (dLon / dist) * step
        posRef.current.lat += (dLat / dist) * step
      }

      angleRef.current = (angleRef.current + dt * 0.12) % 360
      markerRef.current?.setLngLat([posRef.current.lon, posRef.current.lat])

      if (addedRef.current && map!.getSource('scanner-cone')) {
        const src = map!.getSource('scanner-cone') as maplibregl.GeoJSONSource
        src.setData(makeConeGeoJSON(posRef.current.lon, posRef.current.lat, angleRef.current))
      }

      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafRef.current)
      map.off('zoom', onZoom)
      if (markerRef.current) { markerRef.current.remove(); markerRef.current = null }
      if (map.getLayer('scanner-cone-fill')) map.removeLayer('scanner-cone-fill')
      if (map.getLayer('scanner-cone-line')) map.removeLayer('scanner-cone-line')
      if (map.getSource('scanner-cone')) map.removeSource('scanner-cone')
      addedRef.current = false
      lastTsRef.current = 0
      resetVisitedScanTargets()
    }
  }, [map, active])
}
