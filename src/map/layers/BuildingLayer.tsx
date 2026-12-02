import { useEffect } from 'react'
import * as maplibregl from 'maplibre-gl'
import { useCityStore } from '../../store/useCityStore'

interface Props { map: maplibregl.Map }

const BUILDINGS = [
  { id:'b1', coords:[[69.284,41.333],[69.287,41.333],[69.287,41.336],[69.284,41.336],[69.284,41.333]], height:45 },
  { id:'b2', coords:[[69.290,41.330],[69.294,41.330],[69.294,41.334],[69.290,41.334],[69.290,41.330]], height:72 },
  { id:'b3', coords:[[69.272,41.340],[69.276,41.340],[69.276,41.344],[69.272,41.344],[69.272,41.340]], height:28 },
  { id:'b4', coords:[[69.198,41.291],[69.202,41.291],[69.202,41.295],[69.198,41.295],[69.198,41.291]], height:35 },
  { id:'b5', coords:[[69.207,41.283],[69.211,41.283],[69.211,41.287],[69.207,41.287],[69.207,41.283]], height:56 },
  { id:'b6', coords:[[69.258,41.294],[69.263,41.294],[69.263,41.299],[69.258,41.299],[69.258,41.294]], height:88 },
  { id:'b7', coords:[[69.268,41.287],[69.273,41.287],[69.273,41.291],[69.268,41.291],[69.268,41.287]], height:42 },
  { id:'b8', coords:[[69.231,41.323],[69.236,41.323],[69.236,41.327],[69.231,41.327],[69.231,41.323]], height:31 },
  { id:'b9', coords:[[69.244,41.317],[69.249,41.317],[69.249,41.321],[69.244,41.321],[69.244,41.317]], height:65 },
  { id:'b10', coords:[[69.255,41.270],[69.260,41.270],[69.260,41.274],[69.255,41.274],[69.255,41.270]], height:48 },
]

export function BuildingLayer({ map }: Props) {
  const mapIs3D = useCityStore(s => s.mapIs3D)

  useEffect(() => {
    const geojson = {
      type: 'FeatureCollection' as const,
      features: BUILDINGS.map(b => ({
        type: 'Feature' as const,
        properties: { height: b.height },
        geometry: { type: 'Polygon' as const, coordinates: [b.coords] },
      })),
    }
    function add() {
      if (map.getSource('cm-buildings')) return
      map.addSource('cm-buildings', { type: 'geojson', data: geojson })
      map.addLayer({ id: 'cm-buildings-fill', type: 'fill-extrusion', source: 'cm-buildings',
        paint: { 'fill-extrusion-color': '#0d2a4a', 'fill-extrusion-height': ['get','height'], 'fill-extrusion-base': 0, 'fill-extrusion-opacity': 0.85 } })
      map.addLayer({ id: 'cm-buildings-top', type: 'fill-extrusion', source: 'cm-buildings',
        paint: { 'fill-extrusion-color': '#00d4ff', 'fill-extrusion-height': ['*', ['get','height'], 1.01], 'fill-extrusion-base': ['get','height'], 'fill-extrusion-opacity': 0.35 } })
    }
    if (map.isStyleLoaded()) add(); else map.once('load', add)
    return () => {
      if (map.getLayer('cm-buildings-top')) map.removeLayer('cm-buildings-top')
      if (map.getLayer('cm-buildings-fill')) map.removeLayer('cm-buildings-fill')
      if (map.getSource('cm-buildings')) map.removeSource('cm-buildings')
    }
  }, [map])

  useEffect(() => {
    if (!map.getLayer('cm-buildings-fill')) return
    const vis = mapIs3D ? 'visible' : 'none'
    map.setLayoutProperty('cm-buildings-fill', 'visibility', vis)
    if (map.getLayer('cm-buildings-top')) map.setLayoutProperty('cm-buildings-top', 'visibility', vis)
  }, [map, mapIs3D])

  return null
}
