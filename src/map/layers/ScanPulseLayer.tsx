import { useEffect, useRef } from 'react'
import * as maplibregl from 'maplibre-gl'
import { useCityStore } from '../../store/useCityStore'

interface Props { map: maplibregl.Map }

export function ScanPulseLayer({ map }: Props) {
  const demoMode = useCityStore(s => s.demoMode)
  const changes = useCityStore(s => s.changes)
  const visitedScanTargets = useCityStore(s => s.visitedScanTargets)
  const markersRef = useRef<maplibregl.Marker[]>([])

  useEffect(() => {
    markersRef.current.forEach(m => m.remove())
    markersRef.current = []
    if (!demoMode || visitedScanTargets.size === 0) return

    const allTargets = Object.values(changes).filter(c => c.status === 'pending' || c.status === 'in_review')
    const targets = allTargets.filter((_, i) => visitedScanTargets.has(i))

    targets.forEach((change, i) => {
      const color = change.type === 'new_building' ? '#ff6b35'
        : change.type === 'contour_change' ? '#ffcc00'
        : change.type === 'construction_site' ? '#ff9933'
        : '#ff4466'

      const typeLabel = change.type === 'new_building' ? '▲ НОВОЕ ЗДАНИЕ'
        : change.type === 'contour_change' ? '◈ ИЗМ. КОНТУРА'
        : change.type === 'construction_site' ? '⬡ СТРОЙПЛОЩАДКА'
        : '✕ СНОС'

      const el = document.createElement('div')
      el.style.cssText = 'position:relative;width:0;height:0;pointer-events:none;'

      // Label
      const label = document.createElement('div')
      label.style.cssText = `
        position:absolute;
        left:50%;top:-40px;
        transform:translateX(-50%);
        background:rgba(6,11,20,0.9);
        border:1px solid ${color}66;
        border-radius:3px;
        padding:3px 8px;
        font-family:monospace;
        font-size:10px;font-weight:700;
        color:${color};
        white-space:nowrap;
        letter-spacing:0.08em;
        pointer-events:none;
        opacity:0;
        animation:fadein 0.6s ease ${i * 0.25 + 0.5}s forwards;
      `
      label.textContent = `${typeLabel} · ${change.confidence}%`
      el.appendChild(label)

      // 3 pulse rings
      for (let r = 0; r < 3; r++) {
        const ring = document.createElement('div')
        ring.style.cssText = `
          position:absolute;
          width:16px;height:16px;
          left:-8px;top:-8px;
          border:1.5px solid ${color};
          border-radius:50%;
          opacity:0;
          pointer-events:none;
          animation:scanpulse 2.4s ease-out ${r * 0.8 + i * 0.15}s infinite;
        `
        el.appendChild(ring)
      }

      // Center dot
      const dot = document.createElement('div')
      dot.style.cssText = `
        position:absolute;
        width:7px;height:7px;
        left:-3.5px;top:-3.5px;
        background:${color};
        border-radius:50%;
        box-shadow:0 0 8px ${color};
        pointer-events:none;
      `
      el.appendChild(dot)

      markersRef.current.push(
        new maplibregl.Marker({ element: el, anchor: 'center' })
          .setLngLat([change.lon, change.lat])
          .addTo(map)
      )
    })

    return () => {
      markersRef.current.forEach(m => m.remove())
      markersRef.current = []
    }
  }, [map, demoMode, changes, visitedScanTargets])

  return null
}
