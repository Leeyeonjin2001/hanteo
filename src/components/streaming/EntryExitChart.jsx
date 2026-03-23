import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { getEntryExitData } from '../../utils/streamingDataUtils'

const tooltipStyle = {
  backgroundColor: 'white',
  border: '1px solid #F3F4F6',
  borderRadius: '12px',
  fontSize: '13px',
  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const data = payload[0]?.payload
  if (!data) return null

  return (
    <div style={tooltipStyle} className="p-3">
      <p className="text-xs font-semibold text-[var(--color-text-primary)] mb-1.5">{label}</p>
      <p className="text-xs text-[var(--color-success)]">유입: +{data.entry.toLocaleString()}</p>
      <p className="text-xs text-[var(--color-error)]">이탈: {data.exit.toLocaleString()}</p>
      <p className="text-xs text-[var(--color-text-secondary)] mt-1">접속자: {data.viewers.toLocaleString()}</p>
    </div>
  )
}

export default function EntryExitChart({ streamingData }) {
  const data = getEntryExitData(streamingData)
  const hotMinutes = streamingData.hotMoments.map(hm => hm.minute)

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-[var(--shadow-card-hover)] transition-shadow duration-300" style={{ boxShadow: 'var(--shadow-card)' }}>
      <div className="flex items-center gap-2 mb-1">
        <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-warning)]" />
        <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
          시청자 유입/이탈 흐름
        </h3>
      </div>
      <p className="text-xs text-[var(--color-text-tertiary)] mb-4 ml-3.5">
        양수 = 유입, 음수 = 이탈 — 핫 모먼트 시 유입 급증
      </p>

      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" strokeOpacity={0.8} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }}
            interval={9}
          />
          <YAxis
            tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }}
            tickFormatter={v => v >= 0 ? `+${(v/1000).toFixed(0)}k` : `${(v/1000).toFixed(0)}k`}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={0} stroke="var(--color-border-default)" />

          {/* 핫 모먼트 마커 */}
          {hotMinutes.map(m => (
            <ReferenceLine
              key={m}
              x={`${m}분`}
              stroke="#F05252"
              strokeDasharray="4 4"
              strokeOpacity={0.4}
            />
          ))}

          <Bar dataKey="entry" name="유입" fill="#0E9F6E" radius={[4, 4, 0, 0]} />
          <Bar dataKey="exit" name="이탈" fill="#F05252" radius={[0, 0, 4, 4]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
