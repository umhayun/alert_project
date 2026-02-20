'use client'

import Header from 'component/Header'
import { useState, useEffect,  } from 'react'
import { DbAlertItem, RegionStat, YearStat } from 'utils/CommonData'
import { REGION_COLORS } from 'utils/SetCategoryColor'

const YEARS = ['2022', '2023', '2024', '2025', '2026']

function calcYearStats(items: DbAlertItem[]): YearStat[] {
  return YEARS.map((year) => {
    const yearItems = items.filter((d) => d.dataDate?.startsWith(year))
    const pm25 = yearItems.filter((d) => d.itemCode === 'PM25')
    const pm10 = yearItems.filter((d) => d.itemCode === 'PM10')

    const avg = (arr: DbAlertItem[]) => {
      const vals = arr
        .map((d) => parseFloat(d.issueInfos?.[0]?.issueVal ?? ''))
        .filter((v) => !isNaN(v))
      return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0
    }

    return {
      year,
      pm25Avg: avg(pm25),
      pm10Avg: avg(pm10),
      total: yearItems.length,
    }
  }).filter((s) => s.total > 0)
}

function calcRegionStats(items: DbAlertItem[]): RegionStat[] {
  const map: Record<string, number> = {}
  for (const item of items) {
    const r = item.districtName ?? '기타'
    map[r] = (map[r] ?? 0) + 1
  }
  return Object.entries(map)
    .sort((a, b) => b[1] - a[1])
    .map(([region, count], i) => ({
      region,
      count,
      color: REGION_COLORS[i % REGION_COLORS.length],
    }))
}

function BarChart({ stats }: { stats: YearStat[] }) {
  const maxVal = Math.max(...stats.flatMap((s) => [s.pm25Avg, s.pm10Avg]), 1)
  const [animated, setAnimated] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 100)
    return () => clearTimeout(t)
  }, [])

  if (stats.length === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94a3b8', fontSize: '13px' }}>
        데이터가 없습니다.
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '90%', gap: '16px' }}>
      <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#2563eb' }} />
          <span style={{ fontSize: '12px', color: '#64748b' }}>PM2.5 평균 (μg/m³)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#7c3aed' }} />
          <span style={{ fontSize: '12px', color: '#64748b' }}>PM10 평균 (μg/m³)</span>
        </div>
      </div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', gap: '12px', paddingBottom: '28px', position: 'relative' }}>
        {[0, 25, 50, 75, 100].map((v) => {
          const pct = (v / maxVal) * 100
          return (
            <div key={v} style={{
              position: 'absolute',
              left: 0, right: 0,
              bottom: `calc(28px + ${pct}% * (100% - 28px) / 100)`,
              borderTop: v === 0 ? '2px solid #e2e8f0' : '1px dashed #f1f5f9',
              display: 'flex', alignItems: 'center',
            }}>
              <span style={{ fontSize: '10px', color: '#cbd5e1', marginLeft: '2px', transform: 'translateY(-8px)' }}>{v}</span>
            </div>
          )
        })}

        {stats.map((s, i) => (
          <div key={s.year} style={{
            flex: 1, display: 'flex', flexDirection: 'column',
            alignItems: 'center', gap: '4px', height: '100%', justifyContent: 'flex-end',
          }}>
            <div style={{ display: 'flex', gap: '4px', alignItems: 'flex-end', width: '100%', justifyContent: 'center' }}>
              {/* PM2.5 막대 */}
              <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                {s.pm25Avg > 0 && (
                  <span style={{ fontSize: '10px', color: '#2563eb', fontWeight: 700, marginBottom: '3px' }}>{s.pm25Avg}</span>
                )}
                <div style={{
                  width: '100%', maxWidth: '28px',
                  height: animated ? `${(s.pm25Avg / maxVal) * 180}px` : '0px',
                  background: 'linear-gradient(180deg, #60a5fa, #2563eb)',
                  borderRadius: '4px 4px 0 0',
                  transition: `height 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) ${i * 0.08}s`,
                  minHeight: s.pm25Avg > 0 ? '4px' : '0',
                }} />
              </div>
              {/* PM10 막대 */}
              <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                {s.pm10Avg > 0 && (
                  <span style={{ fontSize: '10px', color: '#7c3aed', fontWeight: 700, marginBottom: '3px' }}>{s.pm10Avg}</span>
                )}
                <div style={{
                  width: '100%', maxWidth: '28px',
                  height: animated ? `${(s.pm10Avg / maxVal) * 180}px` : '0px',
                  background: 'linear-gradient(180deg, #a78bfa, #7c3aed)',
                  borderRadius: '4px 4px 0 0',
                  transition: `height 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) ${i * 0.08 + 0.04}s`,
                  minHeight: s.pm10Avg > 0 ? '4px' : '0',
                }} />
              </div>
            </div>
            <div style={{
              position: 'absolute', bottom: '4px',
              fontSize: '11px', color: '#64748b', fontWeight: 600,
              textAlign: 'center',
            }}>{s.year}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
        {stats.map((s) => (
          <div key={s.year} style={{
            fontSize: '11px', color: '#64748b',
            background: '#f8fafc', borderRadius: '6px',
            padding: '3px 10px', border: '1px solid #e2e8f0',
          }}>
            {s.year}년 <strong style={{ color: '#0f172a' }}>{s.total}</strong>건
          </div>
        ))}
      </div>
    </div>
  )
}

function DonutChart({ stats }: { stats: RegionStat[] }) {
  const [hovered, setHovered] = useState<string | null>(null)
  const total = stats.reduce((a, b) => a + b.count, 0)
  const size = 400
  const radius = 150
  const cx = size / 2
  const cy = size / 2
  const strokeWidth = 80

  if (stats.length === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94a3b8', fontSize: '13px' }}>
        데이터가 없습니다.
      </div>
    )
  }
  const circumference = 2 * Math.PI * radius
  let cumulative = 0
  const segments = stats.map((s) => {
    const pct = s.count / total
    const dashLength = pct * circumference
    const offset = circumference - cumulative * circumference
    cumulative += pct
    return { ...s, dashLength, offset, pct }
  })

  const hoveredStat = stats.find((s) => s.region === hovered)

  return (
    <div style={{ display: 'flex', gap: '24px', height: '100%', alignItems: 'center' }}>
      <div style={{ flexShrink: 0, position: 'relative' }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#f1f5f9" strokeWidth={strokeWidth} />
          {segments.map((seg) => (
            <circle
              key={seg.region}
              cx={cx} cy={cy} r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={hovered === seg.region ? strokeWidth + 4 : strokeWidth}
              strokeDasharray={`${seg.dashLength} ${circumference - seg.dashLength}`}
              strokeDashoffset={seg.offset}
              style={{ cursor: 'pointer', transition: 'stroke-width 0.2s' }}
              onMouseEnter={() => setHovered(seg.region)}
              onMouseLeave={() => setHovered(null)}
            />
          ))}
        </svg>
        <div style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center', pointerEvents: 'none',
        }}>
          {hoveredStat ? (
            <>
              <div style={{ fontSize: '18px', fontWeight: 800, color: hoveredStat.color }}>{hoveredStat.count}</div>
              <div style={{ fontSize: '10px', color: '#64748b' }}>{hoveredStat.region}</div>
            </>
          ) : (
            <>
              <div style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a' }}>{total}</div>
              <div style={{ fontSize: '10px', color: '#94a3b8' }}>전체</div>
            </>
          )}
        </div>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px', overflowY: 'auto', maxHeight: '260px' }}>
        {stats.map((s) => (
          <div
            key={s.region}
            onMouseEnter={() => setHovered(s.region)}
            onMouseLeave={() => setHovered(null)}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '5px 8px', borderRadius: '6px', cursor: 'pointer',
              background: hovered === s.region ? '#f0f9ff' : 'transparent',
              transition: 'background 0.15s',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: s.color, flexShrink: 0 }} />
              <span style={{ fontSize: '12px', color: '#374151', fontWeight: hovered === s.region ? 700 : 400 }}>{s.region}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '12px', color: '#0f172a', fontWeight: 700 }}>{s.count}건</span>
              <span style={{ fontSize: '11px', color: '#94a3b8', width: '36px', textAlign: 'right' }}>
                {((s.count / total) * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function StatsPage() {
  const [allItems, setAllItems] = useState<DbAlertItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    Promise.all(
      YEARS.map((year) =>
        fetch(`/api/dust-collect?year=${year}`)
          .then((r) => r.json())
          .then((d: { items: DbAlertItem[] }) => d.items ?? [])
      )
    )
      .then((results) => setAllItems(results.flat()))
      .catch(() => setError('데이터를 불러오지 못했습니다.'))
      .finally(() => setLoading(false))
  }, [])

  const yearStats   = calcYearStats(allItems)
  const regionStats = calcRegionStats(allItems)

  return (
    <div style={{

      padding: '28px',
    }}>
      <Header  title ='지역별 미세먼지 수치 통계'/>
      {error && (
        <div style={{ padding: '14px', background: '#fee2e2', borderRadius: '8px', color: '#b91c1c', fontSize: '13px', marginBottom: '16px' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', maxWidth: '1900px',height:'800px' ,width:'100%'}}>
        <section style={{
          background: '#fff', borderRadius: '12px',
          border: '1px solid #e2e8f0', padding: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
          minHeight: '380px',
        }}>
          <h2 style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', margin: '0 0 20px 0' }}>
            연도별 미세먼지 수치 통계
          </h2>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[120, 160, 100, 140].map((h, i) => (
                <div key={i} style={{
                  height: `${h}px`, borderRadius: '6px',
                  background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)',
                  backgroundSize: '200% 100%', animation: 'shimmer 1.2s infinite',
                }} />
              ))}
            </div>
          ) : (
            <BarChart stats={yearStats} />
          )}
        </section>
        <section style={{
          background: '#fff', borderRadius: '12px',
          border: '1px solid #e2e8f0', padding: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
          minHeight: '380px',
        }}>
          <h2 style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', margin: '0 0 20px 0' }}>
            시도별 경보 빈도수
          </h2>
          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '280px' }}>
              <div style={{
                width: '180px', height: '180px', borderRadius: '50%',
                background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)',
                backgroundSize: '200% 100%', animation: 'shimmer 1.2s infinite',
              }} />
            </div>
          ) : (
            <DonutChart stats={regionStats} />
          )}
        </section>
      </div>

      <style>{`
        @keyframes shimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  )
}