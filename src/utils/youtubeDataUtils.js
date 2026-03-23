// 유튜브 데이터 처리 유틸리티

export function getVideoStats(videos) {
  const totalViews = videos.reduce((sum, v) => sum + v.views, 0)
  const totalLikes = videos.reduce((sum, v) => sum + v.likes, 0)
  const avgEngagement = videos.length > 0
    ? (totalLikes / totalViews * 100).toFixed(1)
    : 0
  const avgPositive = videos.length > 0
    ? Math.round(videos.reduce((sum, v) => sum + v.sentimentBreakdown.positive, 0) / videos.length)
    : 0

  return {
    totalVideos: videos.length,
    totalViews,
    avgEngagement: Number(avgEngagement),
    avgPositive,
  }
}

export function getEngagementRate(video) {
  return video.views > 0 ? (video.likes / video.views * 100).toFixed(1) : '0'
}

// reactionScore → 색상 매핑
export function getSegmentColor(score) {
  if (score >= 95) return '#F05252'
  if (score >= 85) return '#7E3AF2'
  if (score >= 70) return '#3F83F8'
  if (score >= 50) return '#76A9FA'
  return '#C3DDFD'
}

// 초 → "m:ss" 형식
export function formatDuration(sec) {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

// 버블 차트용 데이터 변환
export function getClusterData(videos) {
  return videos.map(v => ({
    id: v.id,
    title: v.title,
    x: v.views,
    y: Number(getEngagementRate(v)),
    z: v.comments,
    cluster: v.cluster,
    category: v.category,
  }))
}

export const CATEGORY_COLORS = {
  shorts: '#7E3AF2',
  animation: '#1C64F2',
  drama: '#0E9F6E',
  behind: '#C27803',
  music: '#E74694',
}

export const CATEGORY_LABELS = {
  shorts: 'Shorts',
  animation: 'Animation',
  drama: 'Drama',
  behind: 'Behind',
  music: 'Music',
}

export const CLUSTER_COLORS = {
  'high-engagement': '#F05252',
  'viral-short': '#7E3AF2',
  'steady-growth': '#1C64F2',
}

export const CLUSTER_LABELS = {
  'high-engagement': 'High Engagement',
  'viral-short': 'Viral Short',
  'steady-growth': 'Steady Growth',
}
