import { useMemo, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useCityStore } from '../../store/useCityStore'
import { useMap } from '../../map/MapContext'
import { DroneCard } from '../widgets/DroneCard'
import { ChangeCard } from '../widgets/ChangeCard'
import { AnalyticsPanel } from '../analytics/AnalyticsPanel'

type Tab = 'drones' | 'zones' | 'changes'

export function SidebarLeft() {
  const [activeTab, setActiveTab] = useState<Tab>('drones')
  const drones = useCityStore(useShallow(s => s.drones))
  const docks = useCityStore(useShallow(s => s.docks))
  const changes = useCityStore(useShallow(s => s.changes))
  const regions = useCityStore(s => s.regions)
  const map = useMap()

  const visibleDrones = useMemo(
    () => Object.values(drones).filter(d => d.status !== 'offline'),
    [drones]
  )
  const m5tdDrones = useMemo(() => visibleDrones.filter(d => d.model === 'Matrice 5TD'), [visibleDrones])
  const m400Drones = useMemo(() => visibleDrones.filter(d => d.model === 'Matrice 400'), [visibleDrones])

  const sortedChanges = useMemo(
    () => Object.values(changes).sort((a, b) => b.confidence - a.confidence),
    [changes]
  )

  const onlineDroneCount = useMemo(
    () => Object.values(drones).filter(d => d.status !== 'offline').length,
    [drones]
  )
  const pendingChangeCount = useMemo(
    () => Object.values(changes).filter(c => c.status === 'pending').length,
    [changes]
  )

  const tabs: Array<{ id: Tab; label: string; badge?: { count: number; color: string } }> = [
    { id: 'drones', label: 'БПЛА', badge: { count: onlineDroneCount, color: '#00d4ff' } },
    { id: 'zones', label: 'ЗОНЫ' },
    { id: 'changes', label: 'ИЗМЕНЕНИЯ', badge: { count: pendingChangeCount, color: '#ff6b35' } },
  ]

  return (
    <div style={{
      position: 'fixed',
      left: 0,
      top: 50,
      width: 300,
      height: 'calc(100vh - 50px)',
      zIndex: 50,
      background: 'rgba(6,11,20,0.92)',
      borderRight: '1px solid rgba(0,212,255,0.1)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>
      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid rgba(0,212,255,0.1)', flexShrink: 0 }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              flex: 1,
              background: 'none',
              border: 'none',
              borderBottom: activeTab === tab.id ? '2px solid #00d4ff' : '2px solid transparent',
              color: activeTab === tab.id ? '#00d4ff' : 'rgba(200,220,240,0.4)',
              fontSize: 11,
              letterSpacing: '0.1em',
              padding: '8px 4px',
              cursor: 'pointer',
              fontFamily: 'Courier New, monospace',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
            }}
          >
            {tab.label}
            {tab.badge && tab.badge.count > 0 && (
              <span style={{
                background: tab.badge.color,
                color: '#060b14',
                fontSize: 11,
                fontWeight: 'bold',
                borderRadius: 2,
                padding: '1px 4px',
                lineHeight: 1.2,
              }}>
                {tab.badge.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        {activeTab === 'drones' && (
          <div>
            {m5tdDrones.length > 0 && (
              <>
                <div style={{ color: 'rgba(200,220,240,0.3)', fontSize: 11, letterSpacing: '0.12em', padding: '6px 10px 4px', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  MATRICE 5TD ({m5tdDrones.length})
                </div>
                {m5tdDrones.map(d => (
                  <DroneCard key={d.id} drone={d} dock={d.dockId ? docks[d.dockId] : undefined} />
                ))}
              </>
            )}
            {m400Drones.length > 0 && (
              <>
                <div style={{ color: 'rgba(200,220,240,0.3)', fontSize: 11, letterSpacing: '0.12em', padding: '6px 10px 4px', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  MATRICE 400 ({m400Drones.length})
                </div>
                {m400Drones.map(d => (
                  <DroneCard key={d.id} drone={d} dock={d.dockId ? docks[d.dockId] : undefined} />
                ))}
              </>
            )}
          </div>
        )}

        {activeTab === 'zones' && (
          <div>
            {regions.map(region => (
              <div
                key={region.id}
                onClick={() => {
                  if (map) map.easeTo({ center: [region.lon, region.lat], zoom: 13 })
                }}
                style={{
                  padding: '10px 12px',
                  borderBottom: '1px solid rgba(255,255,255,0.05)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ color: '#c8dcf0', fontSize: 12, fontFamily: 'Courier New, monospace' }}>
                    {region.nameRu}
                  </span>
                  <span style={{ color: 'rgba(200,220,240,0.4)', fontSize: 11 }}>
                    {region.area} км²
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 12, marginBottom: 4 }}>
                  <span style={{ color: 'rgba(0,212,255,0.7)', fontSize: 11 }}>
                    БПЛА: {region.droneCount}
                  </span>
                  <span style={{ color: 'rgba(255,107,53,0.7)', fontSize: 11 }}>
                    ИЗМ: {region.changeCount}
                  </span>
                </div>
                {/* Coverage bar */}
                <div style={{ height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2 }}>
                  <div style={{
                    width: `${region.coveragePct}%`,
                    height: '100%',
                    background: region.coveragePct >= 85 ? '#00ff88' : region.coveragePct >= 70 ? '#ffcc00' : '#ff6b35',
                    borderRadius: 2,
                    transition: 'width 0.3s',
                  }} />
                </div>
                <div style={{
                  color: region.coveragePct >= 85 ? 'rgba(0,255,136,0.6)' : region.coveragePct >= 70 ? 'rgba(255,204,0,0.6)' : 'rgba(255,107,53,0.6)',
                  fontSize: 11,
                  marginTop: 2,
                }}>
                  ПОКРЫТИЕ {region.coveragePct}%
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'changes' && (
          <div>
            {sortedChanges.map(change => (
              <ChangeCard key={change.id} change={change} />
            ))}
          </div>
        )}
      </div>

      {/* Analytics panel at bottom */}
      <AnalyticsPanel />
    </div>
  )
}
