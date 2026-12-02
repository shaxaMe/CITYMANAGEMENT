import { useCityStore } from '../../store/useCityStore'

export function MapControls() {
  const mapStyle = useCityStore(s => s.mapStyle)
  const mapIs3D = useCityStore(s => s.mapIs3D)
  const setMapStyle = useCityStore(s => s.setMapStyle)
  const setMapIs3D = useCityStore(s => s.setMapIs3D)

  const btnBase: React.CSSProperties = {
    background: 'rgba(6,11,20,0.9)',
    border: '1px solid rgba(0,212,255,0.2)',
    color: 'rgba(200,220,240,0.6)',
    fontSize: 9,
    letterSpacing: '0.1em',
    fontFamily: 'Courier New, monospace',
    padding: '6px 10px',
    cursor: 'pointer',
    display: 'block',
    width: '100%',
    textAlign: 'left',
    transition: 'all 0.15s',
  }

  const btnActive: React.CSSProperties = {
    ...btnBase,
    color: '#00d4ff',
    borderColor: 'rgba(0,212,255,0.5)',
    background: 'rgba(0,212,255,0.08)',
  }

  return (
    <div style={{
      position: 'fixed',
      bottom: 68,
      right: 272,
      zIndex: 60,
      display: 'flex',
      flexDirection: 'column',
      gap: 4,
    }}>
      {/* Style toggle */}
      <div style={{
        background: 'rgba(6,11,20,0.92)',
        border: '1px solid rgba(0,212,255,0.15)',
        borderRadius: 2,
        overflow: 'hidden',
      }}>
        <button
          onClick={() => setMapStyle('dark')}
          style={mapStyle === 'dark' ? btnActive : btnBase}
        >
          ТЁМНАЯ
        </button>
        <button
          onClick={() => setMapStyle('satellite')}
          style={mapStyle === 'satellite' ? btnActive : btnBase}
        >
          СПУТНИК
        </button>
      </div>

      {/* 3D toggle */}
      <div style={{
        background: 'rgba(6,11,20,0.92)',
        border: '1px solid rgba(0,212,255,0.15)',
        borderRadius: 2,
        overflow: 'hidden',
      }}>
        <button
          onClick={() => setMapIs3D(false)}
          style={!mapIs3D ? btnActive : btnBase}
        >
          2D
        </button>
        <button
          onClick={() => setMapIs3D(true)}
          style={mapIs3D ? btnActive : btnBase}
        >
          3D
        </button>
      </div>
    </div>
  )
}
