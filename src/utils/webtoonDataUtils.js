// 웹툰 댓글 데이터 처리 유틸리티
// timestamp는 UTC로 저장되어 있으므로, 시간대별 분석 시 현지 시간 변환 필요

const COUNTRY_UTC_OFFSET = {
  KR: 9,
  JP: 9,
  US: -5,
  TH: 7,
  CN: 8,
};

const COUNTRY_LABELS = {
  KR: '한국',
  JP: '일본',
  US: '미국',
  TH: '태국',
  CN: '중국',
};

function filterComments(comments, filters = {}) {
  let filtered = comments;
  if (filters.title && filters.title !== '전체') {
    filtered = filtered.filter(c => c.title === filters.title);
  }
  if (filters.country) {
    filtered = filtered.filter(c => c.country === filters.country);
  }
  return filtered;
}

// F1-1: 시간대별 댓글량 분포 (각 국가 현지 시간 기준으로 변환)
export function getHourlyDistribution(comments, filters = {}) {
  const filtered = filterComments(comments, filters);
  const hours = Array.from({ length: 24 }, (_, i) => ({ hour: i, count: 0 }));

  filtered.forEach(c => {
    const utcHour = new Date(c.timestamp).getUTCHours();
    const offset = COUNTRY_UTC_OFFSET[c.country] || 0;
    const localHour = (utcHour + offset + 24) % 24;
    hours[localHour].count++;
  });

  // 피크 시간대 판별 (상위 25% 이상이면 피크)
  const maxCount = Math.max(...hours.map(h => h.count));
  const threshold = maxCount * 0.6;
  return hours.map(h => ({
    ...h,
    label: `${h.hour}시`,
    isPeak: h.count >= threshold,
  }));
}

// F1-2: 감정 비율 (긍정/부정/중립)
export function getSentimentBreakdown(comments, filters = {}) {
  const filtered = filterComments(comments, filters);
  const total = filtered.length;
  if (total === 0) return [];

  const counts = { positive: 0, negative: 0, neutral: 0 };
  filtered.forEach(c => { counts[c.sentiment]++; });

  return [
    { name: '긍정', value: counts.positive, percentage: Math.round(counts.positive / total * 100), color: '#0E9F6E' },
    { name: '부정', value: counts.negative, percentage: Math.round(counts.negative / total * 100), color: '#F05252' },
    { name: '중립', value: counts.neutral, percentage: Math.round(counts.neutral / total * 100), color: '#9CA3AF' },
  ];
}

// F1-3: 국가별 감정 비교
export function getCountryComparison(comments, filters = {}) {
  const filtered = filterComments(comments, filters);
  const countries = [...new Set(filtered.map(c => c.country))].sort();

  return countries.map(country => {
    const countryData = filtered.filter(c => c.country === country);
    const total = countryData.length;
    if (total === 0) return null;

    const pos = countryData.filter(c => c.sentiment === 'positive').length;
    const neg = countryData.filter(c => c.sentiment === 'negative').length;
    const neu = countryData.filter(c => c.sentiment === 'neutral').length;

    return {
      country,
      label: COUNTRY_LABELS[country] || country,
      positive: Math.round(pos / total * 100),
      negative: Math.round(neg / total * 100),
      neutral: Math.round(neu / total * 100),
      total,
    };
  }).filter(Boolean);
}

// F1-4: 회차별 감정 추이
export function getEpisodeTrend(comments, filters = {}) {
  const filtered = filterComments(comments, filters);
  const episodes = {};

  filtered.forEach(c => {
    if (!episodes[c.episode]) {
      episodes[c.episode] = { total: 0, positive: 0 };
    }
    episodes[c.episode].total++;
    if (c.sentiment === 'positive') episodes[c.episode].positive++;
  });

  return Array.from({ length: 20 }, (_, i) => {
    const ep = i + 1;
    const data = episodes[ep] || { total: 0, positive: 0 };
    return {
      episode: ep,
      positiveRate: data.total > 0 ? Math.round(data.positive / data.total * 100) : 0,
      total: data.total,
    };
  });
}

// 작품별 회차 추이 (2개 라인)
export function getEpisodeTrendByTitle(comments) {
  const result = Array.from({ length: 20 }, (_, i) => ({ episode: i + 1 }));

  const titles = [...new Set(comments.map(c => c.title))];
  titles.forEach(title => {
    const titleComments = comments.filter(c => c.title === title);
    const episodes = {};
    titleComments.forEach(c => {
      if (!episodes[c.episode]) episodes[c.episode] = { total: 0, positive: 0 };
      episodes[c.episode].total++;
      if (c.sentiment === 'positive') episodes[c.episode].positive++;
    });

    const key = title === '나 혼자만 레벨업' ? 'soloLeveling' : 'towerOfGod';
    result.forEach(r => {
      const data = episodes[r.episode] || { total: 0, positive: 0 };
      r[key] = data.total > 0 ? Math.round(data.positive / data.total * 100) : 0;
    });
  });

  return result;
}

export { COUNTRY_LABELS };
