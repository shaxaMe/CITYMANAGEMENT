import { useMemo, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useCityStore } from '../../store/useCityStore'
import { TaskCard } from '../widgets/TaskCard'
import type { TaskStatus } from '../../types'

type Filter = 'all' | TaskStatus

export function SidebarRight() {
  const [filter, setFilter] = useState<Filter>('all')
  const tasks = useCityStore(useShallow(s => s.tasks))

  const allTasks = useMemo(() => Object.values(tasks), [tasks])
  const pendingCount = useMemo(() => allTasks.filter(t => t.status === 'pending').length, [allTasks])

  const filteredTasks = useMemo(() => {
    if (filter === 'all') return allTasks
    return allTasks.filter(t => t.status === filter)
  }, [allTasks, filter])

  const filters: Array<{ id: Filter; label: string }> = [
    { id: 'all', label: 'ВСЕ' },
    { id: 'pending', label: 'ОЖИДАЕТ' },
    { id: 'in_review', label: 'РАССМ.' },
    { id: 'resolved', label: 'РЕШЕНО' },
  ]

  return (
    <div style={{
      position: 'fixed',
      right: 0,
      top: 50,
      width: 280,
      height: 'calc(100vh - 50px)',
      zIndex: 50,
      background: 'rgba(6,11,20,0.92)',
      borderLeft: '1px solid rgba(0,212,255,0.1)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '10px 12px',
        borderBottom: '1px solid rgba(0,212,255,0.1)',
        flexShrink: 0,
      }}>
        <span style={{ color: '#c8dcf0', fontSize: 12, letterSpacing: '0.12em', fontFamily: 'Courier New, monospace', flex: 1 }}>
          ЗАДАНИЯ
        </span>
        {pendingCount > 0 && (
          <span style={{
            background: '#ffcc00',
            color: '#060b14',
            fontSize: 11,
            fontWeight: 'bold',
            borderRadius: 2,
            padding: '1px 5px',
          }}>
            {pendingCount}
          </span>
        )}
      </div>

      {/* Filters */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid rgba(0,212,255,0.1)',
        flexShrink: 0,
      }}>
        {filters.map(f => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            style={{
              flex: 1,
              background: 'none',
              border: 'none',
              borderBottom: filter === f.id ? '2px solid #00d4ff' : '2px solid transparent',
              color: filter === f.id ? '#00d4ff' : 'rgba(200,220,240,0.35)',
              fontSize: 11,
              letterSpacing: '0.08em',
              padding: '7px 2px',
              cursor: 'pointer',
              fontFamily: 'Courier New, monospace',
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Task list */}
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        {filteredTasks.length === 0 ? (
          <div style={{ color: 'rgba(200,220,240,0.25)', fontSize: 11, padding: 16, textAlign: 'center' }}>
            НЕТ ЗАДАНИЙ
          </div>
        ) : (
          filteredTasks.map(task => (
            <TaskCard key={task.id} task={task} />
          ))
        )}
      </div>
    </div>
  )
}
