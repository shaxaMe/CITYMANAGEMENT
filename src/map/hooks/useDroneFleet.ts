import { useEffect, useRef } from 'react'
import * as maplibregl from 'maplibre-gl'
import { useCityStore } from '../../store/useCityStore'

type Pt = [number, number]

const SPEED_DEG_PER_MS = 0.0009 / 120

function makeWaypoints(cLon: number, cLat: number, idx: number): Pt[] {
  const hw = 0.010 + (idx % 3) * 0.003
  const hh = 0.008 + (idx % 2) * 0.003
  if (idx % 2 === 0) {
    return [
      [cLon - hw, cLat - hh],
      [cLon + hw, cLat - hh],
      [cLon + hw, cLat + hh],
      [cLon - hw, cLat + hh],
    ]
  }
  return [
    [cLon - hw, cLat + hh],
    [cLon + hw, cLat + hh],
    [cLon + hw, cLat - hh],
    [cLon - hw, cLat - hh],
  ]
}

interface DroneAgent {
  id: string
  waypoints: Pt[]
  wpIdx: number
  lon: number
  lat: number
}

export function useDroneFleet(map: maplibregl.Map) {
  const setDronePosition = useCityStore(s => s.setDronePosition)
  const dronesRef = useRef(useCityStore.getState().drones)

  // Keep ref in sync
  useEffect(() => {
    return useCityStore.subscribe(state => {
      dronesRef.current = state.drones
    })
  }, [])

  useEffect(() => {
    if (!map) return

    // Build agents only for patrolling Matrice 5TD
    const agents: DroneAgent[] = []
    const drones = dronesRef.current
    let idx = 0
    for (const drone of Object.values(drones)) {
      if (drone.status === 'patrolling' && drone.model === 'Matrice 5TD') {
        const wps = makeWaypoints(drone.lon, drone.lat, idx)
        agents.push({
          id: drone.id,
          waypoints: wps,
          wpIdx: idx % wps.length,
          lon: drone.lon,
          lat: drone.lat,
        })
        idx++
      }
    }

    let lastTs = 0
    let rafId = 0

    const tick = (ts: number) => {
      const dt = lastTs === 0 ? 16 : Math.min(ts - lastTs, 100)
      lastTs = ts
      const step = SPEED_DEG_PER_MS * dt

      for (const agent of agents) {
        const target = agent.waypoints[agent.wpIdx]
        const dLon = target[0] - agent.lon
        const dLat = target[1] - agent.lat
        const dist = Math.hypot(dLon, dLat)

        if (dist < step * 0.6) {
          agent.wpIdx = (agent.wpIdx + 1) % agent.waypoints.length
          agent.lon = target[0]
          agent.lat = target[1]
        } else {
          const frac = step / dist
          agent.lon += dLon * frac
          agent.lat += dLat * frac
        }

        setDronePosition(agent.id, agent.lon, agent.lat)
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
    }
  }, [map, setDronePosition])
}
