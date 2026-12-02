import { useEffect } from 'react'
import * as maplibregl from 'maplibre-gl'
import { useCityStore } from '../../store/useCityStore'

interface Props { map: maplibregl.Map }

export function AirCorridorLayer({ map }: Props) {
  const activeScreen = useCityStore(s => s.activeScreen)

  useEffect(() => {
    function add() {
      if (map.getSource('cm-corridors')) return
      map.addSource('cm-corridors', { type:'geojson', data:{ type:'FeatureCollection', features:[
        { type:'Feature', properties:{}, geometry:{ type:'LineString', coordinates:[[69.200,41.290],[69.230,41.300],[69.260,41.310],[69.290,41.320]] }},
        { type:'Feature', properties:{}, geometry:{ type:'LineString', coordinates:[[69.230,41.265],[69.235,41.285],[69.240,41.305],[69.245,41.330]] }},
        { type:'Feature', properties:{}, geometry:{ type:'LineString', coordinates:[[69.185,41.300],[69.210,41.305],[69.240,41.300],[69.270,41.295],[69.300,41.300]] }},
      ]}})
      map.addLayer({ id:'cm-corridors-glow', type:'line', source:'cm-corridors', paint:{ 'line-color':'#00ffcc','line-width':8,'line-opacity':0.08 }, layout:{ visibility:'none' }})
      map.addLayer({ id:'cm-corridors-line', type:'line', source:'cm-corridors', paint:{ 'line-color':'#00ffcc','line-width':2,'line-opacity':0.85,'line-dasharray':[6,3] }, layout:{ visibility:'none' }})
      map.addSource('cm-landing', { type:'geojson', data:{ type:'FeatureCollection', features:[
        { type:'Feature', properties:{}, geometry:{ type:'Point', coordinates:[69.260,41.312] }},
        { type:'Feature', properties:{}, geometry:{ type:'Point', coordinates:[69.235,41.290] }},
        { type:'Feature', properties:{}, geometry:{ type:'Point', coordinates:[69.280,41.328] }},
        { type:'Feature', properties:{}, geometry:{ type:'Point', coordinates:[69.205,41.302] }},
      ]}})
      map.addLayer({ id:'cm-landing-layer', type:'circle', source:'cm-landing', paint:{ 'circle-radius':10,'circle-color':'#00ffcc','circle-opacity':0.3,'circle-stroke-color':'#00ffcc','circle-stroke-width':2,'circle-stroke-opacity':0.9 }, layout:{ visibility:'none' }})
    }
    if (map.isStyleLoaded()) add(); else map.once('load', add)
    return () => {
      ['cm-corridors-glow','cm-corridors-line','cm-landing-layer'].forEach(id => { if (map.getLayer(id)) map.removeLayer(id) })
      ;['cm-corridors','cm-landing'].forEach(id => { if (map.getSource(id)) map.removeSource(id) })
    }
  }, [map])

  useEffect(() => {
    if (!map.getLayer('cm-corridors-line')) return
    const vis = activeScreen === 'airtaxi' ? 'visible' : 'none'
    ;['cm-corridors-glow','cm-corridors-line','cm-landing-layer'].forEach(id => {
      if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', vis)
    })
  }, [map, activeScreen])

  return null
}
