import { useEffect, useRef, useState, type ReactNode } from 'react'
import * as maplibregl from 'maplibre-gl'

maplibregl.setWorkerUrl('/maplibre-gl-worker.mjs')
import { MapContext, useMap } from './MapContext'
import { useCityStore } from '../store/useCityStore'
import { useCinematicTour } from './hooks/useCinematicTour'
import { useDemoScanner } from './hooks/useDemoScanner'

const STYLES = {
  dark: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
  satellite: {
    version: 8 as const,
    glyphs: 'https://fonts.openmaptiles.org/{fontstack}/{range}.pbf',
    sources: {
      sat: {
        type: 'raster' as const,
        tiles: ['https://server.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
        tileSize: 256,
        attribution: '© Esri',
        maxzoom: 19,
      },
      labels: {
        type: 'raster' as const,
        tiles: ['https://server.arcgisonline.com/arcgis/rest/services/Reference/World_Boundaries_and_Places_Alternate/MapServer/tile/{z}/{y}/{x}'],
        tileSize: 256,
        maxzoom: 19,
      },
    },
    layers: [
      { id: 'sat', type: 'raster' as const, source: 'sat' },
      { id: 'labels', type: 'raster' as const, source: 'labels', paint: { 'raster-opacity': 0.75 } },
    ],
  },
}

function StyleAndPitchController({ map }: { map: maplibregl.Map }) {
  const mapStyle = useCityStore(s => s.mapStyle)
  const mapIs3D = useCityStore(s => s.mapIs3D)

  useEffect(() => {
    const style = mapStyle === 'satellite' ? STYLES.satellite : STYLES.dark
    map.setStyle(style as Parameters<typeof map.setStyle>[0])
  }, [map, mapStyle])

  useEffect(() => {
    map.easeTo({ pitch: mapIs3D ? 50 : 0, duration: 600 })
  }, [map, mapIs3D])

  return null
}

function TourController() {
  const map = useMap()
  const demoMode = useCityStore(s => s.demoMode)
  const setCurrentDemoShot = useCityStore(s => s.setCurrentDemoShot)
  useCinematicTour(map, demoMode, setCurrentDemoShot)
  return null
}

function ScannerController() {
  const map = useMap()
  const demoMode = useCityStore(s => s.demoMode)
  useDemoScanner(map, demoMode)
  return null
}

interface Props {
  children?: ReactNode
}

export function MapScene({ children }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const [mapLoaded, setMapLoaded] = useState(false)

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: STYLES.dark,
      center: [69.2401, 41.2995],
      zoom: 11,
      minZoom: 9,
      maxZoom: 18,
      pitch: 0,
      bearing: 0,
      attributionControl: false,
    })

    mapRef.current = map
    map.on('load', () => setMapLoaded(true))

    return () => {
      map.remove()
      mapRef.current = null
      setMapLoaded(false)
    }
  }, [])

  const map = mapRef.current

  return (
    <MapContext.Provider value={map}>
      <div
        ref={containerRef}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          background: '#060b14',
        }}
      />
      {mapLoaded && map && (
        <>
          <StyleAndPitchController map={map} />
          <TourController />
          <ScannerController />
          {children}
        </>
      )}
    </MapContext.Provider>
  )
}
