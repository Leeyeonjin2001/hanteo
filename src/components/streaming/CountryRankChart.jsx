import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts'
import { getCountryRankData, COUNTRY_LABELS } from '../../utils/streamingDataUtils'

const COUNTRY_COLORS = {
  KR: '#1C64F2',
  JP: '#6875F5',
  US: '#F05252',
  TH: '#0E9F6E',
}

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
      <p className="text-xs font-semibold text-[var(--color-text-primary)] mb-2">{label}</p>
      {Object.entries(COUNTRY_LABELS).map(([code, name]) => (
        <div key={code} className="flex items-center justify-between gap-4 text-xs mb-1">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COUNTRY_COLORS[code] }} />
            <span>{name}</span>
          </div>
          <div className="flex gap-2 text-[var(--color-text-secondary)]">
            <span className="font-semibold text-[var(--color-text-primary)]">{data[code]}위</span>
            <span>({data[`${code}_count`]?.toLocaleString()}건)</span>
          </div>
        </div>
      ))}
    </div>
  )
}

export default function CountryRankChart({ streamingData }) {
  const data = getCountryRankData(streamingData)
  const hotMinutes = streamingData.hotMoments.map(hm => hm.minute)

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-[var(--shadow-card-hover)] transition-shadow duration-300" style={{ boxShadow: 'var(--shadow-card)' }}>
      <div className="flex items-center gap-2 mb-1">
        <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-indigo-500)]" />
        <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
          국가별 채팅 순위 변화
        </h3>
      </div>
      <p className="text-xs text-[var(--color-text-tertiary)] mb-4 ml-3.5">
        핫 모먼트 시점에서 순위 변동 추적
      </p>

      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" strokeOpacity={0.8} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }}
            interval={9}
          />
          <YAxis
            tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }}
            domain={[0.5, 4.5]}
            reversed
            ticks={[1, 2, 3, 4]}
            tickFormatter={v => `${v}위`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: '12px' }} />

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

          {Object.entries(COUNTRY_COLORS).map(([code, color]) => (
            <Line
              key={code}
              type="linear"
              dataKey={code}
              name={COUNTRY_LABELS[code]}
              stroke={color}
              strokeWidth={2}
              dot={{ r: 2 }}
              activeDot={{ r: 5, strokeWidth: 2, stroke: 'white' }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
