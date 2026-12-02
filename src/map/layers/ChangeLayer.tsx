import { useMemo } from 'react'
import * as maplibregl from 'maplibre-gl'
import { useShallow } from 'zustand/react/shallow'
import { useCityStore } from '../../store/useCityStore'
import { useMapMarkers } from '../hooks/useMapMarkers'
import { changeIconSVG } from '../icons/droneIcon'
import type { ChangeEvent } from '../../types'

interface Props { map: maplibregl.Map }

export function ChangeLayer({ map }: Props) {
  const changes = useCityStore(useShallow(s => s.changes))
  const selectedChangeId = useCityStore(s => s.selectedChangeId)
  const setSelectedChangeId = useCityStore(s => s.setSelectedChangeId)

  const visibleChanges = useMemo(
    () => Object.values(changes).filter(c => c.status === 'pending' || c.status === 'in_review'),
    [changes]
  )

  useMapMarkers<ChangeEvent>(
    map,
    visibleChanges,
    c => [c.lon, c.lat],
    c => {
      const el = document.createElement('div')
      el.classList.add('cm-change-marker')
      el.style.cursor = 'pointer'
      el.dataset.id = c.id
      el.innerHTML = changeIconSVG(c.type)
      if (c.id === selectedChangeId) {
        el.classList.add('selected')
      }
      el.addEventListener('click', () => {
        setSelectedChangeId(c.id)
        map.easeTo({ center: [c.lon, c.lat], zoom: 15 })
      })
      return el
    },
    (el, c) => {
      el.innerHTML = changeIconSVG(c.type)
      if (c.id === selectedChangeId) {
        el.classList.add('selected')
      } else {
        el.classList.remove('selected')
      }
    },
    [visibleChanges, selectedChangeId],
  )

  return null
}
