import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { getEpisodeTrendByTitle } from '../../utils/webtoonDataUtils'

const tooltipStyle = {
  backgroundColor: 'white',
  border: '1px solid #F3F4F6',
  borderRadius: '12px',
  fontSize: '13px',
  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
}

export default function EpisodeTrendChart({ comments }) {
  const data = getEpisodeTrendByTitle(comments)

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-[var(--shadow-card-hover)] transition-shadow duration-300" style={{ boxShadow: 'var(--shadow-card)' }}>
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-purple-500)]" />
        <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
          회차별 감정 추이
        </h3>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" strokeOpacity={0.8} />
          <XAxis
            dataKey="episode"
            tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }}
            tickFormatter={v => `${v}화`}
          />
          <YAxis
            tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }}
            domain={[0, 100]}
            tickFormatter={v => `${v}%`}
          />
          <Tooltip
            formatter={(value, name) => [`${value}%`, name]}
            labelFormatter={label => `${label}화`}
            contentStyle={tooltipStyle}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Line
            type="monotone"
            dataKey="soloLeveling"
            name="나 혼자만 레벨업"
            stroke="var(--color-primary)"
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="towerOfGod"
            name="신의 탑"
            stroke="var(--color-indigo-500)"
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
