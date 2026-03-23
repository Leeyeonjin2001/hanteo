const fs = require('fs');

const titles = ['나 혼자만 레벨업', '신의 탑'];

// 국가별 설정: 댓글 수, 감정 비율, 현지 피크 시간대, UTC 오프셋
const countryConfig = {
  KR: { count: 250, posRate: 0.60, negRate: 0.20, neuRate: 0.20, peakHours: [18,19,20,21,22,23], utcOffset: 9 },
  JP: { count: 250, posRate: 0.75, negRate: 0.10, neuRate: 0.15, peakHours: [22,23,0,1,2], utcOffset: 9 },
  US: { count: 250, posRate: 0.45, negRate: 0.30, neuRate: 0.25, peakHours: [8,9,10,11,12], utcOffset: -5 },
  TH: { count: 250, posRate: 0.70, negRate: 0.15, neuRate: 0.15, peakHours: [14,15,16,17,18], utcOffset: 7 },
  CN: { count: 200, posRate: 0.65, negRate: 0.15, neuRate: 0.20, peakHours: [20,21,22,23], utcOffset: 8 },
};

// 국가별 댓글 풀 (각 30개 이상)
const commentPools = {
  KR: {
    positive: [
      "이번 화 미쳤다 개추", "소름 돋았다 진짜", "작가님 천재인 듯", "설레는 댓글창 열기",
      "이 전개 실화냐 ㄷㄷ", "역대급 회차다 진짜", "아 이거 넷플릭스에서 해야 함", "개꿀잼 ㅋㅋㅋ",
      "와 작화 미쳤다", "이 장면에서 울었다", "나만 소름 돋은 거 아니지?", "드디어 진짜 시작이다",
      "이 만화 추천한 친구한테 감사", "매주 이 시간만 기다림", "보는 내내 심장 쿵쿵",
      "작가가 이 작품을 버렸다는걸 표현한거네요 역시 작가님", "결국 이렇게 되는구나.. 소름",
      "대사 하나하나가 명대사다", "이건 레전드로 남을 듯", "진짜 미친 전개 ㅋㅋㅋㅋ",
      "아니 이걸 어떻게 생각해내냐", "다음 주가 너무 기다려진다", "중간에 체스말 잃어버리는 전개.. 하.. 소름",
      "이 캐릭터 성장 과정 진짜 좋다", "1화부터 정주행 각", "작화 퀄리티 갈수록 올라감",
      "이번 화 BEST 각이다", "ㅋㅋㅋ 반전 실화냐", "감정선이 미쳤다", "이 웹툰 없으면 어떡하나",
      "진짜 매주 행복해지는 웹툰", "올해 최고의 웹툰 확정"
    ],
    negative: [
      "이번 화 좀 별로다", "전개가 너무 느려 답답하다", "작화 퀄리티 떨어졌다", "기대에 못 미쳤다",
      "스토리가 산으로 간다", "이 캐릭터 왜 갑자기 이래", "뭔가 아쉽다", "전작이 더 나았다",
      "설정에 오류가 있는 거 아닌가", "이건 좀 무리수 아님?", "요즘 재미없어졌다",
      "전개가 뻔하다", "기다린 거에 비해 별로", "작가 번아웃 온 거 같다",
      "이 전개 납득이 안 됨", "캐릭터 붕괴 심하다"
    ],
    neutral: [
      "오늘도 정주행", "다음 화 언제?", "이 캐릭터 뭐지", "음... 좀 더 봐야 알겠다",
      "무난하네", "그냥 그래", "의외의 전개", "이게 복선인가", "보는 중",
      "흠 이해가 안 되는 부분", "1화부터 다시 읽어야 하나", "이 떡밥 회수 언제 해주나",
      "오늘 업데이트 확인하러 왔다", "아직 판단하기 이르다"
    ]
  },
  JP: {
    positive: [
      "今回の展開は鳥肌もの！", "作者天才すぎる", "毎週楽しみにしてます", "泣いた...マジで泣いた",
      "神回確定", "すごい！最高だ！", "面白すぎる", "作画がすごい", "次回が楽しみ", "感動した",
      "これは名作", "素晴らしい展開", "このシーン最高", "伝説的な回", "ウェブトゥーンの最高峰",
      "没入感がすごい", "キャラの魅力がやばい", "ストーリーが素晴らしい", "今回は最高",
      "見ている間ずっと鳥肌", "作画レベル上がってる", "毎週の楽しみ", "涙腺崩壊した",
      "これはアニメ化してほしい", "読み返しても面白い", "展開が読めなくて最高",
      "キャラの成長が素晴らしい", "このセリフ好き", "天才的な伏線回収", "韓国ウェブトゥーン最強",
      "友達に勧めたら大好評", "今期一番面白い"
    ],
    negative: [
      "今回はちょっと...", "展開が遅い", "作画が落ちた気がする", "期待外れだった",
      "う〜ん微妙", "前の方が面白かった", "ちょっと無理がある", "テンポ悪い",
      "このキャラの扱いが残念", "もう少し頑張ってほしい"
    ],
    neutral: [
      "今日も読破", "次回はいつ？", "このキャラは？", "もう少し見てみよう", "まあまあかな",
      "普通だね", "意外な展開", "伏線かな", "読んでる途中", "ふむ...よく分からない",
      "アップデート確認", "考察が必要", "前回の続きか", "展開を見守ろう"
    ]
  },
  US: {
    positive: [
      "The plot twist was insane!", "Tower of God never misses", "GOAT webtoon no debate",
      "This is amazing!", "Best chapter ever", "The art is incredible", "Can't wait for next week",
      "So good omg", "Absolutely legendary", "Peak fiction right here", "This hits different",
      "Masterpiece in the making", "Love this series so much", "Best scene ever written",
      "Goated chapter fr fr", "Author is a genius", "Webtoon of the year easily",
      "So immersive I forgot to breathe", "Character development is chef's kiss",
      "Story is top tier", "This chapter slaps hard", "Pure perfection no notes",
      "Chills the entire time reading this", "Just binged the whole thing 10/10",
      "The worldbuilding is insane", "Every panel is a wallpaper", "This manhwa goes crazy",
      "How does the author keep topping himself", "Recommending this to everyone I know",
      "Solo Leveling supremacy", "The foreshadowing pays off beautifully"
    ],
    negative: [
      "Mid chapter tbh", "Honestly the pacing feels off this arc", "Art quality dropped fr",
      "Disappointed with this one", "Story makes no sense anymore", "This character is so annoying",
      "Not feeling this arc at all", "Could be so much better", "Previous arc was way better",
      "Plot hole alert", "Worst chapter in a while", "Getting kinda boring ngl",
      "Dropped in quality lately", "Predictable twist", "Writing feels lazy this week",
      "Overhyped imo", "The power scaling makes no sense"
    ],
    neutral: [
      "Just binge-read this whole thing", "When's the next chapter dropping?",
      "Who is this character again?", "Need more context on this subplot",
      "It was okay I guess", "Decent chapter nothing special", "Unexpected twist for sure",
      "Is this foreshadowing something?", "Currently reading through season 2",
      "Hmm not sure how I feel about this", "Waiting for the next update",
      "Interesting direction", "Let's see where this goes"
    ]
  },
  TH: {
    positive: [
      "ตอนนี้สุดยอดมาก!", "รอทุกสัปดาห์เลย", "อ่านแล้วน้ำตาไหล", "เนื้อเรื่องดีมากค่ะ",
      "ชอบตัวละครนี้ที่สุด", "สนุกสุดๆ", "ภาพสวยมาก", "รอตอนต่อแทบไม่ไหว", "ซึ้งมากเลย",
      "นี่คือผลงานชิ้นเอก", "ขนลุกเลยค่ะ", "เรื่องราวดีมากๆ", "ยอดเยี่ยมมาก",
      "ฉากนี้ดีที่สุดเลย", "ตอนนี้ตำนานเลย", "นักเขียนอัจฉริยะ", "เว็บตูนแห่งปี",
      "ดื่มด่ำมากค่ะ", "ตัวละครน่ารักมาก", "เนื้อเรื่องแน่นมาก", "ตอนนี้สุดยอด",
      "แนะนำเพื่อนไปแล้วทุกคนชอบ", "อ่านซ้ำกี่รอบก็ไม่เบื่อ", "ติดตามมาตั้งแต่ตอนแรก",
      "พล็อตเรื่องเทพมาก", "ฉากแอคชั่นสุดมัน", "ร้องไห้ตอนอ่าน", "ภาพวาดสวยขึ้นเรื่อยๆ",
      "รักเว็บตูนเรื่องนี้มากค่ะ", "ดีใจที่ได้อ่าน", "ตอนนี้ฟินมาก"
    ],
    negative: [
      "ตอนนี้ธรรมดาไปหน่อย", "เนื้อเรื่องช้าไปนะ", "ภาพไม่ดีเท่าที่ผ่านมา",
      "ผิดหวังนิดหน่อยค่ะ", "เรื่องเริ่มวกวนแล้ว", "ไม่สนุกเท่าตอนก่อน",
      "ตัวละครนี้ทำไมเป็นแบบนี้", "ดูเร่งไปหน่อย", "อยากให้ดีกว่านี้",
      "เนื้อเรื่องไม่สมเหตุสมผล"
    ],
    neutral: [
      "อ่านจบแล้ว", "ตอนต่อเมื่อไหร่คะ", "ตัวละครนี้คือใคร", "ต้องดูต่อก่อน",
      "ก็โอเคนะ", "ธรรมดาค่ะ", "พลิกผันดีเหมือนกัน", "นี่เป็นการปูเรื่องหรือเปล่า",
      "กำลังอ่านอยู่ค่ะ", "อืม...ไม่แน่ใจ", "รออัปเดต", "น่าสนใจดี",
      "ยังไม่ตัดสินใจค่ะ", "เดี๋ยวดูไปก่อน"
    ]
  },
  CN: {
    positive: [
      "这一话太精彩了！", "作者是天才吧", "每周都在等更新", "剧情神展开", "看哭了真的",
      "太好看了吧", "画风越来越好了", "这个角色塑造太棒了", "爆推这部漫画", "巅峰之作",
      "这集燃爆了", "全程鸡皮疙瘩", "追了这么久值了", "名场面诞生", "看完心情特别好",
      "强烈推荐给朋友们", "这部真的是神作", "期待动画化", "打斗场面太帅了", "感动到不行",
      "故事线太精彩了", "人物成长描写很细腻", "每一格都是壁纸", "韩漫天花板",
      "终于等到更新了", "这个伏笔太强了", "作者的想象力太厉害了", "年度最佳漫画",
      "一口气看完停不下来", "太上头了"
    ],
    negative: [
      "这话有点无聊", "节奏太慢了", "画质下降了", "有点失望", "剧情开始拖了",
      "不如之前好看", "这个设定有bug", "强行展开", "期待太高结果一般",
      "这个角色写崩了"
    ],
    neutral: [
      "刚看完", "下一话什么时候更新？", "这个角色是谁来着", "还需要再看看",
      "一般吧", "马马虎虎", "意料之外的展开", "这是伏笔吗", "正在追",
      "不太确定怎么评价", "等更新中", "有点意思", "先观望", "看到哪了"
    ]
  }
};

const comments = [];
let id = 1;
const now = Date.now();
const thirtyDays = 30 * 24 * 60 * 60 * 1000;

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// 현지 피크 시간(localHour)을 UTC 시간으로 변환
function localToUtcHour(localHour, utcOffset) {
  let utcHour = localHour - utcOffset;
  if (utcHour < 0) utcHour += 24;
  if (utcHour >= 24) utcHour -= 24;
  return utcHour;
}

for (const [country, config] of Object.entries(countryConfig)) {
  const { count, posRate, negRate, peakHours, utcOffset } = config;
  const pool = commentPools[country];

  // 각 작품에 균등 분배
  const perTitle = country === 'CN' ? 100 : 125;

  for (const title of titles) {
    // 감정 분배
    const posCount = Math.round(perTitle * posRate);
    const negCount = Math.round(perTitle * negRate);
    const neuCount = perTitle - posCount - negCount;

    const sentiments = [
      ...Array(posCount).fill('positive'),
      ...Array(negCount).fill('negative'),
      ...Array(neuCount).fill('neutral')
    ];

    // 셔플 감정
    for (let i = sentiments.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [sentiments[i], sentiments[j]] = [sentiments[j], sentiments[i]];
    }

    for (let i = 0; i < perTitle; i++) {
      const sentiment = sentiments[i];
      const content = pick(pool[sentiment]);

      // 시간대: 70% 피크(현지 시간 기준), 30% 랜덤
      let localHour;
      if (Math.random() < 0.7) {
        localHour = pick(peakHours);
      } else {
        localHour = rand(0, 23);
      }

      // 현지→UTC 변환
      const utcHour = localToUtcHour(localHour, utcOffset);

      const dayOffset = rand(0, 29);
      const date = new Date(now - dayOffset * 24 * 60 * 60 * 1000);
      date.setUTCHours(utcHour, rand(0, 59), rand(0, 59), 0);

      const episode = rand(1, 20);

      // likes/dislikes/replies
      const likes = rand(10, 5000);
      const dislikes = rand(0, 200);
      const replies = rand(0, 150);

      comments.push({
        id: id++,
        content,
        timestamp: date.toISOString(),
        country,
        sentiment,
        title,
        episode,
        likes,
        dislikes,
        replies,
        isBest: false
      });
    }
  }
}

// isBest 설정: 국가별 상위 5개 (likes 기준)
const countries = Object.keys(countryConfig);
for (const country of countries) {
  const countryComments = comments.filter(c => c.country === country);
  countryComments.sort((a, b) => b.likes - a.likes);
  for (let i = 0; i < 5 && i < countryComments.length; i++) {
    countryComments[i].isBest = true;
    countryComments[i].likes = rand(1000, 5000); // BEST는 1000 이상 보장
  }
}

// 전체 셔플
for (let i = comments.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [comments[i], comments[j]] = [comments[j], comments[i]];
}

fs.writeFileSync('src/data/webtoon-comments.json', JSON.stringify(comments, null, 2));

// 검증 출력
console.log('Total:', comments.length);
console.log('');
countries.forEach(c => {
  const cData = comments.filter(x => x.country === c);
  const pos = cData.filter(x => x.sentiment === 'positive').length;
  const neg = cData.filter(x => x.sentiment === 'negative').length;
  const neu = cData.filter(x => x.sentiment === 'neutral').length;
  const best = cData.filter(x => x.isBest).length;

  // 시간대 패턴 검증 (현지 시간 기준)
  const cfg = countryConfig[c];
  const inPeak = cData.filter(d => {
    const utcHour = new Date(d.timestamp).getUTCHours();
    const localHour = (utcHour + cfg.utcOffset + 24) % 24;
    return cfg.peakHours.includes(localHour);
  }).length;
  const peakPct = Math.round(inPeak / cData.length * 100);

  console.log(`${c}: total=${cData.length} pos=${Math.round(pos/cData.length*100)}% neg=${Math.round(neg/cData.length*100)}% neu=${Math.round(neu/cData.length*100)}% | peak=${peakPct}% | isBest=${best}`);
});
