import { MapScene } from './map/MapScene'
import { DroneLayer } from './map/layers/DroneLayer'
import { ChangeLayer } from './map/layers/ChangeLayer'
import { ZoneLayer } from './map/layers/ZoneLayer'
import { BuildingLayer } from './map/layers/BuildingLayer'
import { InfraLayer } from './map/layers/InfraLayer'
import { AirCorridorLayer } from './map/layers/AirCorridorLayer'
import { HeaderBar } from './ui/panels/HeaderBar'
import { SidebarLeft } from './ui/panels/SidebarLeft'
import { SidebarRight } from './ui/panels/SidebarRight'
import { MapControls } from './ui/controls/MapControls'
import { ComparisonScreen } from './ui/screens/ComparisonScreen'
import { JournalScreen } from './ui/screens/JournalScreen'
import { AirTaxiScreen } from './ui/screens/AirTaxiScreen'
import { useMap } from './map/MapContext'
import { DemoHUD } from './ui/panels/DemoHUD'
import { ScanPulseLayer } from './map/layers/ScanPulseLayer'

function MapChildren() {
  const map = useMap()
  if (!map) return null
  return (
    <>
      <DroneLayer map={map} />
      <ChangeLayer map={map} />
      <ZoneLayer map={map} />
      <BuildingLayer map={map} />
      <InfraLayer map={map} />
      <AirCorridorLayer map={map} />
      <ScanPulseLayer map={map} />
    </>
  )
}

export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', background: '#060b14' }}>
      <HeaderBar />
      <MapScene>
        <MapChildren />
      </MapScene>
      <SidebarLeft />
      <SidebarRight />
      <MapControls />
      <ComparisonScreen />
      <JournalScreen />
      <AirTaxiScreen />
      <DemoHUD />
    </div>
  )
}
