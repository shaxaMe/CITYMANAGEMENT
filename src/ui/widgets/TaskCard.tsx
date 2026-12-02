import type { Task } from '../../types'

const STATUS_COLOR: Record<string, string> = {
  pending: '#ff6b35',
  in_review: '#ffcc00',
  resolved: '#00ff88',
}

const STATUS_LABEL: Record<string, string> = {
  pending: 'ОЖИДАЕТ',
  in_review: 'НА РАССМОТРЕНИИ',
  resolved: 'РЕШЕНО',
}

const STEPS: Array<'pending' | 'in_review' | 'resolved'> = ['pending', 'in_review', 'resolved']

interface Props {
  task: Task
}

export function TaskCard({ task }: Props) {
  const dueDate = new Date(task.dueDate).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' })
  const stepIdx = STEPS.indexOf(task.status)

  return (
    <div style={{
      padding: '10px 12px',
      borderBottom: '1px solid rgba(255,255,255,0.05)',
    }}>
      {/* Title */}
      <div style={{
        color: '#c8dcf0',
        fontSize: 12,
        fontFamily: 'Courier New, monospace',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        marginBottom: 4,
      }}>
        {task.title}
      </div>
      {/* Assignee + due date */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
        <span style={{ color: 'rgba(200,220,240,0.5)', fontSize: 11 }}>{task.assignee}</span>
        <span style={{ color: 'rgba(200,220,240,0.35)', fontSize: 11 }}>до {dueDate}</span>
      </div>
      {/* Lifecycle steps */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        {STEPS.map((step, i) => {
          const isActive = task.status === step
          const isPast = stepIdx > i
          const color = isActive
            ? STATUS_COLOR[step]
            : isPast
            ? 'rgba(0,255,136,0.4)'
            : 'rgba(200,220,240,0.2)'
          return (
            <div key={step} style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              {i > 0 && <div style={{ width: 8, height: 1, background: 'rgba(200,220,240,0.12)' }} />}
              <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <span style={{ color, fontSize: 11 }}>{isActive ? '●' : '○'}</span>
                <span style={{ color, fontSize: 11, letterSpacing: '0.04em' }}>{STATUS_LABEL[step]}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
