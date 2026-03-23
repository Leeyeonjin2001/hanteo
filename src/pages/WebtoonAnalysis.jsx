import { useState, useMemo } from 'react'
import commentsData from '../data/webtoon-comments.json'
import HourlyChart from '../components/webtoon/HourlyChart'
import SentimentPieChart from '../components/webtoon/SentimentPieChart'
import CountryComparisonChart from '../components/webtoon/CountryComparisonChart'
import EpisodeTrendChart from '../components/webtoon/EpisodeTrendChart'
import { getSentimentBreakdown, getHourlyDistribution } from '../utils/webtoonDataUtils'

const TITLE_OPTIONS = ['전체', '나 혼자만 레벨업', '신의 탑']

function StatCard({ icon, iconBg, label, value }) {
  return (
    <div className="bg-white rounded-2xl p-4 border border-gray-100 flex items-center gap-4" style={{ boxShadow: 'var(--shadow-card)' }}>
      <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: iconBg }}>
        {icon}
      </div>
      <div>
        <div className="text-xl font-bold text-[var(--color-text-primary)]">{value}</div>
        <div className="text-xs text-[var(--color-text-secondary)]">{label}</div>
      </div>
    </div>
  )
}

export default function WebtoonAnalysis() {
  const [selectedTitle, setSelectedTitle] = useState('전체')
  const filters = { title: selectedTitle }

  const stats = useMemo(() => {
    const filtered = selectedTitle === '전체'
      ? commentsData
      : commentsData.filter(c => c.title === selectedTitle)
    const sentiment = getSentimentBreakdown(filtered)
    const positiveRate = sentiment.find(s => s.name === '긍정')?.percentage || 0
    const hourly = getHourlyDistribution(filtered)
    const peakHour = hourly.reduce((max, h) => h.count > max.count ? h : max, hourly[0])
    const countries = new Set(filtered.map(c => c.country))

    return {
      total: filtered.length,
      positiveRate,
      peakHour: `${peakHour.hour}시`,
      countryCount: countries.size,
    }
  }, [selectedTitle])

  return (
    <div>
      {/* 상단 필터 */}
      <div className="flex items-center justify-between" style={{ marginBottom: '28px' }}>
        <div>
          <h2 className="text-2xl font-bold text-[var(--color-text-primary)]">
            웹툰 댓글 분석
          </h2>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            웹툰 댓글의 시간대별, 국가별, 감정별 분석 대시보드
          </p>
        </div>
        <div style={{ position: 'relative', width: '180px' }}>
          <select
            value={selectedTitle}
            onChange={e => setSelectedTitle(e.target.value)}
            style={{
              width: '100%',
              appearance: 'none',
              WebkitAppearance: 'none',
              MozAppearance: 'none',
              paddingLeft: '14px',
              paddingRight: '36px',
              paddingTop: '8px',
              paddingBottom: '8px',
              fontSize: '13px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #D1D5DB',
              borderRadius: '10px',
              color: 'var(--color-text-primary)',
              outline: 'none',
              cursor: 'pointer',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236B7280' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`,
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 10px center',
              backgroundSize: '16px 16px',
            }}
          >
            {TITLE_OPTIONS.map(title => (
              <option key={title} value={title}>{title}</option>
            ))}
          </select>
        </div>
      </div>

      {/* 요약 통계 카드 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '36px' }}>
        <StatCard
          icon={<svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>}
          iconBg="var(--gradient-primary)"
          label="총 댓글 수"
          value={stats.total.toLocaleString()}
        />
        <StatCard
          icon={<svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          iconBg="var(--gradient-success)"
          label="긍정 비율"
          value={`${stats.positiveRate}%`}
        />
        <StatCard
          icon={<svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          iconBg="linear-gradient(135deg, #C27803 0%, #FACA15 100%)"
          label="피크 시간대"
          value={stats.peakHour}
        />
        <StatCard
          icon={<svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          iconBg="linear-gradient(135deg, #5850EC 0%, #8DA2FB 100%)"
          label="분석 국가"
          value={`${stats.countryCount}개국`}
        />
      </div>

      {/* 2x2 차트 그리드 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
        <HourlyChart comments={commentsData} filters={filters} />
        <SentimentPieChart comments={commentsData} filters={filters} />
        <CountryComparisonChart comments={commentsData} filters={filters} />
        <EpisodeTrendChart comments={commentsData} />
      </div>
    </div>
  )
}
