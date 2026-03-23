import { getHotMoments, COUNTRY_LABELS } from '../../utils/streamingDataUtils'

const COUNTRY_COLORS = {
  KR: '#1C64F2',
  JP: '#6875F5',
  US: '#F05252',
  TH: '#0E9F6E',
}

export default function HotMomentCard({ streamingData }) {
  const hotMoments = getHotMoments(streamingData)

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-[var(--shadow-card-hover)] transition-shadow duration-300" style={{ boxShadow: 'var(--shadow-card)' }}>
      <div className="flex items-center gap-2 mb-5">
        <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-error)]" />
        <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
          핫 모먼트 ({hotMoments.length}개)
        </h3>
      </div>

      <div className="space-y-4">
        {hotMoments.map((hm, i) => (
          <div
            key={i}
            className="flex gap-4 p-4 rounded-xl bg-[var(--color-bg-page)] border border-gray-100"
          >
            {/* 좌측: 시간 + 액센트 */}
            <div className="flex flex-col items-center shrink-0">
              <div className="w-1 h-full rounded-full bg-[var(--color-primary)] min-h-[60px]" />
            </div>

            {/* 우측: 내용 */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-lg font-bold text-[var(--color-text-primary)]">
                  {hm.timeLabel}
                </span>
                <span className="px-2.5 py-0.5 text-xs font-medium rounded-lg bg-[var(--color-primary-light)] text-[var(--color-primary)]">
                  {hm.label}
                </span>
              </div>

              {/* 채팅 수 + 접속자 + 감정 + 유입률 */}
              <div className="flex items-center gap-3 mb-3 text-xs text-[var(--color-text-secondary)] flex-wrap">
                <span>채팅 {hm.chatCount.toLocaleString()}건</span>
                {hm.peakViewers && <span>접속자 {hm.peakViewers.toLocaleString()}</span>}
                <span className={`font-medium ${
                  hm.positiveRate >= 90 ? 'text-[var(--color-success)]' : 'text-[var(--color-text-secondary)]'
                }`}>
                  긍정 {hm.positiveRate}%
                </span>
                {hm.entryRate && (
                  <span className="text-[var(--color-success)] font-medium">
                    유입 +{hm.entryRate}%
                  </span>
                )}
              </div>

              {/* 국가별 반응 비율 프로그레스 바 */}
              <div className="flex h-2.5 rounded-full overflow-hidden mb-2">
                {Object.entries(hm.countries).map(([code, pct]) => (
                  <div
                    key={code}
                    className="h-full first:rounded-l-full last:rounded-r-full"
                    style={{ width: `${pct}%`, backgroundColor: COUNTRY_COLORS[code] }}
                  />
                ))}
              </div>

              {/* 국가별 비율 라벨 */}
              <div className="flex gap-4 text-xs text-[var(--color-text-secondary)]">
                {Object.entries(hm.countries).map(([code, pct]) => (
                  <div key={code} className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COUNTRY_COLORS[code] }} />
                    <span>{COUNTRY_LABELS[code]} {pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
