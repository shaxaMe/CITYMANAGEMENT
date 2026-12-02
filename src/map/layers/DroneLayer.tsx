import { useEffect, useMemo } from 'react'
import * as maplibregl from 'maplibre-gl'
import { useShallow } from 'zustand/react/shallow'
import { useCityStore } from '../../store/useCityStore'
import { useMapMarkers } from '../hooks/useMapMarkers'
import { useDroneFleet } from '../hooks/useDroneFleet'
import { droneIconSVG, dockIconSVG } from '../icons/droneIcon'
import type { DroneUnit, DockStation } from '../../types'

function getDroneScale(zoom: number): number {
  return Math.max(0.3, Math.min(2.2, Math.pow(2, (zoom - 11) * 0.65)))
}

interface Props { map: maplibregl.Map }

export function DroneLayer({ map }: Props) {
  const drones = useCityStore(useShallow(s => s.drones))
  const docks = useCityStore(useShallow(s => s.docks))

  useDroneFleet(map)

  const visibleDrones = useMemo(
    () => Object.values(drones).filter(d => d.status !== 'offline'),
    [drones]
  )

  const allDocks = useMemo(
    () => Object.values(docks),
    [docks]
  )

  // Drone markers
  useMapMarkers<DroneUnit>(
    map,
    visibleDrones,
    d => [d.lon, d.lat],
    d => {
      const el = document.createElement('div')
      el.classList.add('cm-drone-marker')
      el.style.transformOrigin = 'center center'
      el.style.transform = `scale(${getDroneScale(map.getZoom())})`
      el.dataset.status = d.status
      el.innerHTML = droneIconSVG(d.status)
      el.title = `${d.model} ${d.id} · ${d.batteryPct}%`
      return el
    },
    (el, d) => {
      if (el.dataset.status === d.status) return
      el.innerHTML = droneIconSVG(d.status)
      el.dataset.status = d.status
      el.title = `${d.model} ${d.id} · ${d.batteryPct}%`
    },
    [visibleDrones],
  )

  // Dock markers
  useMapMarkers<DockStation>(
    map,
    allDocks,
    d => [d.lon, d.lat],
    d => {
      const el = document.createElement('div')
      el.classList.add('cm-dock-marker')
      el.style.transformOrigin = 'center center'
      el.style.transform = `scale(${getDroneScale(map.getZoom()) * 0.7})`
      el.innerHTML = dockIconSVG()
      el.title = `${d.name} · ${d.status}`
      el.style.opacity = d.status === 'offline' ? '0.3' : d.status === 'maintenance' ? '0.6' : '1'
      return el
    },
    (el, d) => {
      el.title = `${d.name} · ${d.status}`
      el.style.opacity = d.status === 'offline' ? '0.3' : d.status === 'maintenance' ? '0.6' : '1'
    },
    [allDocks],
  )

  // Zoom scaling
  useEffect(() => {
    function onZoom() {
      const scale = getDroneScale(map.getZoom())
      document.querySelectorAll<HTMLElement>('.cm-drone-marker').forEach(el => {
        el.style.transform = `scale(${scale})`
      })
      document.querySelectorAll<HTMLElement>('.cm-dock-marker').forEach(el => {
        el.style.transform = `scale(${scale * 0.7})`
      })
    }
    map.on('zoom', onZoom)
    return () => { map.off('zoom', onZoom) }
  }, [map])

  return null
}
