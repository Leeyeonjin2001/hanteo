import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { getHourlyDistribution } from '../../utils/webtoonDataUtils'

const tooltipStyle = {
  backgroundColor: 'white',
  border: '1px solid #F3F4F6',
  borderRadius: '12px',
  fontSize: '13px',
  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
}

export default function HourlyChart({ comments, filters }) {
  const data = getHourlyDistribution(comments, filters)

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-[var(--shadow-card-hover)] transition-shadow duration-300" style={{ boxShadow: 'var(--shadow-card)' }}>
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-primary)]" />
        <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
          시간대별 댓글량 분석
        </h3>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" strokeOpacity={0.8} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }}
            interval={2}
          />
          <YAxis tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }} />
          <Tooltip contentStyle={tooltipStyle} />
          <Bar dataKey="count" name="댓글 수" radius={[6, 6, 0, 0]}>
            {data.map((entry, index) => (
              <Cell
                key={index}
                fill={entry.isPeak ? 'var(--color-primary)' : 'var(--color-blue-200)'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
