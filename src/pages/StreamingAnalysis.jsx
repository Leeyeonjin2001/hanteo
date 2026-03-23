import streamingData from '../data/streaming-chat.json'
import TimelineChart from '../components/streaming/TimelineChart'
import HotMomentCard from '../components/streaming/HotMomentCard'
import CountryRankChart from '../components/streaming/CountryRankChart'
import ViewerStatusCard from '../components/streaming/ViewerStatusCard'
import EntryExitChart from '../components/streaming/EntryExitChart'

function InfoCard({ label, value, icon }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0" style={{ background: 'var(--gradient-primary)' }}>
        {icon}
      </div>
      <div>
        <div className="text-xs text-[var(--color-text-secondary)]">{label}</div>
        <div className="text-sm font-semibold text-[var(--color-text-primary)]">{value}</div>
      </div>
    </div>
  )
}

export default function StreamingAnalysis() {
  const { streamInfo } = streamingData

  return (
    <div>
      {/* 페이지 헤더 */}
      <div style={{ marginBottom: '28px' }}>
        <h2 className="text-2xl font-bold text-[var(--color-text-primary)]">
          스트리밍 반응 추적
        </h2>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          실시간 스트리밍의 타임라인 반응, 접속자 현황, 인입/이탈 분석
        </p>
      </div>

      {/* 스트리밍 정보 카드 */}
      <div className="bg-white rounded-2xl border border-gray-100" style={{ boxShadow: 'var(--shadow-card)', padding: '20px', marginBottom: '32px' }}>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="min-w-0">
            <h3 className="text-lg font-bold text-[var(--color-text-primary)]">
              {streamInfo.title}
            </h3>
            <p className="text-sm text-[var(--color-text-secondary)] mt-0.5">
              {streamInfo.artist} · {streamInfo.date}
            </p>
          </div>
          <div className="flex gap-6 shrink-0">
            <InfoCard
              label="총 시청자"
              value={streamInfo.totalViewers.toLocaleString()}
              icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>}
            />
            <InfoCard
              label="방송 시간"
              value={`${streamInfo.duration}분`}
              icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            />
            <InfoCard
              label="핫 모먼트"
              value={`${streamingData.hotMoments.length}개`}
              icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" /></svg>}
            />
          </div>
        </div>
      </div>

      {/* 타임라인 + 접속자 현황 */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', marginBottom: '32px' }}>
        <div style={{ minWidth: 0, overflow: 'hidden' }}>
          <TimelineChart streamingData={streamingData} />
        </div>
        <div style={{ minWidth: 0, overflow: 'hidden' }}>
          <ViewerStatusCard streamingData={streamingData} />
        </div>
      </div>

      {/* 인입/이탈 차트 */}
      <div style={{ marginBottom: '32px', minWidth: 0, overflow: 'hidden' }}>
        <EntryExitChart streamingData={streamingData} />
      </div>

      {/* 순위 차트 + 핫 모먼트 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px', alignItems: 'start' }}>
        <div style={{ minWidth: 0, overflow: 'hidden' }}>
          <CountryRankChart streamingData={streamingData} />
        </div>
        <div style={{ minWidth: 0, overflow: 'hidden', maxHeight: '420px', overflowY: 'auto', borderRadius: '16px' }}>
          <HotMomentCard streamingData={streamingData} />
        </div>
      </div>
    </div>
  )
}
