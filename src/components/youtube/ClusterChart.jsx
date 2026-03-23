import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ZAxis, Cell } from 'recharts'
import { getClusterData, CLUSTER_COLORS, CLUSTER_LABELS } from '../../utils/youtubeDataUtils'

const tooltipStyle = {
  backgroundColor: 'white',
  border: '1px solid #F3F4F6',
  borderRadius: '12px',
  fontSize: '13px',
  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const data = payload[0]?.payload
  if (!data) return null

  return (
    <div style={tooltipStyle} className="p-3">
      <p className="text-xs font-semibold text-[var(--color-text-primary)] mb-1">{data.title}</p>
      <div className="text-xs text-[var(--color-text-secondary)] space-y-0.5">
        <p>조회수: {(data.x / 10000).toFixed(0)}만</p>
        <p>참여율: {data.y}%</p>
        <p>댓글: {data.z.toLocaleString()}</p>
        <p>클러스터: {CLUSTER_LABELS[data.cluster]}</p>
      </div>
    </div>
  )
}

export default function ClusterChart({ videos, selectedVideoId }) {
  const data = getClusterData(videos)

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-[var(--shadow-card-hover)] transition-shadow duration-300" style={{ boxShadow: 'var(--shadow-card)' }}>
      <div className="flex items-center gap-2 mb-1">
        <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-purple-500)]" />
        <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
          콘텐츠 클러스터링
        </h3>
      </div>
      <p className="text-xs text-[var(--color-text-tertiary)] mb-4 ml-3.5">
        조회수 × 참여율 기반 — 버블 크기는 댓글 수
      </p>

      <ResponsiveContainer width="100%" height={300}>
        <ScatterChart margin={{ top: 10, right: 10, left: -10, bottom: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" strokeOpacity={0.8} />
          <XAxis
            type="number"
            dataKey="x"
            name="조회수"
            tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }}
            tickFormatter={v => `${(v / 10000).toFixed(0)}만`}
          />
          <YAxis
            type="number"
            dataKey="y"
            name="참여율"
            tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }}
            tickFormatter={v => `${v}%`}
          />
          <ZAxis type="number" dataKey="z" range={[80, 400]} />
          <Tooltip content={<CustomTooltip />} />
          <Scatter data={data}>
            {data.map((entry, i) => (
              <Cell
                key={i}
                fill={CLUSTER_COLORS[entry.cluster]}
                stroke={entry.id === selectedVideoId ? '#111928' : 'white'}
                strokeWidth={entry.id === selectedVideoId ? 3 : 1.5}
                fillOpacity={0.8}
              />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>

      {/* 범례 */}
      <div className="flex justify-center gap-6 mt-3">
        {Object.entries(CLUSTER_LABELS).map(([key, label]) => (
          <div key={key} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: CLUSTER_COLORS[key] }} />
            <span className="text-xs text-[var(--color-text-secondary)]">{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
