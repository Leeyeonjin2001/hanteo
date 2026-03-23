import { getSegmentColor, formatDuration } from '../../utils/youtubeDataUtils'

export default function SegmentHeatmap({ video }) {
  const totalDuration = video.duration
  const segments = video.segments

  return (
    <div style={{
      backgroundColor: '#FFFFFF',
      borderRadius: '16px',
      padding: '24px',
      border: '1px solid #F3F4F6',
      boxShadow: 'var(--shadow-card)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
        <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#1C64F2' }} />
        <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text-primary)', margin: 0 }}>
          구간별 반응 히트맵
        </h3>
      </div>
      <p style={{ fontSize: '12px', color: '#9CA3AF', marginBottom: '20px', marginLeft: '16px' }}>
        영상 내 구간별 팬 반응 강도 — 색상이 진할수록 높은 반응
      </p>

      {/* 구간 라벨 (있는 경우) */}
      {segments[0]?.label && (
        <div style={{ display: 'flex', marginBottom: '8px' }}>
          {segments.map((seg, i) => {
            const widthPct = ((seg.endSec - seg.startSec) / totalDuration) * 100
            return (
              <div key={i} style={{ width: `${widthPct}%`, textAlign: 'center', fontSize: '11px', color: '#6B7280' }}>
                {seg.label}
              </div>
            )
          })}
        </div>
      )}

      {/* 히트맵 바 */}
      <div style={{ display: 'flex', height: '56px', borderRadius: '12px', overflow: 'hidden', marginBottom: '8px' }}>
        {segments.map((seg, i) => {
          const widthPct = ((seg.endSec - seg.startSec) / totalDuration) * 100
          const color = getSegmentColor(seg.reactionScore)
          return (
            <div
              key={i}
              style={{
                width: `${widthPct}%`,
                backgroundColor: color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                cursor: 'default',
              }}
            >
              <span style={{ color: '#FFFFFF', fontSize: '13px', fontWeight: 600, opacity: 0.9 }}>
                {seg.reactionScore}
              </span>
            </div>
          )
        })}
      </div>

      {/* 시간 라벨 + 국가 코드 */}
      <div style={{ display: 'flex', marginBottom: '16px' }}>
        {segments.map((seg, i) => {
          const widthPct = ((seg.endSec - seg.startSec) / totalDuration) * 100
          return (
            <div key={i} style={{ width: `${widthPct}%`, textAlign: 'center', fontSize: '12px', color: 'var(--color-text-secondary)' }}>
              <div>{formatDuration(seg.startSec)}</div>
              <div style={{ color: '#9CA3AF', marginTop: '2px' }}>{seg.topCountry}</div>
            </div>
          )
        })}
      </div>

      {/* 범례 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '12px', color: 'var(--color-text-secondary)' }}>
        <span>반응 강도:</span>
        {[
          { label: '낮음', color: '#C3DDFD' },
          { label: '보통', color: '#76A9FA' },
          { label: '높음', color: '#3F83F8' },
          { label: '매우 높음', color: '#7E3AF2' },
          { label: '폭발', color: '#F05252' },
        ].map(item => (
          <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '4px', backgroundColor: item.color }} />
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
