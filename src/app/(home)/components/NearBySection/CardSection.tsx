import { RawAlertItem } from 'utils/CommonData'
import { formatItemCode } from 'utils/CommonFunction'
import { getBadgeStyle, getItemColor } from 'utils/SetCategoryColor'

export function AlertCard({
  item, selected, onClick,
}: {
  item: RawAlertItem
  selected: boolean
  onClick: () => void
}) {
    
  const badge = getBadgeStyle(item.issueGbn)
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '13px 16px', borderRadius: '10px', width: '100%',
        border: selected ? '2px solid #0ea5e9' : '1px solid #e2e8f0',
        background: selected ? '#f0f9ff' : '#f8fafc',
        cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s',
      }}
    >
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
          <span style={{ fontWeight: 700, fontSize: '14px', color: '#0f172a' }}>{item.districtName}</span>
          <span style={{
            fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '20px',
            background: badge.bg, color: badge.text, border: `1px solid ${badge.border}`,
          }}>{item.issueGbn}</span>
          <span style={{ fontSize: '11px', color: '#94a3b8' }}>{item.moveName}</span>
        </div>
        <div style={{ fontSize: '12px', color: '#64748b' }}>
          <span style={{ fontWeight: 600, color: getItemColor(item.itemCode), marginRight: '4px' }}>
            {formatItemCode(item.itemCode)}
          </span>
          발령 {item.issueVal}μg/m³ · {item.issueDate} {item.issueTime}
        </div>
      </div>
      <span style={{ fontSize: '11px', color: '#cbd5e1', flexShrink: 0 }}>상세</span>
    </button>
  )
}
