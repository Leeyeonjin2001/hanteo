export default function SentimentChart({ video }) {
  const { positive, negative, neutral } = video.sentimentBreakdown
  const bars = [
    { label: '긍정', value: positive, color: '#0E9F6E' },
    { label: '부정', value: negative, color: '#F05252' },
    { label: '중립', value: neutral, color: '#9CA3AF' },
  ]

  return (
    <div style={{
      backgroundColor: '#FFFFFF',
      borderRadius: '16px',
      padding: '24px',
      border: '1px solid #F3F4F6',
      boxShadow: 'var(--shadow-card)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
        <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#0E9F6E' }} />
        <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text-primary)', margin: 0 }}>
          감정 분석
        </h3>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {bars.map(bar => (
          <div key={bar.label}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>{bar.label}</span>
              <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text-primary)' }}>{bar.value}%</span>
            </div>
            <div style={{ height: '10px', backgroundColor: '#F3F4F6', borderRadius: '9999px', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  borderRadius: '9999px',
                  width: `${bar.value}%`,
                  backgroundColor: bar.color,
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
