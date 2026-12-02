import { create } from 'zustand'
import type { DockStation, DroneUnit, ChangeEvent, Task, Region } from '../types'
import type { Shot } from '../map/hooks/useCinematicTour'

interface CityState {
  docks: Record<string, DockStation>
  drones: Record<string, DroneUnit>
  changes: Record<string, ChangeEvent>
  tasks: Record<string, Task>
  regions: Region[]
  selectedChangeId: string | null
  mapStyle: 'dark' | 'satellite'
  mapIs3D: boolean
  demoMode: boolean
  activeScreen: 'map' | 'comparison' | 'journal' | 'airtaxi'
  setSelectedChangeId: (id: string | null) => void
  setMapStyle: (s: 'dark' | 'satellite') => void
  setMapIs3D: (v: boolean) => void
  setDemoMode: (v: boolean) => void
  setActiveScreen: (s: 'map' | 'comparison' | 'journal' | 'airtaxi') => void
  setDronePosition: (id: string, lon: number, lat: number) => void
  currentDemoShot: Shot | null
  setCurrentDemoShot: (shot: Shot | null) => void
  visitedScanTargets: Set<number>
  addVisitedScanTarget: (idx: number) => void
  resetVisitedScanTargets: () => void
}

const DOCKS: Record<string, DockStation> = {
  'dock-y1': { id: 'dock-y1', name: 'Yunusabad-1', lon: 69.283, lat: 41.337, status: 'online', district: 'Yunusabad' },
  'dock-y2': { id: 'dock-y2', name: 'Yunusabad-2', lon: 69.296, lat: 41.329, status: 'online', district: 'Yunusabad' },
  'dock-y3': { id: 'dock-y3', name: 'Yunusabad-3', lon: 69.271, lat: 41.342, status: 'online', district: 'Yunusabad' },
  'dock-c1': { id: 'dock-c1', name: 'Chilonzor-1', lon: 69.198, lat: 41.293, status: 'online', district: 'Chilonzor' },
  'dock-c2': { id: 'dock-c2', name: 'Chilonzor-2', lon: 69.212, lat: 41.282, status: 'online', district: 'Chilonzor' },
  'dock-c3': { id: 'dock-c3', name: 'Chilonzor-3', lon: 69.187, lat: 41.301, status: 'maintenance', district: 'Chilonzor' },
  'dock-m1': { id: 'dock-m1', name: 'Mirobod-1', lon: 69.258, lat: 41.296, status: 'online', district: 'Mirobod' },
  'dock-m2': { id: 'dock-m2', name: 'Mirobod-2', lon: 69.271, lat: 41.288, status: 'online', district: 'Mirobod' },
  'dock-m3': { id: 'dock-m3', name: 'Mirobod-3', lon: 69.244, lat: 41.302, status: 'online', district: 'Mirobod' },
  'dock-s1': { id: 'dock-s1', name: 'Shayxontohur-1', lon: 69.234, lat: 41.325, status: 'online', district: 'Shayxontohur' },
  'dock-s2': { id: 'dock-s2', name: 'Shayxontohur-2', lon: 69.248, lat: 41.318, status: 'online', district: 'Shayxontohur' },
  'dock-s3': { id: 'dock-s3', name: 'Shayxontohur-3', lon: 69.221, lat: 41.331, status: 'offline', district: 'Shayxontohur' },
  'dock-k1': { id: 'dock-k1', name: 'Yakkasaroy-1', lon: 69.258, lat: 41.272, status: 'online', district: 'Yakkasaroy' },
  'dock-k2': { id: 'dock-k2', name: 'Yakkasaroy-2', lon: 69.272, lat: 41.264, status: 'online', district: 'Yakkasaroy' },
  'dock-k3': { id: 'dock-k3', name: 'Yakkasaroy-3', lon: 69.244, lat: 41.279, status: 'online', district: 'Yakkasaroy' },
}

const DRONES: Record<string, DroneUnit> = {
  // M5TD patrolling near Yunusabad
  'm5-01': { id: 'm5-01', model: 'Matrice 5TD', status: 'patrolling', batteryPct: 85, lon: 69.280, lat: 41.340, dockId: 'dock-y1', payload: null, missionId: null },
  'm5-02': { id: 'm5-02', model: 'Matrice 5TD', status: 'patrolling', batteryPct: 78, lon: 69.292, lat: 41.332, dockId: 'dock-y2', payload: null, missionId: null },
  'm5-03': { id: 'm5-03', model: 'Matrice 5TD', status: 'patrolling', batteryPct: 72, lon: 69.268, lat: 41.345, dockId: 'dock-y3', payload: null, missionId: null },
  'm5-04': { id: 'm5-04', model: 'Matrice 5TD', status: 'patrolling', batteryPct: 68, lon: 69.286, lat: 41.335, dockId: 'dock-y1', payload: null, missionId: null },
  'm5-05': { id: 'm5-05', model: 'Matrice 5TD', status: 'patrolling', batteryPct: 65, lon: 69.275, lat: 41.328, dockId: 'dock-y2', payload: null, missionId: null },
  // M5TD patrolling near Chilonzor/Mirobod
  'm5-06': { id: 'm5-06', model: 'Matrice 5TD', status: 'patrolling', batteryPct: 75, lon: 69.195, lat: 41.296, dockId: 'dock-c1', payload: null, missionId: null },
  'm5-07': { id: 'm5-07', model: 'Matrice 5TD', status: 'patrolling', batteryPct: 60, lon: 69.209, lat: 41.285, dockId: 'dock-c2', payload: null, missionId: null },
  'm5-08': { id: 'm5-08', model: 'Matrice 5TD', status: 'patrolling', batteryPct: 55, lon: 69.185, lat: 41.304, dockId: 'dock-c3', payload: null, missionId: null },
  'm5-09': { id: 'm5-09', model: 'Matrice 5TD', status: 'patrolling', batteryPct: 78, lon: 69.255, lat: 41.299, dockId: 'dock-m1', payload: null, missionId: null },
  'm5-10': { id: 'm5-10', model: 'Matrice 5TD', status: 'patrolling', batteryPct: 48, lon: 69.268, lat: 41.291, dockId: 'dock-m2', payload: null, missionId: null },
  // M5TD returning
  'm5-11': { id: 'm5-11', model: 'Matrice 5TD', status: 'returning', batteryPct: 32, lon: 69.242, lat: 41.305, dockId: 'dock-m3', payload: null, missionId: null },
  'm5-12': { id: 'm5-12', model: 'Matrice 5TD', status: 'returning', batteryPct: 28, lon: 69.231, lat: 41.328, dockId: 'dock-s1', payload: null, missionId: null },
  'm5-13': { id: 'm5-13', model: 'Matrice 5TD', status: 'returning', batteryPct: 22, lon: 69.246, lat: 41.321, dockId: 'dock-s2', payload: null, missionId: null },
  'm5-14': { id: 'm5-14', model: 'Matrice 5TD', status: 'returning', batteryPct: 20, lon: 69.218, lat: 41.333, dockId: 'dock-s3', payload: null, missionId: null },
  // M5TD charging
  'm5-15': { id: 'm5-15', model: 'Matrice 5TD', status: 'charging', batteryPct: 25, lon: 69.258, lat: 41.272, dockId: 'dock-k1', payload: null, missionId: null },
  'm5-16': { id: 'm5-16', model: 'Matrice 5TD', status: 'charging', batteryPct: 15, lon: 69.272, lat: 41.264, dockId: 'dock-k2', payload: null, missionId: null },
  'm5-17': { id: 'm5-17', model: 'Matrice 5TD', status: 'charging', batteryPct: 10, lon: 69.244, lat: 41.279, dockId: 'dock-k3', payload: null, missionId: null },
  // Matrice 400
  'm4-01': { id: 'm4-01', model: 'Matrice 400', status: 'on_mission', batteryPct: 72, lon: 69.285, lat: 41.335, dockId: 'dock-y1', payload: 'Zenmuse P1', missionId: 'mission-01' },
  'm4-02': { id: 'm4-02', model: 'Matrice 400', status: 'on_mission', batteryPct: 65, lon: 69.201, lat: 41.291, dockId: 'dock-c1', payload: 'Zenmuse L3', missionId: 'mission-02' },
  'm4-03': { id: 'm4-03', model: 'Matrice 400', status: 'standby', batteryPct: 100, lon: 69.258, lat: 41.296, dockId: 'dock-m1', payload: null, missionId: null },
  'm4-04': { id: 'm4-04', model: 'Matrice 400', status: 'standby', batteryPct: 100, lon: 69.234, lat: 41.325, dockId: 'dock-s1', payload: null, missionId: null },
  'm4-05': { id: 'm4-05', model: 'Matrice 400', status: 'standby', batteryPct: 98, lon: 69.272, lat: 41.264, dockId: 'dock-k2', payload: null, missionId: null },
}

const CHANGES: Record<string, ChangeEvent> = {
  'ch-01': { id: 'ch-01', type: 'new_building', lon: 69.288, lat: 41.332, address: 'ул. Амира Темура 45', district: 'Yunusabad', confidence: 94, detectedAt: '2026-11-15T09:30:00Z', status: 'pending', droneId: 'm5-01', taskId: 'task-01', area: 320 },
  'ch-02': { id: 'ch-02', type: 'contour_change', lon: 69.204, lat: 41.288, address: 'пр. Бунёдкор 12', district: 'Chilonzor', confidence: 87, detectedAt: '2026-11-14T14:15:00Z', status: 'in_review', droneId: 'm5-06', taskId: 'task-02', area: 180 },
  'ch-03': { id: 'ch-03', type: 'construction_site', lon: 69.265, lat: 41.298, address: 'ул. Навои 78', district: 'Mirobod', confidence: 91, detectedAt: '2026-11-13T08:00:00Z', status: 'confirmed', droneId: 'm5-09', taskId: 'task-03', area: 850 },
  'ch-04': { id: 'ch-04', type: 'new_building', lon: 69.239, lat: 41.321, address: 'ул. Мустакиллик 33', district: 'Shayxontohur', confidence: 89, detectedAt: '2026-11-16T11:00:00Z', status: 'pending', droneId: null, taskId: 'task-04', area: 445 },
  'ch-05': { id: 'ch-05', type: 'contour_change', lon: 69.262, lat: 41.269, address: 'ул. Чилонзор 5', district: 'Yakkasaroy', confidence: 76, detectedAt: '2026-11-12T16:30:00Z', status: 'rejected', droneId: null, taskId: null, area: 95 },
  'ch-06': { id: 'ch-06', type: 'demolition', lon: 69.195, lat: 41.303, address: 'ул. Кичик Халка 8', district: 'Chilonzor', confidence: 83, detectedAt: '2026-11-17T10:00:00Z', status: 'pending', droneId: null, taskId: 'task-05', area: 210 },
  'ch-07': { id: 'ch-07', type: 'construction_site', lon: 69.251, lat: 41.326, address: 'ул. Шахрисабз 17', district: 'Shayxontohur', confidence: 96, detectedAt: '2026-11-11T07:30:00Z', status: 'confirmed', droneId: 'm5-13', taskId: 'task-06', area: 1200 },
  'ch-08': { id: 'ch-08', type: 'new_building', lon: 69.278, lat: 41.295, address: 'пр. Юнусабод 22', district: 'Mirobod', confidence: 72, detectedAt: '2026-11-18T15:00:00Z', status: 'pending', droneId: null, taskId: null, area: 380 },
  'ch-09': { id: 'ch-09', type: 'contour_change', lon: 69.237, lat: 41.280, address: 'ул. Яккасарой 11', district: 'Yakkasaroy', confidence: 81, detectedAt: '2026-11-10T09:00:00Z', status: 'in_review', droneId: 'm4-02', taskId: 'task-07', area: 155 },
  'ch-10': { id: 'ch-10', type: 'new_building', lon: 69.300, lat: 41.338, address: 'ул. Тошкент 55', district: 'Yunusabad', confidence: 90, detectedAt: '2026-11-19T12:30:00Z', status: 'pending', droneId: null, taskId: 'task-08', area: 505 },
  'ch-11': { id: 'ch-11', type: 'demolition', lon: 69.270, lat: 41.313, address: 'ул. Алмазар 3', district: 'Shayxontohur', confidence: 79, detectedAt: '2026-11-09T14:00:00Z', status: 'confirmed', droneId: null, taskId: null, area: 290 },
  'ch-12': { id: 'ch-12', type: 'construction_site', lon: 69.220, lat: 41.270, address: 'пр. Сергели 44', district: 'Yakkasaroy', confidence: 88, detectedAt: '2026-11-20T08:45:00Z', status: 'in_review', droneId: 'm4-01', taskId: null, area: 760 },
}

const TASKS: Record<string, Task> = {
  'task-01': { id: 'task-01', changeId: 'ch-01', title: 'Проверка: новое здание ул. Амира Темура', assignee: 'Ш. Каримов', status: 'pending', createdAt: '2026-11-15T10:00:00Z', dueDate: '2026-12-20', comment: 'Необходима выездная проверка' },
  'task-02': { id: 'task-02', changeId: 'ch-02', title: 'Выезд на объект: пр. Бунёдкор', assignee: 'А. Юсупов', status: 'in_review', createdAt: '2026-11-14T15:00:00Z', dueDate: '2026-12-15', comment: 'Документы на проверке' },
  'task-03': { id: 'task-03', changeId: 'ch-03', title: 'Инспекция стройплощадки ул. Навои', assignee: 'М. Рахимов', status: 'resolved', createdAt: '2026-11-13T09:00:00Z', dueDate: '2026-12-10', comment: 'Инспекция проведена, нарушений нет' },
  'task-04': { id: 'task-04', changeId: 'ch-04', title: 'Новое здание: ул. Мустакиллик 33', assignee: 'Д. Хасанов', status: 'pending', createdAt: '2026-11-16T12:00:00Z', dueDate: '2026-12-18', comment: 'Ожидает назначения инспектора' },
  'task-05': { id: 'task-05', changeId: 'ch-06', title: 'Снос: ул. Кичик Халка 8', assignee: 'С. Мирзаев', status: 'pending', createdAt: '2026-11-17T11:00:00Z', dueDate: '2026-12-22', comment: 'Проверить наличие разрешения' },
  'task-06': { id: 'task-06', changeId: 'ch-07', title: 'Инспекция: ул. Шахрисабз 17', assignee: 'М. Рахимов', status: 'in_review', createdAt: '2026-11-11T08:30:00Z', dueDate: '2026-12-08', comment: 'Акт на рассмотрении' },
  'task-07': { id: 'task-07', changeId: 'ch-09', title: 'Изменение контура: ул. Яккасарой 11', assignee: 'А. Юсупов', status: 'in_review', createdAt: '2026-11-10T10:00:00Z', dueDate: '2026-12-12', comment: 'Запрошены доп. материалы' },
  'task-08': { id: 'task-08', changeId: 'ch-10', title: 'Новое здание: ул. Тошкент 55', assignee: 'Ш. Каримов', status: 'pending', createdAt: '2026-11-19T13:00:00Z', dueDate: '2026-12-25', comment: '' },
}

const REGIONS: Region[] = [
  { id: 'yunusabad', name: 'Yunusabad', nameRu: 'Юнусабад', lon: 69.285, lat: 41.335, area: 42.5, changeCount: 4, droneCount: 6, coveragePct: 88 },
  { id: 'chilonzor', name: 'Chilonzor', nameRu: 'Чилонзор', lon: 69.200, lat: 41.290, area: 38.2, changeCount: 3, droneCount: 5, coveragePct: 75 },
  { id: 'mirobod', name: 'Mirobod', nameRu: 'Мирабад', lon: 69.265, lat: 41.295, area: 24.8, changeCount: 3, droneCount: 4, coveragePct: 82 },
  { id: 'shayxontohur', name: 'Shayxontohur', nameRu: 'Шайхантаур', lon: 69.238, lat: 41.325, area: 31.6, changeCount: 2, droneCount: 3, coveragePct: 91 },
  { id: 'yakkasaroy', name: 'Yakkasaroy', nameRu: 'Яккасарай', lon: 69.265, lat: 41.272, area: 19.3, changeCount: 2, droneCount: 4, coveragePct: 69 },
]

export const useCityStore = create<CityState>((set) => ({
  docks: DOCKS,
  drones: DRONES,
  changes: CHANGES,
  tasks: TASKS,
  regions: REGIONS,
  selectedChangeId: null,
  mapStyle: 'dark',
  mapIs3D: false,
  demoMode: false,
  activeScreen: 'map',
  setSelectedChangeId: (id) => set({ selectedChangeId: id }),
  setMapStyle: (s) => set({ mapStyle: s }),
  setMapIs3D: (v) => set({ mapIs3D: v }),
  setDemoMode: (v) => set({ demoMode: v }),
  setActiveScreen: (s) => set({ activeScreen: s }),
  setDronePosition: (id, lon, lat) =>
    set((state) => ({
      drones: {
        ...state.drones,
        [id]: { ...state.drones[id], lon, lat },
      },
    })),
  currentDemoShot: null,
  setCurrentDemoShot: (shot) => set({ currentDemoShot: shot }),
  visitedScanTargets: new Set<number>(),
  addVisitedScanTarget: (idx) => set((s) => ({ visitedScanTargets: new Set(s.visitedScanTargets).add(idx) })),
  resetVisitedScanTargets: () => set({ visitedScanTargets: new Set<number>() }),
}))
