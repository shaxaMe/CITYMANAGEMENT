import { useCityStore } from '../../store/useCityStore'

export function AirTaxiScreen() {
  const activeScreen = useCityStore(s => s.activeScreen)
  if (activeScreen !== 'airtaxi') return null

  return (
    <div style={{ position:'fixed', top:50, left:300, right:280, bottom:0, zIndex:149, pointerEvents:'none' }}>
      <div style={{ position:'absolute', top:14, left:'50%', transform:'translateX(-50%)',
        background:'rgba(0,255,180,0.07)', border:'1px solid rgba(0,255,180,0.3)',
        borderRadius:4, padding:'7px 20px', pointerEvents:'auto',
      }}>
        <span style={{ fontSize:11, fontFamily:'monospace', color:'#00ffcc', letterSpacing:'0.08em' }}>
          ✦ ПЕРСПЕКТИВНОЕ ПРИМЕНЕНИЕ — требует отдельных систем, интеграций и разрешений
        </span>
      </div>
      <div style={{ position:'absolute', bottom:24, left:'50%', transform:'translateX(-50%)', display:'flex', gap:14, pointerEvents:'auto' }}>
        {[
          { label:'ВОЗДУШНЫХ КОРИДОРОВ', value:'3', color:'#00ffcc' },
          { label:'ПЛОЩАДОК ПОСАДКИ', value:'4', color:'#00ffcc' },
          { label:'ВЫСОТА ЗАСТРОЙКИ', value:'до 88 м', color:'#c8dcf0' },
          { label:'МОДЕЛЬ ДАННЫХ', value:'Цифровой двойник', color:'#c8dcf0' },
        ].map(item => (
          <div key={item.label} style={{ background:'rgba(6,11,20,0.9)', border:'1px solid rgba(0,255,180,0.2)', borderRadius:4, padding:'8px 14px', textAlign:'center', minWidth:120 }}>
            <div style={{ fontSize:9, color:'rgba(0,255,180,0.5)', letterSpacing:'0.1em', fontFamily:'monospace' }}>{item.label}</div>
            <div style={{ fontSize:14, fontWeight:700, color:item.color, fontFamily:'monospace', marginTop:3 }}>{item.value}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
