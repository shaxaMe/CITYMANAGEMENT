import { useState } from 'react'
import { useCityStore } from '../../store/useCityStore'

const DATES = ['2026-06-15', '2026-08-20', '2026-10-05', '2026-11-28']
const CHANGES = [
  { id:'ch-01', address:'ул. Амира Темура 45', district:'Yunusabad', type:'Новое здание', area:320, confidence:94 },
  { id:'ch-02', address:'пр. Бунёдкор 12', district:'Chilonzor', type:'Изменение контура', area:180, confidence:87 },
  { id:'ch-04', address:'ул. Мустакиллик 33', district:'Shayxontohur', type:'Новое здание', area:445, confidence:89 },
]

export function ComparisonScreen() {
  const activeScreen = useCityStore(s => s.activeScreen)
  if (activeScreen !== 'comparison') return null

  const [sel, setSel] = useState(CHANGES[0])
  const [dateBefore, setDateBefore] = useState(DATES[0])
  const [dateAfter, setDateAfter] = useState(DATES[3])

  return (
    <div style={{
      position:'fixed', top:50, left:300, right:280, bottom:0, zIndex:150,
      background:'rgba(6,11,20,0.97)', display:'flex', flexDirection:'column',
      borderLeft:'1px solid rgba(0,212,255,0.1)', borderRight:'1px solid rgba(0,212,255,0.1)',
    }}>
      <div style={{ padding:'12px 20px', borderBottom:'1px solid rgba(0,212,255,0.1)', display:'flex', alignItems:'center', gap:16 }}>
        <span style={{ fontSize:13, fontWeight:700, fontFamily:'monospace', color:'#00d4ff', letterSpacing:'0.1em' }}>СРАВНЕНИЕ СНИМКОВ — ДО / ПОСЛЕ</span>
        <span style={{ fontSize:11, color:'rgba(180,210,240,0.5)' }}>Выявление изменений городской застройки</span>
      </div>
      <div style={{ padding:'10px 20px', borderBottom:'1px solid rgba(0,212,255,0.08)', display:'flex', gap:8 }}>
        {CHANGES.map(c => (
          <button key={c.id} onClick={() => setSel(c)} style={{
            padding:'6px 12px', fontSize:11, fontFamily:'monospace', cursor:'pointer',
            border:`1px solid ${sel.id===c.id ? '#ff6b35' : 'rgba(255,107,53,0.2)'}`,
            background:sel.id===c.id ? 'rgba(255,107,53,0.12)' : 'transparent',
            color:sel.id===c.id ? '#ff8855' : 'rgba(180,210,240,0.5)', borderRadius:3,
          }}>{c.address}</button>
        ))}
      </div>
      <div style={{ flex:1, display:'flex', overflow:'hidden' }}>
        {/* Before */}
        <div style={{ flex:1, display:'flex', flexDirection:'column', borderRight:'1px solid rgba(0,212,255,0.08)' }}>
          <div style={{ padding:'8px 16px', background:'rgba(0,0,0,0.3)', display:'flex', alignItems:'center', gap:8 }}>
            <span style={{ fontSize:11, fontFamily:'monospace', color:'rgba(180,210,240,0.6)', letterSpacing:'0.1em' }}>ДО —</span>
            <select value={dateBefore} onChange={e => setDateBefore(e.target.value)} style={{ background:'rgba(6,11,20,0.9)', color:'#c8dcf0', border:'1px solid rgba(0,212,255,0.2)', borderRadius:3, padding:'3px 8px', fontSize:12, fontFamily:'monospace', cursor:'pointer' }}>
              {DATES.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div style={{ flex:1, background:'linear-gradient(135deg,#0a1520,#0d2035,#061018)', position:'relative', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <div style={{ color:'rgba(0,212,255,0.12)', fontSize:56, fontFamily:'monospace' }}>⊞</div>
            <div style={{ position:'absolute', bottom:20, left:'50%', transform:'translateX(-50%)',
              background:'rgba(6,11,20,0.9)', border:'1px solid rgba(0,212,255,0.2)',
              padding:'6px 14px', borderRadius:4, fontSize:11, fontFamily:'monospace', color:'rgba(0,212,255,0.7)', whiteSpace:'nowrap',
            }}>Аэроснимок {dateBefore} — объект не выявлен</div>
          </div>
        </div>
        {/* After */}
        <div style={{ flex:1, display:'flex', flexDirection:'column' }}>
          <div style={{ padding:'8px 16px', background:'rgba(0,0,0,0.3)', display:'flex', alignItems:'center', gap:8 }}>
            <span style={{ fontSize:11, fontFamily:'monospace', color:'#ff6b35', letterSpacing:'0.1em' }}>ПОСЛЕ —</span>
            <select value={dateAfter} onChange={e => setDateAfter(e.target.value)} style={{ background:'rgba(6,11,20,0.9)', color:'#c8dcf0', border:'1px solid rgba(255,107,53,0.3)', borderRadius:3, padding:'3px 8px', fontSize:12, fontFamily:'monospace', cursor:'pointer' }}>
              {DATES.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div style={{ flex:1, background:'linear-gradient(135deg,#0a1520,#0d2035,#061018)', position:'relative', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <div style={{ width:80, height:60, border:'2px solid #ff6b35', background:'rgba(255,107,53,0.12)', borderRadius:2, position:'relative' }}>
              <div style={{ position:'absolute', top:-22, left:'50%', transform:'translateX(-50%)',
                fontSize:10, color:'#ff6b35', fontFamily:'monospace', whiteSpace:'nowrap',
                background:'rgba(6,11,20,0.9)', padding:'2px 6px', borderRadius:2,
              }}>▲ НОВЫЙ ОБЪЕКТ</div>
            </div>
            <div style={{ position:'absolute', bottom:20, left:'50%', transform:'translateX(-50%)',
              background:'rgba(255,107,53,0.1)', border:'1px solid rgba(255,107,53,0.4)',
              padding:'6px 14px', borderRadius:4, fontSize:11, fontFamily:'monospace', color:'#ff8855', whiteSpace:'nowrap',
            }}>⚠ Изменение выявлено — {dateAfter}</div>
          </div>
        </div>
      </div>
      {/* Detail row */}
      <div style={{ padding:'12px 20px', borderTop:'1px solid rgba(0,212,255,0.1)', background:'rgba(0,0,0,0.3)', display:'flex', gap:24, flexWrap:'wrap' }}>
        {([['ОБЪЕКТ', sel.address, undefined],['РАЙОН', sel.district, undefined],['ТИП', sel.type, '#ff6b35'],['ПЛОЩАДЬ', `${sel.area} м²`, undefined],['УВЕРЕННОСТЬ ИИ', `${sel.confidence}%`, '#00ff88'],['СТАТУС', 'ОЖИДАЕТ ПРОВЕРКИ', '#ffcc00']] as [string, string, string|undefined][]).map(([l,v,c]) => (
          <div key={l} style={{ display:'flex', flexDirection:'column', gap:2 }}>
            <span style={{ fontSize:9, color:'rgba(180,210,240,0.35)', letterSpacing:'0.1em', fontFamily:'monospace' }}>{l}</span>
            <span style={{ fontSize:12, fontFamily:'monospace', color:c || '#c8dcf0' }}>{v}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
