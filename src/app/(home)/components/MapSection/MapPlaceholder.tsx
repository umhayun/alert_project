const REGION_COORDS: Record<string, { x: number; y: number }> = {
  서울: { x: 47, y: 27 }, 경기: { x: 43, y: 33 }, 인천: { x: 35, y: 31 },
  강원: { x: 63, y: 24 }, 충북: { x: 53, y: 44 }, 충남: { x: 38, y: 49 },
  대전: { x: 48, y: 52 }, 세종: { x: 45, y: 50 }, 전북: { x: 41, y: 60 },
  전남: { x: 38, y: 72 }, 광주: { x: 40, y: 68 }, 경북: { x: 65, y: 47 },
  경남: { x: 59, y: 65 }, 대구: { x: 62, y: 56 }, 부산: { x: 68, y: 70 },
  울산: { x: 70, y: 63 }, 제주: { x: 43, y: 88 },
}

export function MapPlaceholder({ alertRegions }: { alertRegions: Set<string> }) {
  const regions = Object.entries(REGION_COORDS).map(([name, pos]) => ({
    name, ...pos, alert: alertRegions.has(name),
  }))

  return (
    <div style={{
      width: '100%', height: '100%', borderRadius: '8px',
      background: 'linear-gradient(160deg, #e0f2fe 0%, #bae6fd 40%, #e0f2fe 100%)',
      position: 'relative', overflow: 'hidden',
    }}>
      <svg width="100%" height="100%" style={{ position: 'absolute', top: 0, left: 0, opacity: 0.12 }}>
        <defs>
          <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
            <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#0369a1" strokeWidth="0.5"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>
      <svg viewBox="0 0 100 100" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
        <ellipse cx="50" cy="50" rx="22" ry="38" fill="#dbeafe" stroke="#93c5fd" strokeWidth="0.5" opacity="0.6"/>
      </svg>

      {regions.map((r) => (
        <div key={r.name} style={{
          position: 'absolute', left: `${r.x}%`, top: `${r.y}%`,
          transform: 'translate(-50%, -50%)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px',
        }}>
          <div style={{
            width: r.alert ? '14px' : '9px',
            height: r.alert ? '14px' : '9px',
            borderRadius: '50%',
            background: r.alert ? '#ef4444' : '#93c5fd',
            border: `2px solid ${r.alert ? '#b91c1c' : '#3b82f6'}`,
            animation: r.alert ? 'mapPulse 1.5s infinite' : 'none',
          }} />
          <span style={{
            fontSize: '9px', fontWeight: 600,
            color: r.alert ? '#b91c1c' : '#1e40af',
            background: 'rgba(255,255,255,0.85)',
            padding: '1px 4px', borderRadius: '3px', whiteSpace: 'nowrap',
          }}>{r.name}</span>
        </div>
      ))}

      <div style={{
        position: 'absolute', bottom: '12px', right: '12px',
        background: 'rgba(255,255,255,0.95)', borderRadius: '8px',
        padding: '8px 12px', fontSize: '11px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
        display: 'flex', flexDirection: 'column', gap: '5px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444', border: '2px solid #b91c1c' }}/>
          <span style={{ color: '#374151' }}>경보 발령 중</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: '9px', height: '9px', borderRadius: '50%', background: '#93c5fd', border: '2px solid #3b82f6' }}/>
          <span style={{ color: '#374151' }}>정상</span>
        </div>
      </div>


      <style>{`
        @keyframes mapPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.4); }
          50% { box-shadow: 0 0 0 7px rgba(239,68,68,0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-4px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  )
}