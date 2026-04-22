// components/layout/Sidebar.tsx
'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useStore, MOCK_FRIENDS } from '@/lib/store'

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: '⊞', id: 'dashboard' },
  { href: '/rooms', label: 'Phòng học', icon: '◉', id: 'rooms', badge: 3 },
  { href: '/focus', label: 'Focus', icon: '◎', id: 'focus' },
  { href: '/leaderboard', label: 'Leaderboard', icon: '★', id: 'leaderboard' },
  { href: '/planner', label: 'Planner', icon: '▦', id: 'planner' },
  { href: '/profile', label: 'Hồ sơ', icon: '○', id: 'profile' },
]

export function Sidebar() {
  const pathname = usePathname()
  const { user } = useStore()
  const xpPct = Math.round(user.xp / user.xpToNext * 100)

  return (
    <nav className="w-[220px] min-w-[220px] flex flex-col overflow-hidden"
      style={{ background: 'var(--bg1)', borderRight: '1px solid var(--border)' }}>

      {/* Logo + Profile */}
      <div className="px-4 py-5" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-center gap-2 mb-5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center font-semibold text-base"
            style={{ background: 'var(--mint)', color: 'var(--bg0)' }}>U</div>
          <span className="text-lg font-semibold tracking-tight">Umate</span>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold text-white flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #2DD4BF, #818CF8)' }}>
            {user.initials}
            <div className="absolute inset-[-2px] rounded-full"
              style={{ border: '2px solid var(--mint)', opacity: .6 }}/>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-medium truncate">{user.name}</p>
            <p className="text-[11px]" style={{ color: 'var(--mint)' }}>
              Level {user.level} · {user.levelName}
            </p>
            <div className="h-[2px] rounded mt-1.5" style={{ background: 'var(--bg4)' }}>
              <div className="h-full rounded transition-all duration-500"
                style={{ width: xpPct+'%', background: 'linear-gradient(90deg, var(--mint), var(--purple))' }}/>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto p-2">
        <p className="text-[10px] px-2 py-2 tracking-widest uppercase" style={{ color: 'var(--txt3)' }}>Menu</p>
        {NAV_ITEMS.map(item => {
          const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))
          return (
            <Link key={item.href} href={item.href}
              className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg mb-0.5 text-[13px] transition-all relative"
              style={{
                background: active ? 'var(--mint-glow)' : 'transparent',
                color: active ? 'var(--mint)' : 'var(--txt2)',
                fontWeight: active ? 500 : 400,
              }}>
              {active && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-[18px] rounded-r"
                  style={{ background: 'var(--mint)' }}/>
              )}
              <span className="w-4 text-center opacity-70">{item.icon}</span>
              {item.label}
              {item.badge && (
                <span className="ml-auto text-[9px] font-semibold px-1.5 py-0.5 rounded-full"
                  style={{ background: 'var(--orange)', color: '#fff' }}>
                  {item.badge}
                </span>
              )}
            </Link>
          )
        })}
      </div>

      {/* Online friends */}
      <div className="p-3" style={{ borderTop: '1px solid var(--border)' }}>
        <p className="text-[10px] tracking-widest uppercase mb-2 px-1" style={{ color: 'var(--txt3)' }}>
          Đang online ({MOCK_FRIENDS.length})
        </p>
        {MOCK_FRIENDS.map(friend => (
          <div key={friend.id} className="flex items-center gap-2 px-1 py-1.5 rounded-md cursor-pointer transition-colors hover:bg-[var(--bg2)]">
            <div className="w-[26px] h-[26px] rounded-full flex items-center justify-center text-[10px] font-semibold text-white flex-shrink-0"
              style={{ background: friend.color }}>
              {friend.initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-medium" style={{ color: 'var(--txt1)' }}>{friend.name}</p>
              <p className="text-[10px] truncate" style={{ color: 'var(--txt2)' }}>{friend.status}</p>
            </div>
            <div className="w-[7px] h-[7px] rounded-full flex-shrink-0"
              style={{ background: 'var(--green)', boxShadow: '0 0 6px var(--green)' }}/>
          </div>
        ))}
      </div>
    </nav>
  )
}
