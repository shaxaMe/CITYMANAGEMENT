import { useCityStore } from '../../store/useCityStore'

export function AnalyticsPanel() {
  const regions = useCityStore(s => s.regions)

  const maxChanges = Math.max(...regions.map(r => r.changeCount), 1)

  return (
    <div style={{
      borderTop: '1px solid rgba(0,212,255,0.1)',
      padding: '10px 10px 8px',
    }}>
      <div style={{
        color: 'rgba(200,220,240,0.4)',
        fontSize: 9,
        letterSpacing: '0.12em',
        marginBottom: 8,
      }}>
        ПОКРЫТИЕ ПО РАЙОНАМ
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <tbody>
          {regions.map(region => (
            <tr key={region.id} style={{ verticalAlign: 'middle' }}>
              <td style={{ color: 'rgba(200,220,240,0.6)', fontSize: 8, paddingBottom: 6, paddingRight: 6, whiteSpace: 'nowrap', width: 70 }}>
                {region.nameRu}
              </td>
              <td style={{ paddingBottom: 6, paddingRight: 6 }}>
                {/* Change count bar */}
                <div style={{ height: 3, background: 'rgba(255,255,255,0.06)', borderRadius: 1, width: 40 }}>
                  <div style={{
                    width: `${(region.changeCount / maxChanges) * 100}%`,
                    height: '100%',
                    background: '#ff6b35',
                    borderRadius: 1,
                  }} />
                </div>
                <div style={{ color: 'rgba(255,107,53,0.6)', fontSize: 7, marginTop: 1 }}>
                  {region.changeCount} изм.
                </div>
              </td>
              <td style={{ paddingBottom: 6 }}>
                {/* Coverage bar */}
                <div style={{ height: 3, background: 'rgba(255,255,255,0.06)', borderRadius: 1, width: 50 }}>
                  <div style={{
                    width: `${region.coveragePct}%`,
                    height: '100%',
                    background: region.coveragePct >= 85 ? '#00ff88' : region.coveragePct >= 70 ? '#ffcc00' : '#ff6b35',
                    borderRadius: 1,
                  }} />
                </div>
                <div style={{
                  color: region.coveragePct >= 85 ? 'rgba(0,255,136,0.6)' : region.coveragePct >= 70 ? 'rgba(255,204,0,0.6)' : 'rgba(255,107,53,0.6)',
                  fontSize: 7,
                  marginTop: 1,
                }}>
                  {region.coveragePct}%
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
