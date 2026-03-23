import { NavLink, Outlet, useLocation } from 'react-router-dom'

const navItems = [
  {
    to: '/',
    label: '대시보드',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
      </svg>
    ),
  },
  {
    to: '/webtoon',
    label: '웹툰 분석',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
  },
  {
    to: '/streaming',
    label: '스트리밍 분석',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    to: '/youtube',
    label: '유튜브 분석',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
]

const pageTitles = {
  '/': '메인 대시보드',
  '/webtoon': '웹툰 댓글 분석',
  '/streaming': '스트리밍 반응 추적',
  '/youtube': '유튜브 분석',
}

export default function Layout() {
  const location = useLocation()
  const pageTitle = pageTitles[location.pathname] || '대시보드'

  return (
    <div className="flex min-h-screen bg-[var(--color-bg-page)]">
      {/* 다크 사이드바 */}
      <aside className="w-60 shrink-0 bg-[#1F2937] flex flex-col">
        {/* 로고 */}
        <div className="h-[72px] flex items-center px-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'var(--gradient-primary)' }}>
              <span className="text-white text-sm font-bold">H</span>
            </div>
            <span className="text-base font-bold text-white">
              Hanteo Fandom AI
            </span>
          </div>
        </div>

        {/* 네비게이션 */}
        <nav className="flex-1 px-3 py-6">
          <ul style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex items-center rounded-xl font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-white/10 text-white'
                        : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
                    }`
                  }
                  style={{ fontSize: '17px', padding: '12px 14px', gap: '14px' }}
                >
                  {item.icon}
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* 사이드바 하단 */}
        <div className="px-5 py-4 border-t border-white/10">
          <p className="text-xs text-gray-500">
            Powered by 한터글로벌
          </p>
        </div>
      </aside>

      {/* 메인 영역 */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* 헤더 */}
        <header className="h-[72px] shrink-0 bg-white flex items-center justify-between" style={{ padding: '0 40px', boxShadow: '0 1px 0 rgba(0,0,0,0.05)' }}>
          <h1 style={{ fontSize: '20px', fontWeight: 600, color: 'var(--color-text-primary)' }}>
            {pageTitle}
          </h1>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[var(--color-bg-section)] flex items-center justify-center">
              <span className="text-xs font-semibold text-[var(--color-text-secondary)]">H</span>
            </div>
            <span className="text-sm text-[var(--color-text-secondary)]">관리자</span>
            <svg className="w-4 h-4 text-[var(--color-text-tertiary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </header>

        {/* 콘텐츠 */}
        <main className="flex-1 overflow-y-auto" style={{ padding: '24px 32px' }}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
