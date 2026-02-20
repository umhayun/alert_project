'use client'

import { useState, useEffect } from 'react'
import { RawAlertItem } from 'utils/CommonData'
import { MapSection } from './components/MapSection'
import Header from 'component/Header'
import { NearbyAlertSection } from './components/NearBySection'
import { isActive } from 'utils/CommonFunction'
import { SearchSection } from './components/SearchSection'

export default function MainPage() {
  const [allData, setAllData] = useState<RawAlertItem[]>([])
  const [globalLoading, setGlobalLoading] = useState(true)
  const [selectedAlert, setSelectedAlert] = useState<RawAlertItem | null>(null)

useEffect(() => {
  const currentYear = new Date().getFullYear().toString()
  const load = () => {
    fetch(`/api/dust-alert?year=${currentYear}&pageNo=1&numOfRows=50`)
      .then((r) => r.json())
      .then((data: { items: RawAlertItem[] }) => setAllData(data.items ?? []))
      .catch(console.error)
      .finally(() => setGlobalLoading(false))
  }
  load()

  const interval = setInterval(load, 5 * 60 * 1000)
  return () => clearInterval(interval)
}, [])

  const alertRegions = new Set(allData.filter(isActive).map((d) => d.districtName))

  return (
    <div style={{

      padding: '28px',
    }}>
      <Header  title ='미세먼지 경보 시스템'/>
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 2fr',
        gridTemplateRows: 'auto auto',
        gap: '30px',
        height:'700px',
        maxWidth: '1900px',
      }}>
        <div style={{ gridRow: '1 / 3' }}>
          <MapSection alertRegions={alertRegions} />
        </div>
        <div>
          <NearbyAlertSection
            allData={allData}
            loading={globalLoading}
            onSelect={setSelectedAlert}
            selected={selectedAlert}
          />
        </div>
        <div>
          <SearchSection onResultClick={setSelectedAlert} />
        </div>
      </div>
    </div>
  )
}