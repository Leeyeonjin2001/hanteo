import { useState, useMemo } from 'react'
import videosData from '../data/youtube-videos.json'
import SegmentHeatmap from '../components/youtube/SegmentHeatmap'
import SentimentChart from '../components/youtube/SentimentChart'
import {
  getEngagementRate, formatDuration,
  CATEGORY_COLORS, CATEGORY_LABELS,
} from '../utils/youtubeDataUtils'

// 감정 색상
const SENTIMENT_COLORS = { positive: '#0E9F6E', negative: '#F05252', neutral: '#9CA3AF' }
const SENTIMENT_LABELS = { positive: '긍정', negative: '부정', neutral: '중립' }

// 댓글 카드
function CommentCard({ comment }) {
  const sentimentColor = SENTIMENT_COLORS[comment.sentiment]
  return (
    <div style={{
      padding: '16px',
      borderBottom: '1px solid #F3F4F6',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '32px', height: '32px', borderRadius: '50%',
            backgroundColor: '#E5E7EB', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '13px', fontWeight: 600, color: '#6B7280',
          }}>
            {comment.author.charAt(1).toUpperCase()}
          </div>
          <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-primary)' }}>{comment.author}</span>
          <span style={{ fontSize: '12px', color: '#9CA3AF' }}>{comment.daysAgo}일 전</span>
        </div>
        <span style={{
          padding: '2px 8px', fontSize: '11px', fontWeight: 500,
          borderRadius: '4px', backgroundColor: `${sentimentColor}15`, color: sentimentColor,
        }}>
          {SENTIMENT_LABELS[comment.sentiment]}
        </span>
      </div>
      <p style={{ fontSize: '13px', color: 'var(--color-text-primary)', lineHeight: '1.5', margin: '0 0 8px 40px', whiteSpace: 'pre-line' }}>
        {comment.text}
      </p>
      <div style={{ display: 'flex', gap: '16px', marginLeft: '40px', fontSize: '12px', color: '#9CA3AF' }}>
        <span>👍 {comment.likes >= 10000 ? `${(comment.likes / 10000).toFixed(1)}만` : comment.likes >= 1000 ? `${(comment.likes / 1000).toFixed(1)}천` : comment.likes}</span>
        {comment.replies > 0 && <span>답글 {comment.replies}개</span>}
        {comment.language && <span style={{
          padding: '1px 6px', fontSize: '10px', borderRadius: '3px',
          backgroundColor: '#F3F4F6', color: '#6B7280', textTransform: 'uppercase',
        }}>{comment.language}</span>}
      </div>
    </div>
  )
}

// 댓글 언어 분포 바
function LanguageBar({ languageBreakdown }) {
  const colors = { en: '#1C64F2', ko: '#0E9F6E', ja: '#F05252', es: '#C27803', pt: '#7E3AF2', th: '#E74694', other: '#9CA3AF' }
  const labels = { en: '영어', ko: '한국어', ja: '일본어', es: '스페인어', pt: '포르투갈어', th: '태국어', other: '기타' }
  const entries = Object.entries(languageBreakdown)

  return (
    <div>
      <div style={{ display: 'flex', height: '8px', borderRadius: '9999px', overflow: 'hidden', marginBottom: '12px' }}>
        {entries.map(([lang, pct]) => (
          <div key={lang} style={{ width: `${pct}%`, backgroundColor: colors[lang] || '#9CA3AF' }} />
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
        {entries.map(([lang, pct]) => (
          <div key={lang} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#6B7280' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: colors[lang] || '#9CA3AF' }} />
            <span>{labels[lang] || lang} {pct}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// 키워드 태그 클라우드
function KeywordTags({ keywords }) {
  const sizes = [16, 15, 14, 13, 13, 12, 12, 12, 11, 11]
  const opacities = [1, 0.95, 0.9, 0.85, 0.8, 0.75, 0.7, 0.65, 0.6, 0.55]
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
      {keywords.map((kw, i) => (
        <span key={kw} style={{
          padding: '4px 12px', borderRadius: '9999px',
          backgroundColor: `rgba(28, 100, 242, ${opacities[i] * 0.12})`,
          color: '#1C64F2', fontSize: `${sizes[i] || 11}px`, fontWeight: i < 3 ? 600 : 500,
        }}>
          {kw}
        </span>
      ))}
    </div>
  )
}

// 영상 카드 (목록용)
function VideoListCard({ video, onClick }) {
  const formatViews = (v) => v >= 10000 ? `${(v / 10000).toFixed(0)}만` : `${(v / 1000).toFixed(1)}천`
  return (
    <div
      onClick={onClick}
      className="cursor-pointer transition-all duration-300"
      style={{
        backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '24px',
        border: '1px solid #F3F4F6', boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* 썸네일 (유튜브 임베드 이미지) */}
      <div style={{
        position: 'relative', width: '100%', paddingBottom: '56.25%',
        borderRadius: '12px', overflow: 'hidden', marginBottom: '16px',
        backgroundColor: '#000',
      }}>
        <img
          src={`https://img.youtube.com/vi/${video.url.split('v=')[1]?.split('&')[0]}/hqdefault.jpg`}
          alt={video.title}
          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div style={{
          position: 'absolute', bottom: '8px', right: '8px',
          backgroundColor: 'rgba(0,0,0,0.8)', color: '#FFF',
          padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 600,
        }}>
          {formatDuration(video.duration)}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
        <span style={{
          padding: '3px 10px', fontSize: '12px', fontWeight: 500,
          borderRadius: '6px', color: '#FFF', backgroundColor: CATEGORY_COLORS[video.category],
        }}>
          {CATEGORY_LABELS[video.category]}
        </span>
        <span style={{ fontSize: '12px', color: '#9CA3AF' }}>{video.channel} · 구독자 {video.subscribers}</span>
      </div>
      <h4 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-text-primary)', margin: '0 0 4px 0' }}>
        {video.title}
      </h4>
      <p style={{ fontSize: '12px', color: '#9CA3AF', margin: '0 0 14px 0' }}>{video.subtitle}</p>
      <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: 'var(--color-text-secondary)', marginBottom: '14px' }}>
        <span>조회수 {formatViews(video.views)}</span>
        <span>좋아요 {formatViews(video.likes)}</span>
        <span>댓글 {video.comments >= 10000 ? `${(video.comments / 10000).toFixed(0)}만` : video.comments.toLocaleString()}</span>
      </div>
      {/* 감정 미니 프로그레스 */}
      <div style={{ display: 'flex', height: '6px', borderRadius: '9999px', overflow: 'hidden' }}>
        <div style={{ width: `${video.sentimentBreakdown.positive}%`, backgroundColor: '#0E9F6E' }} />
        <div style={{ width: `${video.sentimentBreakdown.neutral}%`, backgroundColor: '#9CA3AF' }} />
        <div style={{ width: `${video.sentimentBreakdown.negative}%`, backgroundColor: '#F05252' }} />
      </div>
    </div>
  )
}

export default function YoutubeAnalysis() {
  const [selectedVideo, setSelectedVideo] = useState(null)
  const [urlInput, setUrlInput] = useState('')

  const handleAnalyze = () => {
    if (urlInput.trim()) {
      setSelectedVideo(videosData[0])
    }
  }

  // 분석 전 - URL 입력 + 영상 목록 화면
  if (!selectedVideo) {
    return (
      <div style={{ minWidth: 0 }}>
        <div style={{ marginBottom: '28px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-text-primary)', margin: 0 }}>유튜브 분석</h2>
          <p style={{ margin: '6px 0 0 0', fontSize: '14px', color: 'var(--color-text-secondary)' }}>유튜브 콘텐츠의 글로벌 팬 반응과 댓글 감정을 AI로 분석합니다</p>
        </div>

        {/* URL 입력 */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '40px' }}>
          <input
            type="text"
            value={urlInput}
            onChange={e => setUrlInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAnalyze()}
            placeholder="유튜브 URL을 입력하세요..."
            style={{
              flex: 1, minWidth: 0, padding: '14px 20px', fontSize: '14px',
              backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '12px',
              color: 'var(--color-text-primary)', outline: 'none',
            }}
          />
          <button
            onClick={handleAnalyze}
            style={{
              padding: '14px 28px', fontSize: '14px', fontWeight: 600,
              color: '#FFFFFF', borderRadius: '12px', border: 'none', cursor: 'pointer',
              background: 'var(--gradient-primary)', whiteSpace: 'nowrap',
            }}
          >
            분석
          </button>
        </div>

        {/* 최근 분석 영상 - 2개 카드 */}
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text-primary)', margin: '0 0 20px 0' }}>최근 분석 영상</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}>
            {videosData.map(v => (
              <VideoListCard key={v.id} video={v} onClick={() => setSelectedVideo(v)} />
            ))}
          </div>
        </div>
      </div>
    )
  }

  // 분석 결과 뷰
  const video = selectedVideo
  const formatVal = (v) => v >= 10000 ? `${(v / 10000).toFixed(0)}만` : v >= 1000 ? `${(v / 1000).toFixed(1)}천` : v.toLocaleString()

  return (
    <div style={{ minWidth: 0 }}>
      <div style={{ marginBottom: '28px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-text-primary)', margin: 0 }}>유튜브 분석</h2>
        <p style={{ margin: '6px 0 0 0', fontSize: '14px', color: 'var(--color-text-secondary)' }}>유튜브 콘텐츠의 글로벌 팬 반응과 댓글 감정을 AI로 분석합니다</p>
      </div>

      {/* 뒤로가기 + 영상 헤더 */}
      <div style={{
        backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '24px',
        border: '1px solid #F3F4F6', boxShadow: 'var(--shadow-card)', marginBottom: '32px',
      }}>
        <button
          onClick={() => setSelectedVideo(null)}
          className="transition-colors"
          style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '16px', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
        >
          <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          영상 목록으로
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <span style={{
            padding: '3px 10px', fontSize: '12px', fontWeight: 500,
            borderRadius: '6px', color: '#FFF', backgroundColor: CATEGORY_COLORS[video.category],
          }}>
            {CATEGORY_LABELS[video.category]}
          </span>
          <span style={{ fontSize: '12px', color: '#9CA3AF' }}>{video.channel} · 구독자 {video.subscribers}</span>
        </div>
        <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-text-primary)', margin: '0 0 4px 0' }}>
          {video.title}
        </h3>
        <p style={{ fontSize: '13px', color: '#9CA3AF', margin: '0 0 24px 0' }}>{video.subtitle}</p>

        {/* 유튜브 임베드 플레이어 */}
        <div style={{
          position: 'relative', width: '100%', paddingBottom: '56.25%',
          borderRadius: '12px', overflow: 'hidden', marginBottom: '24px',
          backgroundColor: '#000',
        }}>
          <iframe
            src={`https://www.youtube.com/embed/${video.url.split('v=')[1]?.split('&')[0]}`}
            title={video.title}
            style={{
              position: 'absolute', top: 0, left: 0,
              width: '100%', height: '100%', border: 'none',
            }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '12px' }}>
          {[
            { label: '조회수', value: formatVal(video.views) },
            { label: '좋아요', value: formatVal(video.likes) },
            { label: '댓글', value: formatVal(video.comments) },
            { label: '참여율', value: `${getEngagementRate(video)}%` },
            { label: '길이', value: formatDuration(video.duration) },
          ].map(item => (
            <div key={item.label} style={{
              textAlign: 'center', padding: '14px 8px',
              backgroundColor: '#F9FAFB', borderRadius: '12px',
            }}>
              <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-text-primary)' }}>{item.value}</div>
              <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>{item.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 히트맵 */}
      <div style={{ marginBottom: '32px' }}>
        <SegmentHeatmap video={video} />
      </div>

      {/* 감정 분석 + 댓글 언어/키워드 2열 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px', marginBottom: '32px' }}>
        <SentimentChart video={video} />

        {/* 댓글 인사이트 카드 */}
        <div style={{
          backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '24px',
          border: '1px solid #F3F4F6', boxShadow: 'var(--shadow-card)',
        }}>
          <h4 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text-primary)', margin: '0 0 20px 0' }}>
            댓글 인사이트
          </h4>

          <div style={{ marginBottom: '24px' }}>
            <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              언어 분포
            </div>
            <LanguageBar languageBreakdown={video.commentSentiment.languageBreakdown} />
          </div>

          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              주요 키워드
            </div>
            <KeywordTags keywords={video.commentSentiment.topKeywords} />
          </div>
        </div>
      </div>

      {/* 인기 댓글 섹션 */}
      <div style={{
        backgroundColor: '#FFFFFF', borderRadius: '16px',
        border: '1px solid #F3F4F6', boxShadow: 'var(--shadow-card)',
        overflow: 'hidden',
      }}>
        <div style={{ padding: '24px 24px 0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h4 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text-primary)', margin: 0 }}>
            인기 댓글 TOP {video.topComments.length}
          </h4>
          <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
            <span>전체 댓글 <strong style={{ color: 'var(--color-text-primary)' }}>{formatVal(video.commentSentiment.total)}</strong></span>
            <span style={{ color: '#0E9F6E' }}>긍정 {((video.commentSentiment.positive / video.commentSentiment.total) * 100).toFixed(0)}%</span>
            <span style={{ color: '#F05252' }}>부정 {((video.commentSentiment.negative / video.commentSentiment.total) * 100).toFixed(0)}%</span>
          </div>
        </div>
        <div style={{ marginTop: '16px' }}>
          {video.topComments.map(comment => (
            <CommentCard key={comment.id} comment={comment} />
          ))}
        </div>
      </div>
    </div>
  )
}
