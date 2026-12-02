import { useState } from 'react'
import { useCityStore } from '../../store/useCityStore'
import { useShallow } from 'zustand/react/shallow'
import type { ChangeStatus, ChangeType } from '../../types'

const TYPE_LABEL: Record<ChangeType, string> = {
  new_building: 'Новое здание', contour_change: 'Изм. контура',
  construction_site: 'Стройплощадка', demolition: 'Снос',
}
const STATUS_LABEL: Record<ChangeStatus, string> = {
  pending: 'ОЖИДАЕТ', in_review: 'НА РАССМ.', confirmed: 'ПОДТВЕРЖДЕНО', rejected: 'ОТКЛОНЕНО',
}
const STATUS_COLOR: Record<ChangeStatus, string> = {
  pending: '#ff6b35', in_review: '#ffcc00', confirmed: '#00ff88', rejected: '#667788',
}

export function JournalScreen() {
  const activeScreen = useCityStore(s => s.activeScreen)
  if (activeScreen !== 'journal') return null

  const { changes, tasks, setSelectedChangeId } = useCityStore(
    useShallow(s => ({ changes: s.changes, tasks: s.tasks, setSelectedChangeId: s.setSelectedChangeId }))
  )
  const [filter, setFilter] = useState<ChangeStatus | 'all'>('all')
  const [selId, setSelId] = useState<string | null>(null)

  const list = Object.values(changes)
    .filter(c => filter === 'all' || c.status === filter)
    .sort((a,b) => new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime())

  const sel = selId ? changes[selId] : null
  const relTask = sel ? Object.values(tasks).find(t => t.changeId === sel.id) : null

  const fBtn = (s: ChangeStatus | 'all', label: string) => (
    <button key={s} onClick={() => setFilter(s)} style={{
      padding:'4px 10px', fontSize:11, fontFamily:'monospace', cursor:'pointer',
      border:`1px solid ${filter===s ? '#00d4ff' : 'rgba(0,212,255,0.2)'}`,
      background:filter===s ? 'rgba(0,212,255,0.12)' : 'transparent',
      color:filter===s ? '#00d4ff' : 'rgba(180,210,240,0.45)', borderRadius:3,
    }}>{label}</button>
  )

  return (
    <div style={{
      position:'fixed', top:50, left:300, right:280, bottom:0, zIndex:150,
      background:'rgba(6,11,20,0.97)', display:'flex', flexDirection:'column',
      borderLeft:'1px solid rgba(0,212,255,0.1)', borderRight:'1px solid rgba(0,212,255,0.1)',
    }}>
      <div style={{ padding:'12px 20px', borderBottom:'1px solid rgba(0,212,255,0.1)', display:'flex', alignItems:'center', gap:12 }}>
        <span style={{ fontSize:13, fontWeight:700, fontFamily:'monospace', color:'#00d4ff', letterSpacing:'0.1em' }}>ЖУРНАЛ СОБЫТИЙ</span>
        <span style={{ fontSize:11, color:'rgba(180,210,240,0.4)' }}>{Object.keys(changes).length} записей</span>
        <div style={{ display:'flex', gap:6, marginLeft:'auto' }}>
          {fBtn('all','ВСЕ')}{fBtn('pending','ОЖИДАЮТ')}{fBtn('in_review','НА РАССМ.')}{fBtn('confirmed','ПОДТВЕРЖДЕНЫ')}
        </div>
      </div>
      <div style={{ flex:1, display:'flex', overflow:'hidden' }}>
        <div style={{ flex:1, overflowY:'auto', borderRight:'1px solid rgba(0,212,255,0.08)' }}>
          <div style={{ padding:'8px 16px', display:'grid', gridTemplateColumns:'2fr 1.5fr 1fr 1fr 1.2fr', gap:12,
            borderBottom:'1px solid rgba(0,212,255,0.08)', fontSize:9, color:'rgba(180,210,240,0.3)', letterSpacing:'0.1em', fontFamily:'monospace' }}>
            <span>АДРЕС / РАЙОН</span><span>ТИП</span><span>ПЛОЩАДЬ</span><span>ДАТА</span><span>СТАТУС</span>
          </div>
          {list.map(c => (
            <div key={c.id} onClick={() => { setSelId(c.id); setSelectedChangeId(c.id) }} style={{
              padding:'10px 16px', display:'grid', gridTemplateColumns:'2fr 1.5fr 1fr 1fr 1.2fr', gap:12,
              borderBottom:'1px solid rgba(255,255,255,0.03)', cursor:'pointer',
              background:selId===c.id ? 'rgba(0,212,255,0.06)' : 'transparent',
            }}>
              <div>
                <div style={{ fontSize:12, color:'#c8dcf0', fontFamily:'monospace' }}>{c.address}</div>
                <div style={{ fontSize:10, color:'rgba(180,210,240,0.4)', marginTop:2 }}>{c.district}</div>
              </div>
              <span style={{ fontSize:11, color:'#ff6b35', fontFamily:'monospace', alignSelf:'center' }}>{TYPE_LABEL[c.type]}</span>
              <span style={{ fontSize:11, color:'#c8dcf0', fontFamily:'monospace', alignSelf:'center' }}>{c.area} м²</span>
              <span style={{ fontSize:11, color:'rgba(180,210,240,0.55)', fontFamily:'monospace', alignSelf:'center' }}>{new Date(c.detectedAt).toLocaleDateString('ru-RU')}</span>
              <span style={{ fontSize:10, fontFamily:'monospace', fontWeight:700, color:STATUS_COLOR[c.status], alignSelf:'center' }}>{STATUS_LABEL[c.status]}</span>
            </div>
          ))}
        </div>
        {/* Detail */}
        <div style={{ width:300, overflowY:'auto', padding:16 }}>
          {sel ? (
            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
              <div>
                <div style={{ fontSize:9, color:'rgba(0,212,255,0.4)', letterSpacing:'0.1em', marginBottom:4, fontFamily:'monospace' }}>КАРТОЧКА СОБЫТИЯ</div>
                <div style={{ fontSize:13, fontFamily:'monospace', color:'#c8dcf0' }}>{sel.address}</div>
                <div style={{ fontSize:11, color:'rgba(180,210,240,0.4)', marginTop:2 }}>{sel.district}</div>
              </div>
              <div style={{ height:110, background:'linear-gradient(135deg,#0a1a2a,#0d2540)', borderRadius:4,
                border:'1px solid rgba(0,212,255,0.1)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <div style={{ textAlign:'center' }}>
                  <div style={{ fontSize:28, color:'rgba(0,212,255,0.18)' }}>⊞</div>
                  <div style={{ fontSize:10, color:'rgba(0,212,255,0.3)', fontFamily:'monospace', marginTop:4 }}>Аэроснимок {new Date(sel.detectedAt).toLocaleDateString('ru-RU')}</div>
                </div>
              </div>
              {([
                ['ТИП', TYPE_LABEL[sel.type], '#ff6b35'],
                ['ПЛОЩАДЬ', `${sel.area} м²`, undefined],
                ['УВЕРЕННОСТЬ ИИ', `${sel.confidence}%`, sel.confidence > 90 ? '#00ff88' : '#ffcc00'],
                ['ДАТА', new Date(sel.detectedAt).toLocaleString('ru-RU'), undefined],
                ['КООРДИНАТЫ', `${sel.lat.toFixed(4)}°N, ${sel.lon.toFixed(4)}°E`, undefined],
                ['СТАТУС', STATUS_LABEL[sel.status], STATUS_COLOR[sel.status]],
              ] as [string, string, string|undefined][]).map(([l,v,c]) => (
                <div key={l} style={{ display:'flex', justifyContent:'space-between', paddingBottom:8, borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
                  <span style={{ fontSize:10, color:'rgba(180,210,240,0.3)', fontFamily:'monospace', letterSpacing:'0.08em' }}>{l}</span>
                  <span style={{ fontSize:11, color:c || '#c8dcf0', fontFamily:'monospace', textAlign:'right', maxWidth:'55%' }}>{v}</span>
                </div>
              ))}
              {relTask && (
                <div style={{ padding:10, background:'rgba(0,212,255,0.06)', borderRadius:4, border:'1px solid rgba(0,212,255,0.12)' }}>
                  <div style={{ fontSize:9, color:'rgba(0,212,255,0.4)', letterSpacing:'0.1em', marginBottom:5, fontFamily:'monospace' }}>СВЯЗАННОЕ ЗАДАНИЕ</div>
                  <div style={{ fontSize:11, color:'#c8dcf0', fontFamily:'monospace' }}>{relTask.title}</div>
                  <div style={{ fontSize:10, color:'rgba(180,210,240,0.5)', marginTop:4 }}>Исп.: {relTask.assignee} · {relTask.dueDate}</div>
                </div>
              )}
            </div>
          ) : (
            <div style={{ color:'rgba(180,210,240,0.2)', fontSize:11, fontFamily:'monospace', textAlign:'center', marginTop:40 }}>
              Выберите событие из журнала
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
