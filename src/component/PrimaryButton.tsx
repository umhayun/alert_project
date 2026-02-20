export function PrimaryButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '8px 20px', borderRadius: '8px', border: 'none',
        background: '#0ea5e9', color: '#fff', fontSize: '13px',
        fontWeight: 700, cursor: 'pointer',
      }}
      onMouseOver={(e) => (e.currentTarget.style.background = '#0284c7')}
      onMouseOut={(e) => (e.currentTarget.style.background = '#0ea5e9')}
    >
      {children}
    </button>
  )
}