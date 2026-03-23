import { getViewerStatusData } from '../../utils/streamingDataUtils'

export default function ViewerStatusCard({ streamingData }) {
  const { total, byCountry, peakMinute } = getViewerStatusData(streamingData)

  return (
    <div style={{
      backgroundColor: '#FFFFFF',
      borderRadius: '16px',
      padding: '24px',
      border: '1px solid #F3F4F6',
      boxShadow: 'var(--shadow-card)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#0E9F6E' }} />
          <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text-primary)', margin: 0 }}>
            국가별 접속자 현황
          </h3>
        </div>
        <span style={{ fontSize: '12px', color: '#9CA3AF' }}>
          피크 시점 ({peakMinute}분)
        </span>
      </div>

      {/* 총 접속자 */}
      <div style={{
        textAlign: 'center',
        marginBottom: '24px',
        padding: '16px',
        backgroundColor: '#F9FAFB',
        borderRadius: '12px',
      }}>
        <div style={{ fontSize: '32px', fontWeight: 700, color: 'var(--color-text-primary)' }}>
          {total.toLocaleString()}
        </div>
        <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>피크 동시접속자</div>
      </div>

      {/* 국가별 프로그레스 바 */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {byCountry.map(c => (
          <div key={c.code}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: c.color }} />
                <span style={{ fontSize: '13px', color: 'var(--color-text-primary)' }}>{c.label}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-primary)' }}>
                  {c.count.toLocaleString()}
                </span>
                <span style={{ fontSize: '12px', color: '#9CA3AF' }}>
                  {c.pct}%
                </span>
              </div>
            </div>
            <div style={{ height: '8px', backgroundColor: '#F3F4F6', borderRadius: '9999px', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  borderRadius: '9999px',
                  width: `${c.pct}%`,
                  backgroundColor: c.color,
                  transition: 'width 0.5s ease',
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
