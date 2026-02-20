import { PrimaryButton } from "component/PrimaryButton"
import { SectionTitle } from "component/SectionTitle"
import { useState } from "react"
import { DbAlertItem, RawAlertItem } from "utils/CommonData"
import { formatItemCode } from "utils/CommonFunction"
import { getBadgeStyle, getItemColor } from "utils/SetCategoryColor"


export function SearchSection({ onResultClick }: { onResultClick: (item: RawAlertItem) => void }) {
  const [year, setYear] = useState('2026')
  const [district, setDistrict] = useState('전체')
  const [itemCode, setItemCode] = useState('ALL')
  const [results, setResults] = useState<RawAlertItem[]>([])
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const YEAR_OPTIONS = ['2026', '2025', '2024', '2023', '2022']
  const ITEM_OPTIONS = [
    { label: '전체', value: 'ALL' },
    { label: 'PM2.5', value: 'PM25' },
    { label: 'PM10', value: 'PM10' },
  ]
  const DISTRICT_OPTIONS = [
    '전체', '서울', '경기', '인천', '강원',
    '충북', '충남', '대전', '세종',
    '전북', '전남', '광주',
    '경북', '경남', '대구', '부산', '울산', '제주',
  ]
  const selectStyle: React.CSSProperties = {
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    background: '#f8fafc',
    fontSize: '13px',
    color: '#374151',
    cursor: 'pointer',
    outline: 'none',
  }
  const handleSearch = async () => {
    setLoading(true)
    setSearched(false)
    setError(null)
    try {
      const params = new URLSearchParams({ year })
      if (district !== '전체') params.set('district', district)
      if (itemCode !== 'ALL') params.set('itemCode', itemCode)

      const res = await fetch(`/api/dust-collect?${params}`)
      if (!res.ok) throw new Error('API 오류')
      const data: { total: number; items: DbAlertItem[] } = await res.json()

      const converted: RawAlertItem[] = (data.items ?? []).map((d) => ({
        sn:           String(d.sn),
        dataDate:     d.dataDate ?? '',
        districtName: d.districtName ?? '',
        moveName:     d.moveName ?? '',
        itemCode:     d.itemCode ?? '',
        issueGbn:     d.issueGbn ?? '',
        issueDate:    d.issueInfos?.[0]?.issueDate ?? '',
        issueTime:    d.issueInfos?.[0]?.issueTime ?? '',
        issueVal:     d.issueInfos?.[0]?.issueVal ?? '',
        clearDate:    d.clearInfos?.[0]?.clearDate ?? '',
        clearTime:    d.clearInfos?.[0]?.clearTime ?? '',
        clearVal:     d.clearInfos?.[0]?.clearVal ?? '',
      }))

      setResults(converted)
    } catch (e) {
      setError('데이터를 불러오지 못했습니다.')
      console.error(e)
    } finally {
      setSearched(true)
      setLoading(false)
    }
  }

  return (
    <section style={{
      height:'600px',
      background: '#fff', borderRadius: '12px',
      border: '1px solid #e2e8f0', padding: '20px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    }}>
      <SectionTitle num="③" title="검색" />
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
        <select value={year} onChange={(e) => setYear(e.target.value)} style={selectStyle}>
          {YEAR_OPTIONS.map((y) => <option key={y} value={y}>{y}년</option>)}
        </select>

        <select value={district} onChange={(e) => setDistrict(e.target.value)} style={selectStyle}>
          {DISTRICT_OPTIONS.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>

        <select value={itemCode} onChange={(e) => setItemCode(e.target.value)} style={selectStyle}>
          {ITEM_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>

        <PrimaryButton onClick={handleSearch}>검색</PrimaryButton>
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '20px', color: '#94a3b8', fontSize: '13px' }}>
          데이터 조회 중...
        </div>
      )}

      {error && (
        <div style={{ padding: '14px', background: '#fee2e2', borderRadius: '8px', color: '#b91c1c', fontSize: '13px' }}>
          {error}
        </div>
      )}

      {searched && !loading && !error && (
        results.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '24px', color: '#94a3b8', fontSize: '13px', background: '#f8fafc', borderRadius: '8px' }}>
            검색 결과가 없습니다.
          </div>
        ) : (
          <>
            <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '10px' }}>
              총 <strong style={{ color: '#0f172a' }}>{results.length}</strong>건
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight:'450px',minHeight:'300px',height:'100%', overflowY: 'scroll' }}>
              {results.map((r) => {
                const badge = getBadgeStyle(r.issueGbn)
                return (
                  <button
                    key={`${r.sn}-${r.issueDate}`}
                    onClick={() => onResultClick(r)}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '10px 14px', borderRadius: '8px',
                      border: '1px solid #e2e8f0', background: '#f8fafc',
                      cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s', width: '100%',
                    }}
                    onMouseOver={(e) => (e.currentTarget.style.background = '#f0f9ff')}
                    onMouseOut={(e) => (e.currentTarget.style.background = '#f8fafc')}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 700, fontSize: '13px', color: '#0f172a' }}>{r.districtName}</span>
                      <span style={{
                        fontSize: '11px', fontWeight: 700, padding: '2px 7px', borderRadius: '20px',
                        background: badge.bg, color: badge.text, border: `1px solid ${badge.border}`,
                      }}>{r.issueGbn}</span>
                      <span style={{ fontSize: '11px', color: getItemColor(r.itemCode), fontWeight: 600 }}>
                        {formatItemCode(r.itemCode)}
                      </span>
                      <span style={{ fontSize: '11px', color: '#374151' }}>{r.issueVal} μg/m³</span>
                    </div>
                    <span style={{ fontSize: '11px', color: '#94a3b8', flexShrink: 0 }}>{r.issueDate?.slice(0, 10)}</span>
                  </button>
                )
              })}
            </div>
          </>
        )
      )}

      {!searched && !loading && (
        <div style={{ textAlign: 'center', padding: '20px', color: '#cbd5e1', fontSize: '13px', background: '#f8fafc', borderRadius: '8px' }}>
          조건을 선택 후 검색하세요.
        </div>
      )}
    </section>
  )
}