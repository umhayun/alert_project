'use client'

import { usePathname } from 'next/navigation'

type NavItem = {
  label: string
  href: string
}

const NAV_ITEMS: NavItem[] = [
  { label: '메인', href: '/' },
  { label: '통계', href: '/stats/' },
]

type Props = {
  title: string
  subtitle?: string
}

export default function Header({ title, subtitle }: Props) {
  const pathname = usePathname()
  return (
    <header style={{
      marginBottom: '24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    }}>
      <div>
        <h1 style={{
          fontSize: '20px',
          fontWeight: 800,
          color: '#0f172a',
          margin: '0 0 4px 0',
          letterSpacing: '-0.5px',
        }}>
          {title}
        </h1>
        {subtitle && (
          <p style={{ fontSize: '12px', color: '#94a3b8', margin: 0 }}>
            {subtitle}
          </p>
        )}
      </div>

      {/* 네비게이션 */}
      <nav style={{ display: 'flex', gap: '4px' }}>
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href
          return (
            <a
              key={item.href}
              href={item.href}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: isActive ? 700 : 600,
                textDecoration: 'none',
                color: isActive ? '#fff' : '#64748b',
                background: isActive ? '#0ea5e9' : '#f1f5f9',
                transition: 'background 0.15s, color 0.15s',
              }}
              onMouseOver={(e) => {
                if (!isActive) e.currentTarget.style.background = '#e2e8f0'
              }}
              onMouseOut={(e) => {
                if (!isActive) e.currentTarget.style.background = '#f1f5f9'
              }}
            >
              {item.label}
            </a>
          )
        })}
      </nav>
    </header>
  )
}