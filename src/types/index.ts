export type DroneModel = 'Matrice 5TD' | 'Matrice 400'
export type DockStatus = 'online' | 'offline' | 'maintenance'
export type DroneStatus = 'patrolling' | 'returning' | 'charging' | 'standby' | 'on_mission' | 'offline'
export type ChangeType = 'new_building' | 'contour_change' | 'construction_site' | 'demolition'
export type ChangeStatus = 'pending' | 'in_review' | 'confirmed' | 'rejected'
export type TaskStatus = 'pending' | 'in_review' | 'resolved'
export type Payload = 'Zenmuse P1' | 'Zenmuse L3' | 'Zenmuse H30T' | null

export interface DockStation { id: string; name: string; lon: number; lat: number; status: DockStatus; district: string }
export interface DroneUnit { id: string; model: DroneModel; status: DroneStatus; batteryPct: number; lon: number; lat: number; dockId: string | null; payload: Payload; missionId: string | null }
export interface ChangeEvent { id: string; type: ChangeType; lon: number; lat: number; address: string; district: string; confidence: number; detectedAt: string; status: ChangeStatus; droneId: string | null; taskId: string | null; area: number }
export interface Task { id: string; changeId: string; title: string; assignee: string; status: TaskStatus; createdAt: string; dueDate: string; comment: string }
export interface Region { id: string; name: string; nameRu: string; lon: number; lat: number; area: number; changeCount: number; droneCount: number; coveragePct: number }
