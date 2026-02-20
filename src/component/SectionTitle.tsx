function CircleNum({ n }: { n: string }) {
  return (
    <span style={{
      background: '#0ea5e9', color: '#fff', borderRadius: '50%',
      width: '22px', height: '22px', display: 'inline-flex',
      alignItems: 'center', justifyContent: 'center',
      fontSize: '12px', fontWeight: 800, flexShrink: 0,
    }}>{n}</span>
  )
}

export function SectionTitle({ num, title }: { num: string; title: string }) {
  return (
    <h2 style={{
      fontSize: '15px', fontWeight: 700, color: '#0f172a',
      marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px',
    }}>
      <CircleNum n={num} />
      {title}
    </h2>
  )
}