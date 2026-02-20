import { RawAlertItem,DbAlertItem } from 'utils/CommonData'
import { formatItemCode } from 'utils/CommonFunction'

export function DetailPanel({ item }: { item: RawAlertItem }) {
  return (
    <div style={{
      marginTop: '12px', padding: '14px 16px',
      background: '#f0f9ff', borderRadius: '10px',
      border: '1px solid #bae6fd', fontSize: '12px', color: '#0369a1',
      animation: 'fadeIn 0.2s ease',
    }}>
      <div style={{ fontWeight: 700, marginBottom: '8px', fontSize: '13px', color: '#0f172a' }}>
        경보 상세 정보
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px 16px' }}>
        <div>지역: <strong>{item.districtName}</strong></div>
        <div>권역: <strong>{item.moveName}</strong></div>
        <div>유형: <strong>{item.issueGbn}</strong></div>
        <div>항목: <strong>{formatItemCode(item.itemCode)}</strong></div>
        <div>발령 농도: <strong>{item.issueVal} μg/m³</strong></div>
        <div>해제 농도: <strong>{item.clearVal || '-'} μg/m³</strong></div>
        <div>발령일시: <strong>{item.issueDate} {item.issueTime}</strong></div>
        <div>해제일시: <strong>{item.clearDate ? `${item.clearDate} ${item.clearTime}` : '미해제'}</strong></div>
      </div>
    </div>
  )
}