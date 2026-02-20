import React,{ useCallback, useState } from "react"
import { RawAlertItem,DbAlertItem } from 'utils/CommonData'
import { AlertCard } from "./CardSection"
import { SectionTitle } from "component/SectionTitle"
import { PrimaryButton } from "component/PrimaryButton"
import { SmallButton } from "component/SmallButton"
import { isActive } from "utils/CommonFunction"
import { DetailPanel } from "./Detail"

export function NearbyAlertSection({
  allData, loading, onSelect, selected,
}: {
  allData: RawAlertItem[]
  loading: boolean
  onSelect: (item: RawAlertItem) => void
  selected: RawAlertItem | null
}) {
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'locating' | 'done' | 'error'>('idle')
  const [userRegion, setUserRegion] = useState<string | null>(null)
  const [nearItems, setNearItems] = useState<RawAlertItem[]>([])

  const filterByRegion = useCallback((regionName: string) => {
    return allData.filter(
      (d) => isActive(d) && (d.districtName.includes(regionName) || d.moveName.includes(regionName))
    )
  }, [allData])

  const handleGetLocation = () => {
    if (!navigator.geolocation) { setGpsStatus('error'); return }
    setGpsStatus('locating')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        console.log('GPS 좌표:', pos.coords.latitude, pos.coords.longitude)
        setUserRegion('내 위치 주변')
        setNearItems(allData.filter(isActive).slice(0, 5))
        setGpsStatus('done')
      },
      () => setGpsStatus('error')
    )
  }

  const handleRegionSelect = (region: string) => {
    setUserRegion(region)
    const matched = filterByRegion(region)
    setNearItems(matched.length > 0 ? matched : allData.filter(isActive).slice(0, 3))
    setGpsStatus('done')
  }

  const handleReset = () => {
    setGpsStatus('idle')
    setNearItems([])
    setUserRegion(null)
  }

  const QUICK_REGIONS = ['서울', '경기', '대전', '부산', '광주', '대구']

  return (
    <section style={{
      height:'90%',
      background: '#fff', borderRadius: '12px',
      border: '1px solid #e2e8f0', padding: '20px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    }}>
      <SectionTitle num="②" title="내 위치 지역 경보" />

      {(gpsStatus === 'idle' || gpsStatus === 'error') && (
        <div style={{ marginBottom: '14px' }}>
          <PrimaryButton onClick={handleGetLocation}>내 위치로 조회</PrimaryButton>
          {gpsStatus === 'error' && (
            <div style={{ fontSize: '12px', color: '#ef4444', marginTop: '8px', marginBottom: '8px' }}>
              GPS를 사용할 수 없습니다. 지역을 직접 선택하세요.
            </div>
          )}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '10px' }}>
            {QUICK_REGIONS.map((r) => (
              <SmallButton key={r} onClick={() => handleRegionSelect(r)}>{r}</SmallButton>
            ))}
          </div>
        </div>
      )}

      {gpsStatus === 'locating' && (
        <div style={{ color: '#64748b', fontSize: '13px', padding: '12px 0' }}>위치 확인 중...</div>
      )}

      {gpsStatus === 'done' && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <span style={{ fontSize: '13px', color: '#64748b' }}>{userRegion} 경보 현황</span>
          <button onClick={handleReset} style={{ fontSize: '11px', color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer' }}>
            다시 선택
          </button>
        </div>
      )}

      {loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {[0, 1].map((i) => (
            <div key={i} style={{
              height: '60px', borderRadius: '8px',
              background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)',
              backgroundSize: '200% 100%', animation: 'shimmer 1.2s infinite',
            }} />
          ))}
        </div>
      )}

      {!loading && gpsStatus === 'done' && (
        nearItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '28px', color: '#94a3b8', fontSize: '13px', background: '#f8fafc', borderRadius: '8px' }}>
            현재 발령 중인 경보가 없습니다.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {nearItems.map((item) => (
              <AlertCard
                key={`${item.sn}-${item.issueDate}`}
                item={item}
                selected={selected?.sn === item.sn}
                onClick={() => onSelect(item)}
              />
            ))}
          </div>
        )
      )}

      {selected && <DetailPanel item={selected} />}
    </section>
  )
}