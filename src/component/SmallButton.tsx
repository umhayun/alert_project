export function SmallButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '6px 12px', borderRadius: '8px', border: '1px solid #e2e8f0',
        background: '#f8fafc', color: '#374151', fontSize: '12px',
        fontWeight: 600, cursor: 'pointer',
      }}
      onMouseOver={(e) => (e.currentTarget.style.background = '#f0f9ff')}
      onMouseOut={(e) => (e.currentTarget.style.background = '#f8fafc')}
    >
      {children}
    </button>
  )
}
