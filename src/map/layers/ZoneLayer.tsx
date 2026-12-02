import { useEffect } from 'react'
import * as maplibregl from 'maplibre-gl'

interface Props { map: maplibregl.Map }

type Coordinate = [number, number]

type FeatureCollection = {
  type: 'FeatureCollection'
  features: Array<{
    type: 'Feature'
    properties: Record<string, string>
    geometry: {
      type: 'Polygon'
      coordinates: Coordinate[][]
    }
  }>
}

const ZONES: FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'Yunusabad' },
      geometry: {
        type: 'Polygon',
        coordinates: [[[69.26, 41.32], [69.31, 41.32], [69.31, 41.35], [69.26, 41.35], [69.26, 41.32]] as Coordinate[]],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Chilonzor' },
      geometry: {
        type: 'Polygon',
        coordinates: [[[69.18, 41.27], [69.22, 41.27], [69.22, 41.31], [69.18, 41.31], [69.18, 41.27]] as Coordinate[]],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Mirobod' },
      geometry: {
        type: 'Polygon',
        coordinates: [[[69.24, 41.28], [69.29, 41.28], [69.29, 41.31], [69.24, 41.31], [69.24, 41.28]] as Coordinate[]],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Shayxontohur' },
      geometry: {
        type: 'Polygon',
        coordinates: [[[69.21, 41.31], [69.26, 41.31], [69.26, 41.34], [69.21, 41.34], [69.21, 41.31]] as Coordinate[]],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Yakkasaroy' },
      geometry: {
        type: 'Polygon',
        coordinates: [[[69.24, 41.26], [69.29, 41.26], [69.29, 41.29], [69.24, 41.29], [69.24, 41.26]] as Coordinate[]],
      },
    },
  ],
}

export function ZoneLayer({ map }: Props) {
  useEffect(() => {
    if (!map) return

    const SOURCE_ID = 'cm-zones'
    const LINE_LAYER_ID = 'cm-zones-line'
    const FILL_LAYER_ID = 'cm-zones-fill'

    // Clean up previous if re-mounted
    if (map.getLayer(LINE_LAYER_ID)) map.removeLayer(LINE_LAYER_ID)
    if (map.getLayer(FILL_LAYER_ID)) map.removeLayer(FILL_LAYER_ID)
    if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID)

    map.addSource(SOURCE_ID, {
      type: 'geojson',
      data: ZONES,
    })

    map.addLayer({
      id: FILL_LAYER_ID,
      type: 'fill',
      source: SOURCE_ID,
      paint: {
        'fill-color': '#00d4ff',
        'fill-opacity': 0.03,
      },
    })

    map.addLayer({
      id: LINE_LAYER_ID,
      type: 'line',
      source: SOURCE_ID,
      paint: {
        'line-color': '#00d4ff',
        'line-opacity': 0.2,
        'line-width': 1.5,
        'line-dasharray': [4, 3],
      },
    })

    return () => {
      if (map.getLayer(LINE_LAYER_ID)) map.removeLayer(LINE_LAYER_ID)
      if (map.getLayer(FILL_LAYER_ID)) map.removeLayer(FILL_LAYER_ID)
      if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID)
    }
  }, [map])

  return null
}
