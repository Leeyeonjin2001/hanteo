// 스트리밍 데이터 처리 유틸리티

const COUNTRY_COLORS = {
  KR: 'var(--color-primary)',
  JP: 'var(--color-indigo-500)',
  US: 'var(--color-error)',
  TH: 'var(--color-success)',
  CN: 'var(--color-warning)',
}

const COUNTRY_COLORS_HEX = {
  KR: '#1C64F2',
  JP: '#6875F5',
  US: '#F05252',
  TH: '#0E9F6E',
  CN: '#C27803',
}

const COUNTRY_LABELS = {
  KR: '한국',
  JP: '일본',
  US: '미국',
  TH: '태국',
  CN: '중국',
}

// 타임라인 데이터: 분 단위 채팅 수 + 국가별 실제 채팅 수 계산
export function getTimelineData(streamingData) {
  return streamingData.chatData.map(d => ({
    minute: d.minute,
    label: `${d.minute}분`,
    chatCount: d.chatCount,
    KR: Math.round(d.chatCount * d.countries.KR / 100),
    JP: Math.round(d.chatCount * d.countries.JP / 100),
    US: Math.round(d.chatCount * d.countries.US / 100),
    TH: Math.round(d.chatCount * d.countries.TH / 100),
    sentiment: d.avgSentiment,
  }))
}

// 핫 모먼트 리스트
export function getHotMoments(streamingData) {
  return streamingData.hotMoments.map(hm => ({
    ...hm,
    timeLabel: `${hm.minute}:00`,
    sentimentLabel: hm.sentiment >= 0.9 ? '매우 긍정' : hm.sentiment >= 0.8 ? '긍정' : '보통',
    positiveRate: Math.round(hm.sentiment * 100),
  }))
}

// 국가별 순위 변화 데이터: 각 분마다 국가별 채팅 비율로 순위 산출
export function getCountryRankData(streamingData) {
  return streamingData.chatData.map(d => {
    const countries = Object.entries(d.countries)
      .map(([code, pct]) => ({ code, pct, count: Math.round(d.chatCount * pct / 100) }))
      .sort((a, b) => b.pct - a.pct)

    const ranks = {}
    countries.forEach((c, i) => { ranks[c.code] = i + 1 })

    return {
      minute: d.minute,
      label: `${d.minute}분`,
      KR: ranks.KR,
      JP: ranks.JP,
      US: ranks.US,
      TH: ranks.TH,
      // 툴팁용 실제 채팅 수
      KR_count: Math.round(d.chatCount * d.countries.KR / 100),
      JP_count: Math.round(d.chatCount * d.countries.JP / 100),
      US_count: Math.round(d.chatCount * d.countries.US / 100),
      TH_count: Math.round(d.chatCount * d.countries.TH / 100),
    }
  })
}

// 접속자 현황 데이터: 마지막(또는 피크) 분 기준
export function getViewerStatusData(streamingData) {
  // 피크 시점의 데이터 사용 (가장 높은 viewers)
  const peakMinute = streamingData.chatData.reduce((max, d) =>
    d.viewers > max.viewers ? d : max, streamingData.chatData[0]
  )
  const total = peakMinute.viewers
  const byCountry = Object.entries(peakMinute.viewersByCountry)
    .map(([code, count]) => ({
      code,
      label: COUNTRY_LABELS[code] || code,
      count,
      pct: Math.round(count / total * 100),
      color: COUNTRY_COLORS_HEX[code] || '#9CA3AF',
    }))
    .sort((a, b) => b.count - a.count)

  return { total, byCountry, peakMinute: peakMinute.minute }
}

// 인입/이탈 흐름 데이터
export function getEntryExitData(streamingData) {
  return streamingData.chatData.map(d => {
    const totalEntry = Object.values(d.entryExit).reduce((s, v) => s + v.entry, 0)
    const totalExit = Object.values(d.entryExit).reduce((s, v) => s + v.exit, 0)
    return {
      minute: d.minute,
      label: `${d.minute}분`,
      entry: totalEntry,
      exit: -totalExit, // 이탈은 음수로 표시
      viewers: d.viewers,
    }
  })
}

export { COUNTRY_COLORS, COUNTRY_COLORS_HEX, COUNTRY_LABELS }
