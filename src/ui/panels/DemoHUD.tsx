import { useEffect, useState } from 'react'
import { useCityStore } from '../../store/useCityStore'
import type { Shot } from '../../map/hooks/useCinematicTour'

const TYPE_COLOR: Record<string, string> = {
  overview: '#00d4ff',
  new_building: '#ff6b35',
  construction_site: '#ff9933',
  contour_change: '#ffcc00',
  infrastructure: '#66aaff',
}
const TYPE_LABEL: Record<string, string> = {
  overview: 'ОБЗОР',
  new_building: 'НОВОЕ ЗДАНИЕ',
  construction_site: 'СТРОЙПЛОЩАДКА',
  contour_change: 'ИЗМ. КОНТУРА',
  infrastructure: 'ИНФРАСТРУКТУРА',
}

export function DemoHUD() {
  const demoMode = useCityStore(s => s.demoMode)
  const currentShot = useCityStore(s => s.currentDemoShot)
  const [visible, setVisible] = useState(false)
  const [displayed, setDisplayed] = useState<Shot | null>(null)

  useEffect(() => {
    if (!demoMode || !currentShot) { setVisible(false); return }
    setVisible(false)
    const t = setTimeout(() => { setDisplayed(currentShot); setVisible(true) }, 400)
    return () => clearTimeout(t)
  }, [currentShot, demoMode])

  if (!demoMode || !displayed) return null

  const color = TYPE_COLOR[displayed.type] || '#00d4ff'

  return (
    <div style={{
      position: 'fixed', bottom: 80, left: '50%', transform: 'translateX(-50%)',
      zIndex: 300, pointerEvents: 'none', minWidth: 420, maxWidth: 560,
      opacity: visible ? 1 : 0, transition: 'opacity 0.5s ease',
    }}>
      <div style={{
        background: 'rgba(6,11,20,0.93)',
        border: `1px solid ${color}44`,
        borderTop: `2px solid ${color}`,
        borderRadius: 6, padding: '14px 20px',
        boxShadow: `0 0 24px ${color}22, 0 4px 20px rgba(0,0,0,0.5)`,
      }}>
        {/* Badge row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <div style={{ width: 7, height: 7, borderRadius: '50%', background: color, boxShadow: `0 0 7px ${color}` }} />
          <span style={{ fontSize: 9, fontFamily: 'monospace', letterSpacing: '0.15em', color, fontWeight: 700 }}>
            {TYPE_LABEL[displayed.type]} — СКАНИРОВАНИЕ АКТИВНО
          </span>
          <div style={{ flex: 1 }} />
          {displayed.confidence && (
            <span style={{ fontSize: 11, fontFamily: 'monospace', color: displayed.confidence > 90 ? '#00ff88' : '#ffcc00' }}>
              ИИ: {displayed.confidence}%
            </span>
          )}
        </div>

        {/* Title */}
        <div style={{ fontSize: 15, fontWeight: 700, fontFamily: 'monospace', color: '#e8f4ff', marginBottom: 5 }}>
          {displayed.title}
        </div>

        {/* Description */}
        <div style={{ fontSize: 12, color: 'rgba(180,210,240,0.7)', lineHeight: 1.5, fontFamily: 'monospace' }}>
          {displayed.description}
        </div>

        {/* Stats */}
        {(displayed.area || displayed.confidence) && (
          <div style={{ display: 'flex', gap: 24, marginTop: 10, paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            {displayed.area && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span style={{ fontSize: 9, color: 'rgba(180,210,240,0.35)', letterSpacing: '0.1em', fontFamily: 'monospace' }}>ПЛОЩАДЬ ОБЪЕКТА</span>
                <span style={{ fontSize: 13, fontFamily: 'monospace', color: '#c8dcf0', fontWeight: 700 }}>{displayed.area} м²</span>
              </div>
            )}
            {displayed.confidence && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span style={{ fontSize: 9, color: 'rgba(180,210,240,0.35)', letterSpacing: '0.1em', fontFamily: 'monospace' }}>УВЕРЕННОСТЬ ИИ</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 80, height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 2 }}>
                    <div style={{ width: `${displayed.confidence}%`, height: '100%', background: displayed.confidence > 90 ? '#00ff88' : '#ffcc00', borderRadius: 2 }} />
                  </div>
                  <span style={{ fontSize: 13, fontFamily: 'monospace', fontWeight: 700, color: displayed.confidence > 90 ? '#00ff88' : '#ffcc00' }}>{displayed.confidence}%</span>
                </div>
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ fontSize: 9, color: 'rgba(180,210,240,0.35)', letterSpacing: '0.1em', fontFamily: 'monospace' }}>СТАТУС</span>
              <span style={{ fontSize: 11, fontFamily: 'monospace', color: '#ffcc00', fontWeight: 700 }}>ОЖИДАЕТ ПРОВЕРКИ</span>
            </div>
          </div>
        )}
      </div>
      <div style={{ textAlign: 'center', marginTop: 8 }}>
        <span style={{ fontSize: 9, fontFamily: 'monospace', color: 'rgba(0,255,180,0.45)', letterSpacing: '0.12em' }}>
          ⬡ DJI MATRICE 400 — АКТИВНЫЙ СКАН · CITY MANAGEMENT
        </span>
      </div>
    </div>
  )
}
