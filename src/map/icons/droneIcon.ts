import type { DroneStatus, ChangeType } from '../../types'

export function droneIconSVG(status: DroneStatus): string {
  const color = status === 'patrolling' ? '#00d4ff'
    : status === 'returning' ? '#ffaa00'
    : status === 'charging' ? '#00ff88'
    : status === 'on_mission' ? '#ff6b35'
    : status === 'standby' ? '#8899aa'
    : '#444455'
  // Simple quadcopter shape: center circle + 4 arms + 4 rotor circles
  return `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
    <line x1="8" y1="8" x2="24" y2="24" stroke="${color}" stroke-width="1.5"/>
    <line x1="24" y1="8" x2="8" y2="24" stroke="${color}" stroke-width="1.5"/>
    <circle cx="8" cy="8" r="4" fill="none" stroke="${color}" stroke-width="1.5"/>
    <circle cx="24" cy="8" r="4" fill="none" stroke="${color}" stroke-width="1.5"/>
    <circle cx="8" cy="24" r="4" fill="none" stroke="${color}" stroke-width="1.5"/>
    <circle cx="24" cy="24" r="4" fill="none" stroke="${color}" stroke-width="1.5"/>
    <circle cx="16" cy="16" r="4" fill="${color}" opacity="0.9"/>
  </svg>`
}

export function dockIconSVG(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
    <rect x="2" y="2" width="20" height="20" rx="2" fill="none" stroke="#00d4ff" stroke-width="1.5" opacity="0.7"/>
    <line x1="12" y1="2" x2="12" y2="22" stroke="#00d4ff" stroke-width="1" opacity="0.5"/>
    <line x1="2" y1="12" x2="22" y2="12" stroke="#00d4ff" stroke-width="1" opacity="0.5"/>
    <circle cx="12" cy="12" r="3" fill="#00d4ff" opacity="0.6"/>
  </svg>`
}

export function changeIconSVG(type: ChangeType): string {
  if (type === 'new_building') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">
      <rect x="6" y="10" width="16" height="14" fill="none" stroke="#ff6b35" stroke-width="2"/>
      <polygon points="14,2 2,10 26,10" fill="none" stroke="#ff6b35" stroke-width="2"/>
      <rect x="11" y="16" width="6" height="8" fill="#ff6b35" opacity="0.3"/>
    </svg>`
  }
  if (type === 'contour_change') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">
      <polygon points="14,3 25,10 25,20 14,25 3,20 3,10" fill="none" stroke="#ffcc00" stroke-width="2" stroke-dasharray="4,2"/>
      <circle cx="14" cy="14" r="3" fill="#ffcc00" opacity="0.8"/>
    </svg>`
  }
  if (type === 'construction_site') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">
      <polygon points="14,2 26,24 2,24" fill="none" stroke="#ff6b35" stroke-width="2"/>
      <line x1="14" y1="10" x2="14" y2="17" stroke="#ff6b35" stroke-width="2.5"/>
      <circle cx="14" cy="21" r="1.5" fill="#ff6b35"/>
    </svg>`
  }
  // demolition
  return `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">
    <line x1="4" y1="4" x2="24" y2="24" stroke="#ff2244" stroke-width="2.5"/>
    <line x1="24" y1="4" x2="4" y2="24" stroke="#ff2244" stroke-width="2.5"/>
    <circle cx="14" cy="14" r="11" fill="none" stroke="#ff2244" stroke-width="1.5" opacity="0.6"/>
  </svg>`
}
