import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'
import commentsData from '../data/webtoon-comments.json'
import streamingData from '../data/streaming-chat.json'
import videosData from '../data/youtube-videos.json'
import { getSentimentBreakdown, getHourlyDistribution } from '../utils/webtoonDataUtils'
import { getVideoStats } from '../utils/youtubeDataUtils'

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

function ModuleCard({ icon, iconBg, title, description, stats, miniChart, link }) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-[var(--shadow-card-hover)] transition-shadow duration-300 flex flex-col" style={{ boxShadow: 'var(--shadow-card)' }}>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: iconBg }}>
          {icon}
        </div>
        <div>
          <h3 className="text-sm font-bold text-[var(--color-text-primary)]">{title}</h3>
          <p className="text-xs text-[var(--color-text-tertiary)]">{description}</p>
        </div>
      </div>

      {/* 핵심 수치 */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        {stats.map(s => (
          <div key={s.label} className="text-center p-2 bg-[var(--color-bg-page)] rounded-xl">
            <div className="text-base font-bold text-[var(--color-text-primary)]">{s.value}</div>
            <div className="text-[10px] text-[var(--color-text-tertiary)]">{s.label}</div>
          </div>
        ))}
      </div>

      {/* 미니 차트 */}
      <div className="flex-1 mb-4">
        {miniChart}
      </div>

      {/* 분석 보기 링크 */}
      <Link
        to={link}
        className="flex items-center justify-center gap-1.5 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 text-[var(--color-primary)] bg-[var(--color-primary-light)] hover:bg-[var(--color-primary)] hover:text-white"
      >
        분석 보기
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </Link>
    </div>
  )
}

function InsightCard({ emoji, text }) {
  return (
    <div className="bg-white rounded-2xl p-4 border border-gray-100 flex items-start gap-3" style={{ boxShadow: 'var(--shadow-card)' }}>
      <span className="text-lg shrink-0">{emoji}</span>
      <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">{text}</p>
    </div>
  )
}

export default function Dashboard() {
  const webtoonSentiment = useMemo(() => getSentimentBreakdown(commentsData), [])
  const webtoonHourly = useMemo(() => getHourlyDistribution(commentsData), [])
  const videoStats = useMemo(() => getVideoStats(videosData), [])
  const positiveRate = webtoonSentiment.find(s => s.name === '긍정')?.percentage || 0
  const countries = new Set(commentsData.map(c => c.country)).size

  // 스트리밍 미니 차트 데이터
  const streamingMini = streamingData.chatData.map(d => ({ m: d.minute, v: d.chatCount }))

  // 유튜브 미니 도넛 데이터
  const ytSentimentAvg = videosData.reduce((acc, v) => {
    acc.positive += v.sentimentBreakdown.positive
    acc.negative += v.sentimentBreakdown.negative
    acc.neutral += v.sentimentBreakdown.neutral
    return acc
  }, { positive: 0, negative: 0, neutral: 0 })

  return (
    <div>
      {/* 환영 영역 */}
      <div style={{ marginBottom: '32px' }}>
        <h2 className="text-2xl font-bold text-[var(--color-text-primary)]">
          K-콘텐츠 글로벌 팬덤 분석 AI
        </h2>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          한터글로벌 185개국 팬덤 데이터 기반 — 웹툰 · 스트리밍 · 유튜브 반응 분석
        </p>
      </div>

      {/* 전체 요약 통계 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '40px' }}>
        <StatCard
          icon={<svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>}
          iconBg="var(--gradient-primary)"
          label="총 댓글 분석"
          value={commentsData.length.toLocaleString()}
        />
        <StatCard
          icon={<svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>}
          iconBg="var(--gradient-success)"
          label="총 스트리밍 시청자"
          value={streamingData.streamInfo.totalViewers.toLocaleString()}
        />
        <StatCard
          icon={<svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          iconBg="linear-gradient(135deg, #C27803 0%, #FACA15 100%)"
          label="유튜브 총 조회수"
          value={`${(videoStats.totalViews / 10000).toFixed(0)}만`}
        />
        <StatCard
          icon={<svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          iconBg="linear-gradient(135deg, #5850EC 0%, #8DA2FB 100%)"
          label="분석 국가"
          value={`${countries}개국`}
        />
      </div>

      {/* 3개 모듈 카드 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '40px' }}>
        {/* 웹툰 */}
        <ModuleCard
          icon={<svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>}
          iconBg="var(--gradient-primary)"
          title="웹툰 댓글 분석"
          description="글로벌 팬 감정 · 시간대 · 국가별"
          stats={[
            { label: '총 댓글', value: commentsData.length.toLocaleString() },
            { label: '긍정률', value: `${positiveRate}%` },
            { label: '국가', value: `${countries}개국` },
          ]}
          miniChart={
            <ResponsiveContainer width="100%" height={60}>
              <BarChart data={webtoonHourly.filter((_, i) => i % 2 === 0)}>
                <Bar dataKey="count" fill="var(--color-primary)" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          }
          link="/webtoon"
        />

        {/* 스트리밍 */}
        <ModuleCard
          icon={<svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>}
          iconBg="var(--gradient-danger)"
          title="스트리밍 반응 추적"
          description="라이브 핫 모먼트 · 국가별 순위"
          stats={[
            { label: '시청자', value: '18.5만' },
            { label: '핫 모먼트', value: `${streamingData.hotMoments.length}개` },
            { label: '방송시간', value: `${streamingData.streamInfo.duration}분` },
          ]}
          miniChart={
            <ResponsiveContainer width="100%" height={60}>
              <AreaChart data={streamingMini.filter((_, i) => i % 2 === 0)}>
                <defs>
                  <linearGradient id="miniStreamGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F05252" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#F05252" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="v" stroke="#F05252" strokeWidth={1.5} fill="url(#miniStreamGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          }
          link="/streaming"
        />

        {/* 유튜브 */}
        <ModuleCard
          icon={<svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          iconBg="linear-gradient(135deg, #5850EC 0%, #8DA2FB 100%)"
          title="유튜브 분석"
          description="구간 반응 · 클러스터링 · 참여율"
          stats={[
            { label: '영상', value: `${videoStats.totalVideos}개` },
            { label: '총 조회', value: `${(videoStats.totalViews / 10000).toFixed(0)}만` },
            { label: '참여율', value: `${videoStats.avgEngagement}%` },
          ]}
          miniChart={
            <ResponsiveContainer width="100%" height={60}>
              <PieChart>
                <Pie data={[
                  { value: ytSentimentAvg.positive },
                  { value: ytSentimentAvg.neutral },
                  { value: ytSentimentAvg.negative },
                ]} cx="50%" cy="50%" innerRadius={14} outerRadius={26} dataKey="value">
                  <Cell fill="#0E9F6E" />
                  <Cell fill="#9CA3AF" />
                  <Cell fill="#F05252" />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          }
          link="/youtube"
        />
      </div>

      {/* 인사이트 */}
      <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '16px', marginTop: '8px' }}>AI 인사이트</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
        <InsightCard emoji="🇰🇷" text="나혼렙은 한국 저녁 18~23시에 댓글이 집중됩니다. 이 시간대에 업데이트하면 초기 반응을 극대화할 수 있습니다." />
        <InsightCard emoji="🇯🇵" text="일본 팬덤의 긍정률이 75%로 가장 높습니다. 일본 시장 진출 시 높은 수용성이 예상됩니다." />
        <InsightCard emoji="🔥" text="스트리밍 '신곡 최초 공개' 시점에서 채팅이 2,500건으로 최대 폭발. 신곡 발표를 라이브 콘텐츠로 활용하면 효과적입니다." />
        <InsightCard emoji="📊" text="유튜브 Shorts 카테고리가 viral-short 클러스터에서 가장 높은 조회수를 기록. 짧은 K-콘텐츠 클립이 글로벌 확산에 유리합니다." />
      </div>
    </div>
  )
}
