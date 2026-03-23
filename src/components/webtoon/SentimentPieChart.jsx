import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { getSentimentBreakdown } from '../../utils/webtoonDataUtils'

const RADIAN = Math.PI / 180

const tooltipStyle = {
  backgroundColor: 'white',
  border: '1px solid #F3F4F6',
  borderRadius: '12px',
  fontSize: '13px',
  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
}

function renderCustomLabel({ cx, cy, midAngle, innerRadius, outerRadius, percentage }) {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)

  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={600}>
      {percentage}%
    </text>
  )
}

export default function SentimentPieChart({ comments, filters }) {
  const data = getSentimentBreakdown(comments, filters)
  const total = data.reduce((sum, d) => sum + d.value, 0)

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-[var(--shadow-card-hover)] transition-shadow duration-300" style={{ boxShadow: 'var(--shadow-card)' }}>
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-success)]" />
        <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
          감정 분석 (긍정/부정/중립)
        </h3>
      </div>
      <div className="relative">
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={110}
              dataKey="value"
              label={renderCustomLabel}
              labelLine={false}
            >
              {data.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => [`${value}건`, name]}
              contentStyle={tooltipStyle}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <div className="text-2xl font-bold text-[var(--color-text-primary)]">
              {total.toLocaleString()}
            </div>
            <div className="text-xs text-[var(--color-text-secondary)]">총 댓글</div>
          </div>
        </div>
      </div>
      <div className="flex justify-center gap-6 mt-2">
        {data.map(d => (
          <div key={d.name} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }} />
            <span className="text-xs text-[var(--color-text-secondary)]">
              {d.name} {d.percentage}%
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
