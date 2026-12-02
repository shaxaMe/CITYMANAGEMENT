import { useCityStore } from '../../store/useCityStore'
import { changeIconSVG } from '../../map/icons/droneIcon'
import { useMap } from '../../map/MapContext'
import type { ChangeEvent } from '../../types'

const TYPE_LABEL: Record<string, string> = {
  new_building: 'НОВОЕ ЗДАНИЕ',
  contour_change: 'КОНТУР',
  construction_site: 'СТРОЙПЛОЩАДКА',
  demolition: 'СНОС',
}

const STATUS_COLOR: Record<string, string> = {
  pending: '#ff6b35',
  in_review: '#ffcc00',
  confirmed: '#00ff88',
  rejected: '#ff2244',
}

const STATUS_LABEL: Record<string, string> = {
  pending: 'ОЖИДАЕТ',
  in_review: 'НА РАССМ.',
  confirmed: 'ПОДТВ.',
  rejected: 'ОТКЛ.',
}

interface Props {
  change: ChangeEvent
}

export function ChangeCard({ change }: Props) {
  const setSelectedChangeId = useCityStore(s => s.setSelectedChangeId)
  const selectedChangeId = useCityStore(s => s.selectedChangeId)
  const map = useMap()
  const isSelected = selectedChangeId === change.id

  const handleClick = () => {
    setSelectedChangeId(change.id)
    if (map) {
      map.easeTo({ center: [change.lon, change.lat], zoom: 15 })
    }
  }

  const detectedDate = new Date(change.detectedAt).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' })

  const steps: Array<'pending' | 'in_review' | 'confirmed'> = ['pending', 'in_review', 'confirmed']

  return (
    <div
      onClick={handleClick}
      style={{
        padding: '10px 12px',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        cursor: 'pointer',
        background: isSelected ? 'rgba(255,107,53,0.08)' : 'transparent',
        borderLeft: isSelected ? '2px solid #ff6b35' : '2px solid transparent',
        transition: 'background 0.15s',
      }}
    >
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span
          style={{ display: 'inline-block', width: 18, height: 18, flexShrink: 0 }}
          dangerouslySetInnerHTML={{ __html: changeIconSVG(change.type) }}
        />
        <span style={{ color: '#c8dcf0', fontSize: 11, letterSpacing: '0.08em', flex: 1 }}>
          {TYPE_LABEL[change.type]}
        </span>
        <span style={{ color: '#00d4ff', fontSize: 11, fontFamily: 'Courier New, monospace' }}>
          {change.confidence}%
        </span>
        <span style={{ color: 'rgba(200,220,240,0.35)', fontSize: 11, marginLeft: 4 }}>
          {detectedDate}
        </span>
      </div>
      {/* Address */}
      <div style={{ color: 'rgba(200,220,240,0.7)', fontSize: 11, marginTop: 4, letterSpacing: '0.03em' }}>
        {change.address}
      </div>
      {/* District + area */}
      <div style={{ color: 'rgba(200,220,240,0.35)', fontSize: 11, marginTop: 2 }}>
        {change.district} · {change.area} м²
      </div>
      {/* Lifecycle */}
      {change.status === 'rejected' ? (
        <div style={{ color: '#ff2244', fontSize: 11, marginTop: 5, textDecoration: 'line-through', letterSpacing: '0.08em' }}>
          ОТКЛОНЕНО
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 5 }}>
          {steps.map((step, i) => {
            const isActive = change.status === step
            const isPast = steps.indexOf(change.status as typeof steps[0]) > i
            const color = isActive ? STATUS_COLOR[step] : isPast ? 'rgba(0,255,136,0.4)' : 'rgba(200,220,240,0.2)'
            return (
              <div key={step} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                {i > 0 && <div style={{ width: 10, height: 1, background: 'rgba(200,220,240,0.15)' }} />}
                <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <span style={{ color, fontSize: 11 }}>{isActive ? '●' : '○'}</span>
                  <span style={{ color, fontSize: 11, letterSpacing: '0.05em' }}>{STATUS_LABEL[step]}</span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
