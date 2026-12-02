import type { DroneUnit, DockStation } from '../../types'

const STATUS_COLOR: Record<string, string> = {
  patrolling: '#00d4ff',
  returning: '#ffaa00',
  charging: '#00ff88',
  on_mission: '#ff6b35',
  standby: '#8899aa',
  offline: '#444455',
}

const STATUS_LABEL: Record<string, string> = {
  patrolling: 'ПАТРУЛЬ',
  returning: 'ВОЗВРАТ',
  charging: 'ЗАРЯДКА',
  on_mission: 'МИССИЯ',
  standby: 'ГОТОВ',
  offline: 'ОФЛАЙН',
}

interface Props {
  drone: DroneUnit
  dock?: DockStation
}

export function DroneCard({ drone, dock }: Props) {
  const color = STATUS_COLOR[drone.status] ?? '#8899aa'
  const label = STATUS_LABEL[drone.status] ?? drone.status
  const batteryColor = drone.batteryPct > 50 ? '#00ff88' : drone.batteryPct > 20 ? '#ffaa00' : '#ff2244'

  return (
    <div style={{
      padding: '10px 12px',
      borderBottom: '1px solid rgba(255,255,255,0.05)',
    }}>
      {/* Row 1: status dot + id + status label */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ color, fontSize: 11, lineHeight: 1 }}>●</span>
        <span style={{ color: '#c8dcf0', fontSize: 12, fontFamily: 'Courier New, monospace', flex: 1 }}>
          {drone.model === 'Matrice 5TD' ? 'M5TD' : 'M400'}-{drone.id.split('-')[1]}
        </span>
        <span style={{ color, fontSize: 11, letterSpacing: '0.08em' }}>{label}</span>
      </div>
      {/* Row 2: battery bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
        <div style={{ flex: 1, height: 3, background: 'rgba(255,255,255,0.08)', borderRadius: 1 }}>
          <div style={{
            width: `${drone.batteryPct}%`,
            height: '100%',
            background: batteryColor,
            borderRadius: 1,
            transition: 'width 0.3s',
          }} />
        </div>
        <span style={{ color: batteryColor, fontSize: 11, fontFamily: 'Courier New, monospace', minWidth: 28, textAlign: 'right' }}>
          {drone.batteryPct}%
        </span>
      </div>
      {/* Row 3: district + dock */}
      <div style={{ marginTop: 3, color: 'rgba(200,220,240,0.35)', fontSize: 11, letterSpacing: '0.05em' }}>
        {dock ? `${dock.district} · ${dock.name}` : drone.dockId ?? '—'}
        {drone.payload ? <span style={{ color: 'rgba(255,107,53,0.6)', marginLeft: 6 }}>{drone.payload}</span> : null}
      </div>
    </div>
  )
}
