const fs = require('fs');
const data = JSON.parse(fs.readFileSync('src/data/streaming-chat.json', 'utf8'));

const hotMinutes = new Set(data.hotMoments.map(h => h.minute));

// 국가별 베이스 비율 (chatData의 countries와 유사하지만 접속자용)
function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

// chatData 확장
let prevViewers = { KR: 55000, JP: 32000, US: 18000, TH: 12000, CN: 8000 };

data.chatData.forEach((d, i) => {
  const isHot = hotMinutes.has(d.minute);
  const isPreHot = hotMinutes.has(d.minute + 1);
  const isPostHot = hotMinutes.has(d.minute - 1);

  // 동시접속자: 핫 모먼트에서 급증
  let baseViewers;
  if (isHot) {
    baseViewers = rand(165000, 190000);
  } else if (isPreHot || isPostHot) {
    baseViewers = rand(145000, 170000);
  } else {
    // 시간에 따라 점진적 증가 후 감소
    const progress = d.minute / 60;
    const curve = progress < 0.5
      ? 120000 + progress * 2 * 40000
      : 160000 - (progress - 0.5) * 2 * 20000;
    baseViewers = rand(Math.floor(curve - 10000), Math.floor(curve + 10000));
  }

  // 국가별 접속자: countries 비율 기반이되 약간 변동
  const countryPcts = d.countries;
  const viewersByCountry = {
    KR: Math.round(baseViewers * (countryPcts.KR + rand(-2, 2)) / 100),
    JP: Math.round(baseViewers * (countryPcts.JP + rand(-2, 2)) / 100),
    US: Math.round(baseViewers * (countryPcts.US + rand(-2, 2)) / 100),
    TH: Math.round(baseViewers * (countryPcts.TH + rand(-2, 2)) / 100),
  };
  viewersByCountry.CN = Math.round(baseViewers * rand(3, 8) / 100);

  const totalViewers = Object.values(viewersByCountry).reduce((s, v) => s + v, 0);

  // 유입/이탈: 핫 모먼트에서 유입 급증, 이탈 감소
  const entryExit = {};
  for (const [code, viewers] of Object.entries(viewersByCountry)) {
    const prev = prevViewers[code] || viewers;
    let entry, exit;
    if (isHot) {
      entry = rand(Math.round(viewers * 0.08), Math.round(viewers * 0.15));
      exit = rand(Math.round(viewers * 0.01), Math.round(viewers * 0.03));
    } else if (isPostHot) {
      entry = rand(Math.round(viewers * 0.03), Math.round(viewers * 0.06));
      exit = rand(Math.round(viewers * 0.04), Math.round(viewers * 0.07));
    } else {
      entry = rand(Math.round(viewers * 0.02), Math.round(viewers * 0.05));
      exit = rand(Math.round(viewers * 0.02), Math.round(viewers * 0.04));
    }
    entryExit[code] = { entry, exit };
  }

  d.viewers = totalViewers;
  d.viewersByCountry = viewersByCountry;
  d.entryExit = entryExit;

  prevViewers = { ...viewersByCountry };
});

// hotMoments 확장
data.hotMoments.forEach(hm => {
  const chatItem = data.chatData.find(d => d.minute === hm.minute);
  if (!chatItem) return;

  hm.peakViewers = chatItem.viewers;
  hm.viewersByCountry = { ...chatItem.viewersByCountry };

  // 유입률/이탈률: 전분 대비
  const prevItem = data.chatData.find(d => d.minute === hm.minute - 1);
  if (prevItem) {
    const totalEntry = Object.values(chatItem.entryExit).reduce((s, v) => s + v.entry, 0);
    const totalExit = Object.values(chatItem.entryExit).reduce((s, v) => s + v.exit, 0);
    hm.entryRate = Number((totalEntry / prevItem.viewers * 100).toFixed(1));
    hm.exitRate = Number((totalExit / prevItem.viewers * 100).toFixed(1));
  } else {
    hm.entryRate = 8.5;
    hm.exitRate = 1.2;
  }
});

fs.writeFileSync('src/data/streaming-chat.json', JSON.stringify(data, null, 2));

// 검증
console.log('chatData count:', data.chatData.length);
console.log('sample (minute 8):', JSON.stringify(data.chatData[8], null, 2).slice(0, 300));
console.log('hotMoment sample:', JSON.stringify(data.hotMoments[0], null, 2).slice(0, 300));
console.log('All chatData have viewers:', data.chatData.every(d => d.viewers > 0));
console.log('All chatData have viewersByCountry:', data.chatData.every(d => d.viewersByCountry && d.viewersByCountry.KR > 0));
console.log('All chatData have entryExit:', data.chatData.every(d => d.entryExit && d.entryExit.KR));
console.log('All hotMoments have peakViewers:', data.hotMoments.every(h => h.peakViewers > 0));
