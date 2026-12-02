import { useEffect } from 'react'
import * as maplibregl from 'maplibre-gl'

interface Props { map: maplibregl.Map }

export function InfraLayer({ map }: Props) {
  useEffect(() => {
    function add() {
      if (map.getSource('cm-roads')) return
      map.addSource('cm-roads', { type:'geojson', data:{ type:'FeatureCollection', features:[
        { type:'Feature', properties:{}, geometry:{ type:'LineString', coordinates:[[69.185,41.295],[69.220,41.298],[69.245,41.300],[69.270,41.303],[69.295,41.305]] }},
        { type:'Feature', properties:{}, geometry:{ type:'LineString', coordinates:[[69.230,41.265],[69.232,41.280],[69.234,41.300],[69.236,41.320],[69.238,41.340]] }},
      ]}})
      map.addLayer({ id:'cm-roads-layer', type:'line', source:'cm-roads', paint:{ 'line-color':'#334455','line-width':3,'line-opacity':0.6 }})
      map.addSource('cm-canals', { type:'geojson', data:{ type:'FeatureCollection', features:[
        { type:'Feature', properties:{}, geometry:{ type:'LineString', coordinates:[[69.190,41.310],[69.210,41.308],[69.235,41.305],[69.260,41.302],[69.285,41.299]] }},
      ]}})
      map.addLayer({ id:'cm-canals-layer', type:'line', source:'cm-canals', paint:{ 'line-color':'#0088cc','line-width':3,'line-opacity':0.75 }})
      map.addSource('cm-powerlines', { type:'geojson', data:{ type:'FeatureCollection', features:[
        { type:'Feature', properties:{}, geometry:{ type:'LineString', coordinates:[[69.195,41.280],[69.215,41.282],[69.240,41.284],[69.265,41.286],[69.290,41.288]] }},
      ]}})
      map.addLayer({ id:'cm-powerlines-layer', type:'line', source:'cm-powerlines', paint:{ 'line-color':'#ffcc00','line-width':1.5,'line-opacity':0.65,'line-dasharray':[8,4] }})
    }
    if (map.isStyleLoaded()) add(); else map.once('load', add)
    return () => {
      ['cm-roads-layer','cm-canals-layer','cm-powerlines-layer'].forEach(id => { if (map.getLayer(id)) map.removeLayer(id) })
      ;['cm-roads','cm-canals','cm-powerlines'].forEach(id => { if (map.getSource(id)) map.removeSource(id) })
    }
  }, [map])
  return null
}
