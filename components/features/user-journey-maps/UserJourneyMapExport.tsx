'use client'

import { UserJourneyMap, JourneyStage } from '@/lib/types/database'
import { forwardRef, useMemo } from 'react'

interface UserJourneyMapExportProps {
  journeyMap: UserJourneyMap
}

// Fixed size for A4 landscape (1400x990px maintains ~1.414 ratio)
const EXPORT_WIDTH = 1400
const EXPORT_HEIGHT = 990

// Helper to create bezier curve path for emotion line
function createEmotionCurvePath(stages: JourneyStage[], width: number, height: number) {
  if (stages.length === 0) return { path: '', points: [] }

  const paddingTop = 40
  const paddingBottom = 40
  const paddingLeft = 60
  const paddingRight = 40

  const availableWidth = width - paddingLeft - paddingRight
  const availableHeight = height - paddingTop - paddingBottom

  const points = stages.map((stage, index) => {
    const x = paddingLeft + (index / Math.max(stages.length - 1, 1)) * availableWidth
    const normalizedEmotion = (stage.emotions - 1) / 4 // 0 to 1
    const y = paddingTop + availableHeight - normalizedEmotion * availableHeight
    return { x, y, emotion: stage.emotions }
  })

  if (points.length === 0) return { path: '', points: [] }

  let path = `M ${points[0].x} ${points[0].y}`

  // Create smooth cubic bezier curves
  const tension = 0.3
  for (let i = 0; i < points.length - 1; i++) {
    const current = points[i]
    const next = points[i + 1]
    const cp1x = current.x + (next.x - current.x) * tension
    const cp1y = current.y
    const cp2x = next.x - (next.x - current.x) * tension
    const cp2y = next.y
    path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${next.x} ${next.y}`
  }

  return { path, points, paddingTop, paddingBottom, paddingLeft, paddingRight, width, height }
}

export const UserJourneyMapExport = forwardRef<HTMLDivElement, UserJourneyMapExportProps>(
  ({ journeyMap }, ref) => {
    const emotionCurvePath = useMemo(
      () => createEmotionCurvePath(journeyMap.stages, EXPORT_WIDTH - 120, 300),
      [journeyMap.stages]
    )

    return (
      <div
        ref={ref}
        style={{
          position: 'absolute',
          left: '-9999px',
          top: '-9999px',
          width: `${EXPORT_WIDTH}px`,
          height: `${EXPORT_HEIGHT}px`,
          backgroundColor: '#ffffff',
          fontFamily: 'Arial, sans-serif',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{ padding: '30px 40px 20px', borderBottom: '2px solid rgb(229, 231, 235)' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold', margin: '0 0 8px 0', color: 'rgb(17, 24, 39)' }}>
            {journeyMap.title}
          </h1>
          {journeyMap.description && (
            <p style={{ fontSize: '14px', color: 'rgb(107, 114, 128)', margin: 0 }}>
              {journeyMap.description}
            </p>
          )}
        </div>

        {/* Main Content */}
        <div style={{ padding: '20px 40px' }}>
          {/* Emotional Journey Curve */}
          <div style={{ marginBottom: '30px', position: 'relative' }}>
            <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '15px', color: 'rgb(17, 24, 39)' }}>
              Emotional Journey
            </h2>
            <div style={{ position: 'relative', height: '300px' }}>
              {/* Y-axis labels */}
              <div style={{ position: 'absolute', left: '20px', top: 0, bottom: 0, width: '30px' }}>
                {[5, 4, 3, 2, 1].map((level) => {
                  const height = emotionCurvePath.height ?? 300
                  const paddingTop = emotionCurvePath.paddingTop ?? 0
                  const paddingBottom = emotionCurvePath.paddingBottom ?? 0
                  const availableHeight = height - paddingTop - paddingBottom
                  const y = paddingTop + availableHeight - ((level - 1) / 4) * availableHeight
                  const topPercent = (y / height) * 100

                  return (
                    <div
                      key={level}
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: `${topPercent}%`,
                        transform: 'translateY(-50%)',
                        fontSize: '12px',
                        fontWeight: '600',
                        color: 'rgb(107, 114, 128)',
                      }}
                    >
                      {level}
                    </div>
                  )
                })}
              </div>

              {/* SVG Curve */}
              <svg
                width={emotionCurvePath.width ?? EXPORT_WIDTH - 120}
                height={emotionCurvePath.height ?? 300}
                style={{ position: 'absolute', left: '60px', top: 0 }}
              >
                <defs>
                  <linearGradient id="export-lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" style={{ stopColor: 'rgb(239, 68, 68)', stopOpacity: 1 }} />
                    <stop offset="50%" style={{ stopColor: 'rgb(234, 179, 8)', stopOpacity: 1 }} />
                    <stop offset="100%" style={{ stopColor: 'rgb(34, 197, 94)', stopOpacity: 1 }} />
                  </linearGradient>
                </defs>

                {/* Grid lines */}
                {[1, 2, 3, 4, 5].map((level) => {
                  const height = emotionCurvePath.height ?? 300
                  const paddingTop = emotionCurvePath.paddingTop ?? 0
                  const paddingBottom = emotionCurvePath.paddingBottom ?? 0
                  const paddingLeft = emotionCurvePath.paddingLeft ?? 60
                  const paddingRight = emotionCurvePath.paddingRight ?? 40
                  const width = emotionCurvePath.width ?? EXPORT_WIDTH - 120
                  const availableHeight = height - paddingTop - paddingBottom
                  const y = paddingTop + availableHeight - ((level - 1) / 4) * availableHeight

                  return (
                    <line
                      key={level}
                      x1={paddingLeft}
                      y1={y}
                      x2={width - paddingRight}
                      y2={y}
                      stroke="rgb(229, 231, 235)"
                      strokeWidth="1"
                    />
                  )
                })}

                {/* Emotion curve */}
                <path
                  d={emotionCurvePath.path}
                  fill="none"
                  stroke="url(#export-lineGradient)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />

                {/* Stage points */}
                {emotionCurvePath.points.map((point, index) => (
                  <circle
                    key={index}
                    cx={point.x}
                    cy={point.y}
                    r="6"
                    fill="#ffffff"
                    stroke={point.emotion >= 4 ? 'rgb(34, 197, 94)' : point.emotion >= 3 ? 'rgb(234, 179, 8)' : 'rgb(239, 68, 68)'}
                    strokeWidth="3"
                  />
                ))}

                {/* Stage labels */}
                {emotionCurvePath.points.map((point, index) => {
                  const height = emotionCurvePath.height ?? 300
                  const paddingBottom = emotionCurvePath.paddingBottom ?? 40
                  return (
                    <text
                      key={index}
                      x={point.x}
                      y={paddingBottom + height - 10}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="600"
                      fill="rgb(17, 24, 39)"
                    >
                      {journeyMap.stages[index]?.name || `Stage ${index + 1}`}
                    </text>
                  )
                })}
              </svg>
            </div>
          </div>

          {/* Stages Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${journeyMap.stages.length}, 1fr)`, gap: '10px' }}>
            {journeyMap.stages.map((stage, index) => (
              <div
                key={index}
                style={{
                  backgroundColor: 'rgb(249, 250, 251)',
                  border: '1px solid rgb(229, 231, 235)',
                  borderRadius: '6px',
                  padding: '12px',
                }}
              >
                <h3 style={{ fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'rgb(17, 24, 39)' }}>
                  {stage.name}
                </h3>

                {/* Actions */}
                {stage.actions.length > 0 && (
                  <div style={{ marginBottom: '8px' }}>
                    <div style={{ fontSize: '11px', fontWeight: '600', color: 'rgb(107, 114, 128)', marginBottom: '4px' }}>
                      Actions
                    </div>
                    {stage.actions.map((action, i) => (
                      <div key={i} style={{ fontSize: '10px', color: 'rgb(55, 65, 81)', marginBottom: '2px' }}>
                        • {action}
                      </div>
                    ))}
                  </div>
                )}

                {/* Touchpoints */}
                {stage.touchpoints.length > 0 && (
                  <div style={{ marginBottom: '8px' }}>
                    <div style={{ fontSize: '11px', fontWeight: '600', color: 'rgb(107, 114, 128)', marginBottom: '4px' }}>
                      Touchpoints
                    </div>
                    {stage.touchpoints.map((tp, i) => (
                      <div
                        key={i}
                        style={{
                          display: 'inline-block',
                          fontSize: '9px',
                          backgroundColor: 'rgb(229, 231, 235)',
                          color: 'rgb(55, 65, 81)',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          marginRight: '4px',
                          marginBottom: '4px',
                        }}
                      >
                        {tp}
                      </div>
                    ))}
                  </div>
                )}

                {/* Thoughts */}
                {stage.thoughts.length > 0 && (
                  <div style={{ marginBottom: '8px' }}>
                    <div style={{ fontSize: '11px', fontWeight: '600', color: 'rgb(107, 114, 128)', marginBottom: '4px' }}>
                      Thoughts
                    </div>
                    {stage.thoughts.map((thought, i) => (
                      <div key={i} style={{ fontSize: '10px', color: 'rgb(55, 65, 81)', fontStyle: 'italic', marginBottom: '2px' }}>
                        &ldquo;{thought}&rdquo;
                      </div>
                    ))}
                  </div>
                )}

                {/* Pain Points */}
                {stage.painPoints.length > 0 && (
                  <div>
                    <div style={{ fontSize: '11px', fontWeight: '600', color: 'rgb(220, 38, 38)', marginBottom: '4px' }}>
                      Pain Points
                    </div>
                    {stage.painPoints.map((pain, i) => (
                      <div key={i} style={{ fontSize: '10px', color: 'rgb(185, 28, 28)', marginBottom: '2px' }}>
                        ⚠ {pain}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }
)

UserJourneyMapExport.displayName = 'UserJourneyMapExport'
