import { useState } from 'react'
import {
  AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine, ComposedChart,
} from 'recharts'
import { getTimelineData, COUNTRY_LABELS } from '../../utils/streamingDataUtils'

const tooltipStyle = {
  backgroundColor: 'white',
  border: '1px solid #F3F4F6',
  borderRadius: '12px',
  fontSize: '13px',
  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
}

const COUNTRY_LINE_COLORS = {
  KR: '#1C64F2',
  JP: '#6875F5',
  US: '#F05252',
  TH: '#0E9F6E',
}

export default function TimelineChart({ streamingData }) {
  const data = getTimelineData(streamingData)
  const hotMoments = streamingData.hotMoments

  const [visibleCountries, setVisibleCountries] = useState({
    KR: false, JP: false, US: false, TH: false,
  })

  const toggleCountry = (code) => {
    setVisibleCountries(prev => ({ ...prev, [code]: !prev[code] }))
  }

  return (
    <div style={{
      backgroundColor: '#FFFFFF',
      borderRadius: '16px',
      padding: '24px',
      border: '1px solid #F3F4F6',
      boxShadow: 'var(--shadow-card)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#1C64F2' }} />
          <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text-primary)', margin: 0 }}>
            타임라인 반응 그래프
          </h3>
        </div>
        {/* 국가별 토글 */}
        <div style={{ display: 'flex', gap: '8px' }}>
          {Object.entries(COUNTRY_LABELS).map(([code, label]) => (
            <button
              key={code}
              onClick={() => toggleCountry(code)}
              style={{
                padding: '4px 10px',
                fontSize: '12px',
                borderRadius: '8px',
                border: visibleCountries[code] ? 'none' : '1px solid #E5E7EB',
                backgroundColor: visibleCountries[code] ? COUNTRY_LINE_COLORS[code] : 'transparent',
                color: visibleCountries[code] ? '#FFFFFF' : '#6B7280',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={360}>
        <ComposedChart data={data} margin={{ top: 30, right: 10, left: -10, bottom: 5 }}>
          <defs>
            <linearGradient id="chatGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#1C64F2" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#1C64F2" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" strokeOpacity={0.8} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }}
            interval={9}
          />
          <YAxis tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }} />
          <Tooltip contentStyle={tooltipStyle} />

          {/* 핫 모먼트 수직 마커 */}
          {hotMoments.map(hm => (
            <ReferenceLine
              key={hm.minute}
              x={`${hm.minute}분`}
              stroke="#F05252"
              strokeDasharray="4 4"
              strokeOpacity={0.6}
              label={{
                value: hm.label,
                position: 'top',
                fontSize: 11,
                fill: '#F05252',
                fontWeight: 500,
              }}
            />
          ))}

          {/* 전체 채팅 수 Area */}
          <Area
            type="monotone"
            dataKey="chatCount"
            name="전체 채팅"
            stroke="#1C64F2"
            strokeWidth={2}
            fill="url(#chatGradient)"
          />

          {/* 국가별 라인 (토글) */}
          {Object.entries(COUNTRY_LINE_COLORS).map(([code, color]) =>
            visibleCountries[code] && (
              <Line
                key={code}
                type="monotone"
                dataKey={code}
                name={COUNTRY_LABELS[code]}
                stroke={color}
                strokeWidth={1.5}
                dot={false}
                strokeDasharray={code === 'KR' ? undefined : '4 2'}
              />
            )
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
