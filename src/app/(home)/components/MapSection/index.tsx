import { MapPlaceholder } from "./MapPlaceholder";
import { SectionTitle } from "component/SectionTitle";

export function MapSection({ alertRegions }: { alertRegions: Set<string> }) {
  return (
    <section style={{
      background: '#fff', borderRadius: '12px',
      border: '1px solid #e2e8f0', padding: '20px',
      height: '90%', display: 'flex', flexDirection: 'column',
      boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    }}>
      <SectionTitle num="①" title="지역별 미세먼지 경보 지도" />
      <div style={{ flex: 1, minHeight: '320px' }}>
        <MapPlaceholder alertRegions={alertRegions} />
      </div>
    </section>
  )
}