import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { getCountryComparison } from '../../utils/webtoonDataUtils'

const tooltipStyle = {
  backgroundColor: 'white',
  border: '1px solid #F3F4F6',
  borderRadius: '12px',
  fontSize: '13px',
  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
}

export default function CountryComparisonChart({ comments, filters }) {
  const data = getCountryComparison(comments, filters)

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-[var(--shadow-card-hover)] transition-shadow duration-300" style={{ boxShadow: 'var(--shadow-card)' }}>
      <div className="flex items-center gap-2 mb-1">
        <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-indigo-500)]" />
        <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
          국가별 반응 비교
        </h3>
      </div>
      <p className="text-xs text-[var(--color-text-tertiary)] mb-4 ml-3.5">
        국가 간 감정 비율 차이 — 핵심 분석 지표
      </p>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" strokeOpacity={0.8} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 12, fill: 'var(--color-text-secondary)' }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }}
            domain={[0, 100]}
            tickFormatter={v => `${v}%`}
          />
          <Tooltip
            formatter={(value, name) => [`${value}%`, name]}
            contentStyle={tooltipStyle}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Bar dataKey="positive" name="긍정" stackId="a" fill="#0E9F6E" />
          <Bar dataKey="neutral" name="중립" stackId="a" fill="#9CA3AF" />
          <Bar dataKey="negative" name="부정" stackId="a" fill="#F05252" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>

      {/* 국가별 수치 라벨 */}
      <div className="flex justify-around mt-3 pt-3 border-t border-gray-100">
        {data.map(d => (
          <div key={d.country} className="text-center">
            <div className="text-xs font-semibold text-[var(--color-text-primary)]">{d.label}</div>
            <div className="text-lg font-bold text-[var(--color-primary)]">{d.positive}%</div>
            <div className="text-[10px] text-[var(--color-text-tertiary)]">긍정률 · {d.total}건</div>
          </div>
        ))}
      </div>
    </div>
  )
}
