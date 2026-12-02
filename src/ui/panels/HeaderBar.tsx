import { useState, useEffect } from 'react'
import { useCityStore } from '../../store/useCityStore'
import { useShallow } from 'zustand/react/shallow'

type Screen = 'map' | 'comparison' | 'journal' | 'airtaxi'

export function HeaderBar() {
  const { drones, changes, tasks, demoMode, setDemoMode, activeScreen, setActiveScreen } = useCityStore(
    useShallow(s => ({
      drones: s.drones, changes: s.changes, tasks: s.tasks,
      demoMode: s.demoMode, setDemoMode: s.setDemoMode,
      activeScreen: s.activeScreen, setActiveScreen: s.setActiveScreen,
    }))
  )
  const onlineDrones = Object.values(drones).filter(d => d.status !== 'offline' && d.status !== 'charging').length
  const activeChanges = Object.values(changes).filter(c => c.status === 'pending' || c.status === 'in_review').length
  const pendingTasks = Object.values(tasks).filter(t => t.status === 'pending').length

  const [blink, setBlink] = useState(true)
  useEffect(() => {
    if (!demoMode) return
    const t = setInterval(() => setBlink(b => !b), 900)
    return () => clearInterval(t)
  }, [demoMode])

  const navBtn = (s: Screen, label: string, accentColor?: string) => {
    const active = activeScreen === s
    const color = accentColor || '#00d4ff'
    return (
      <button key={s} onClick={() => setActiveScreen(s)} style={{
        padding: '4px 11px', fontSize: 11, fontFamily: 'monospace', fontWeight: 700,
        letterSpacing: '0.07em', cursor: 'pointer',
        border: `1px solid ${active ? color : 'rgba(0,212,255,0.18)'}`,
        background: active ? `rgba(${accentColor ? '0,255,180' : '0,212,255'},0.12)` : 'transparent',
        color: active ? color : 'rgba(180,210,240,0.45)',
        borderRadius: 3, transition: 'all 0.15s',
      }}>{label}</button>
    )
  }

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, height: 50, zIndex: 200,
      background: 'rgba(6,11,20,0.97)', borderBottom: '1px solid rgba(0,212,255,0.12)',
      display: 'flex', alignItems: 'center', padding: '0 16px', gap: 14,
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 170 }}>
        <span style={{ fontSize: 14, fontWeight: 700, fontFamily: 'monospace', color: '#00d4ff', letterSpacing: '0.12em' }}>CITY MANAGEMENT</span>
        <span style={{ fontSize: 9, color: 'rgba(0,180,220,0.4)', letterSpacing: '0.06em', marginTop: 1 }}>ЦИФРОВОЙ ДВОЙНИК ГОРОДА</span>
      </div>
      <div style={{ display: 'flex', gap: 5 }}>
        {navBtn('map', 'КАРТА')}
        {navBtn('comparison', 'СРАВНЕНИЕ')}
        {navBtn('journal', 'ЖУРНАЛ')}
        {navBtn('airtaxi', 'АЭРОТАКСИ ✦', '#00ffcc')}
      </div>
      <div style={{ flex: 1 }} />
      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <span style={{ fontSize: 11, fontFamily: 'monospace', color: '#00d4ff' }}>
          <span style={{ opacity: 0.45 }}>БПЛА </span>{onlineDrones}
        </span>
        <span style={{ fontSize: 11, fontFamily: 'monospace', color: '#ff6b35' }}>
          <span style={{ opacity: 0.45 }}>ИЗМ. </span>{activeChanges}
        </span>
        <span style={{ fontSize: 11, fontFamily: 'monospace', color: '#ffcc00' }}>
          <span style={{ opacity: 0.45 }}>ЗАД. </span>{pendingTasks}
        </span>
      </div>
      <button
        onClick={() => setDemoMode(!demoMode)}
        style={{
          padding: '5px 14px', fontSize: 11, fontFamily: 'monospace', fontWeight: 700, cursor: 'pointer',
          border: `1px solid ${demoMode ? '#ff6b35' : 'rgba(0,212,255,0.3)'}`,
          background: demoMode ? 'rgba(255,107,53,0.14)' : 'rgba(0,212,255,0.07)',
          color: demoMode ? '#ff8855' : '#00d4ff', borderRadius: 3,
          opacity: demoMode && !blink ? 0.6 : 1, transition: 'opacity 0.3s',
        }}
      >{demoMode ? '■ СТОП' : '▶ ДЕМО'}</button>
    </div>
  )
}
