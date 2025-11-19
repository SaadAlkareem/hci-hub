'use client'

import { UserJourneyMap } from '@/lib/types/database'
import { forwardRef, useMemo } from 'react'

interface UserJourneyMapVisualExportProps {
  journeyMap: UserJourneyMap
}

// Fixed size for A4 landscape - optimized for 96 DPI with 2x scale
// A4 landscape: 297mm x 210mm = 1122px x 794px at 96 DPI
// Using slightly larger dimensions for better quality when scaled
const EXPORT_WIDTH = 1500
const EXPORT_HEIGHT = 1060

export const UserJourneyMapVisualExport = forwardRef<HTMLDivElement, UserJourneyMapVisualExportProps>(
  ({ journeyMap }, ref) => {
    const stages = journeyMap.stages

    // Calculate emotion curve path for SVG
    const emotionCurvePath = useMemo(() => {
      if (stages.length === 0) return { path: '', points: [], width: 100, height: 100 }

      const width = 100
      const height = 100
      const paddingTop = 15
      const paddingBottom = 10
      const paddingLeft = 5
      const paddingRight = 5

      const availableWidth = width - paddingLeft - paddingRight
      const availableHeight = height - paddingTop - paddingBottom
      const stepWidth = stages.length > 1 ? availableWidth / (stages.length - 1) : 0

      const points = stages.map((stage, index) => {
        const x = stages.length === 1 ? width / 2 : paddingLeft + index * stepWidth
        const y = paddingTop + availableHeight - ((stage.emotions - 1) / 4) * availableHeight
        return { x, y, emotion: stage.emotions }
      })

      if (stages.length === 1) {
        return { path: `M ${points[0].x} ${points[0].y}`, points, width, height, paddingLeft, paddingRight, paddingTop, paddingBottom }
      }

      let path = `M ${points[0].x} ${points[0].y}`

      for (let i = 0; i < points.length - 1; i++) {
        const current = points[i]
        const next = points[i + 1]
        const tension = 0.3
        const cp1x = current.x + (next.x - current.x) * tension
        const cp1y = current.y
        const cp2x = next.x - (next.x - current.x) * tension
        const cp2y = next.y
        path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${next.x} ${next.y}`
      }

      return { path, points, width, height, paddingLeft, paddingRight, paddingTop, paddingBottom }
    }, [stages])

    const stageWidth = stages.length > 0 ? (EXPORT_WIDTH - 200) / stages.length : 300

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
          padding: '10px',
          boxSizing: 'border-box',
        }}
      >
        {/* Header */}
        <div style={{ marginBottom: '10px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', margin: '0 0 6px 0', color: '#111827' }}>
            {journeyMap.title}
          </h2>
          {journeyMap.description && (
            <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>
              {journeyMap.description}
            </p>
          )}
          <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
            <span style={{ padding: '3px 10px', backgroundColor: '#f3f4f6', borderRadius: '4px', fontSize: '11px', color: '#374151' }}>
              {journeyMap.stages.length} stages
            </span>
            <span style={{ padding: '3px 10px', backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '4px', fontSize: '11px', color: '#6b7280' }}>
              Created {new Date(journeyMap.created_at).toLocaleDateString()}
            </span>
          </div>
        </div>

        <div style={{ width: '100%', height: '1px', backgroundColor: '#e5e7eb', margin: '10px 0' }} />

        {/* Grid Container */}
        <div style={{ width: '100%', overflowX: 'auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: `200px repeat(${stages.length}, ${stageWidth}px)`, border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#ffffff' }}>

            {/* Header Row - Stage Names */}
            <div style={{ backgroundColor: '#f9fafb', padding: '10px', borderBottom: '1px solid #e5e7eb', borderRight: '1px solid #e5e7eb', fontWeight: '600', fontSize: '13px', color: '#111827', display: 'flex', alignItems: 'center' }}>
              Journey Stages
            </div>
            {stages.map((stage, index) => (
              <div key={index} style={{ backgroundColor: '#eff6ff', padding: '10px', borderBottom: '1px solid #e5e7eb', borderRight: index === stages.length - 1 ? 'none' : '1px solid #e5e7eb' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <span style={{ padding: '2px 8px', backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '4px', fontSize: '11px', color: '#6b7280' }}>
                    Stage {index + 1}
                  </span>
                  <span style={{ fontSize: '16px' }}>
                    {stage.emotions >= 4 ? '😊' : stage.emotions >= 3 ? '😐' : '😢'}
                  </span>
                </div>
                <h3 style={{ fontWeight: '700', fontSize: '13px', margin: '0 0 6px 0', color: '#111827', lineHeight: '1.4', wordWrap: 'break-word' }}>{stage.name}</h3>
                <p style={{ fontSize: '11px', color: '#6b7280', margin: 0, lineHeight: '1.5', wordWrap: 'break-word', whiteSpace: 'normal' }}>{stage.description}</p>
              </div>
            ))}

            {/* Touchpoints Row */}
            <div style={{ backgroundColor: '#f9fafb', padding: '10px', borderBottom: '1px solid #e5e7eb', borderRight: '1px solid #e5e7eb', fontWeight: '500', fontSize: '12px', color: '#374151', display: 'flex', alignItems: 'center' }}>
              <span>📍 Touchpoints</span>
            </div>
            {stages.map((stage, index) => (
              <div key={index} style={{ padding: '10px', borderBottom: '1px solid #e5e7eb', borderRight: index === stages.length - 1 ? 'none' : '1px solid #e5e7eb', backgroundColor: '#ffffff' }}>
                {stage.touchpoints.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {stage.touchpoints.map((touchpoint, i) => (
                      <span key={i} style={{ padding: '4px 8px', backgroundColor: '#f3f4f6', borderRadius: '4px', fontSize: '11px', color: '#374151', wordWrap: 'break-word', whiteSpace: 'normal', display: 'inline-flex', alignItems: 'center', lineHeight: '1.3' }}>
                        {touchpoint}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span style={{ fontSize: '11px', color: '#9ca3af', fontStyle: 'italic' }}>No touchpoints</span>
                )}
              </div>
            ))}

            {/* Actions Row */}
            <div style={{ backgroundColor: '#f9fafb', padding: '10px', borderBottom: '1px solid #e5e7eb', borderRight: '1px solid #e5e7eb', fontWeight: '500', fontSize: '12px', color: '#374151', display: 'flex', alignItems: 'center' }}>
              <span>⚡ Actions</span>
            </div>
            {stages.map((stage, index) => (
              <div key={index} style={{ padding: '10px', borderBottom: '1px solid #e5e7eb', borderRight: index === stages.length - 1 ? 'none' : '1px solid #e5e7eb', backgroundColor: '#ffffff' }}>
                {stage.actions.length > 0 ? (
                  <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {stage.actions.map((action, i) => (
                      <li key={i} style={{ fontSize: '11px', display: 'flex', alignItems: 'start', gap: '6px', color: '#374151' }}>
                        <span style={{ color: '#3b82f6', fontWeight: '700' }}>•</span>
                        <span style={{ lineHeight: '1.5', wordWrap: 'break-word', whiteSpace: 'normal', flex: 1 }}>{action}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span style={{ fontSize: '11px', color: '#9ca3af', fontStyle: 'italic' }}>No actions</span>
                )}
              </div>
            ))}

            {/* Thoughts Row */}
            <div style={{ backgroundColor: '#f9fafb', padding: '10px', borderBottom: '1px solid #e5e7eb', borderRight: '1px solid #e5e7eb', fontWeight: '500', fontSize: '12px', color: '#374151', display: 'flex', alignItems: 'center' }}>
              <span>💭 Thoughts</span>
            </div>
            {stages.map((stage, index) => (
              <div key={index} style={{ padding: '10px', borderBottom: '1px solid #e5e7eb', borderRight: index === stages.length - 1 ? 'none' : '1px solid #e5e7eb', backgroundColor: '#eff6ff' }}>
                {stage.thoughts.length > 0 ? (
                  <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {stage.thoughts.map((thought, i) => (
                      <li key={i} style={{ fontSize: '11px', fontStyle: 'italic', color: '#6b7280', lineHeight: '1.5', wordWrap: 'break-word', whiteSpace: 'normal' }}>
                        &ldquo;{thought}&rdquo;
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span style={{ fontSize: '11px', color: '#9ca3af', fontStyle: 'italic' }}>No thoughts</span>
                )}
              </div>
            ))}

            {/* Pain Points Row */}
            <div style={{ backgroundColor: '#f9fafb', padding: '10px', borderBottom: '1px solid #e5e7eb', borderRight: '1px solid #e5e7eb', fontWeight: '500', fontSize: '12px', color: '#dc2626', display: 'flex', alignItems: 'center' }}>
              <span>⚠️ Pain Points</span>
            </div>
            {stages.map((stage, index) => (
              <div key={index} style={{ padding: '10px', borderBottom: '1px solid #e5e7eb', borderRight: index === stages.length - 1 ? 'none' : '1px solid #e5e7eb', backgroundColor: '#fef2f2' }}>
                {stage.painPoints.length > 0 ? (
                  <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {stage.painPoints.map((pain, i) => (
                      <li key={i} style={{ fontSize: '11px', display: 'flex', alignItems: 'start', gap: '6px', color: '#dc2626' }}>
                        <span>⚠</span>
                        <span style={{ lineHeight: '1.5', wordWrap: 'break-word', whiteSpace: 'normal', flex: 1 }}>{pain}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span style={{ fontSize: '11px', color: '#9ca3af', fontStyle: 'italic' }}>No pain points</span>
                )}
              </div>
            ))}

            {/* Emotional Curve Row */}
            <div style={{ backgroundColor: '#f9fafb', padding: '12px', borderRight: '1px solid #e5e7eb', fontWeight: '500', fontSize: '12px', color: '#374151', display: 'flex', alignItems: 'center' }}>
              <span>📈 Emotional Curve</span>
            </div>
            <div style={{ padding: '16px', gridColumn: `2 / ${stages.length + 2}`, position: 'relative' }}>
              <div style={{ width: '100%', height: '150px', position: 'relative', paddingLeft: '24px' }}>
                <svg
                  viewBox={`0 0 ${emotionCurvePath.width} ${emotionCurvePath.height}`}
                  style={{ position: 'absolute', left: '24px', right: 0, top: 0, bottom: 0, width: 'calc(100% - 24px)', height: '100%' }}
                  preserveAspectRatio="none"
                >
                  {/* Grid lines */}
                  {[1, 2, 3, 4, 5].map((level) => {
                    const availableHeight = emotionCurvePath.height - emotionCurvePath.paddingTop - emotionCurvePath.paddingBottom
                    const y = emotionCurvePath.paddingTop + availableHeight - ((level - 1) / 4) * availableHeight
                    return (
                      <line
                        key={level}
                        x1={emotionCurvePath.paddingLeft}
                        y1={y}
                        x2={emotionCurvePath.width - emotionCurvePath.paddingRight}
                        y2={y}
                        stroke="#e5e7eb"
                        strokeWidth="0.5"
                        strokeDasharray="2,2"
                      />
                    )
                  })}

                  {/* Area under curve */}
                  {stages.length > 0 && (
                    <path
                      d={`${emotionCurvePath.path} L ${emotionCurvePath.width - emotionCurvePath.paddingRight} ${emotionCurvePath.height - emotionCurvePath.paddingBottom} L ${emotionCurvePath.paddingLeft} ${emotionCurvePath.height - emotionCurvePath.paddingBottom} Z`}
                      fill="#3b82f6"
                      fillOpacity="0.1"
                    />
                  )}

                  {/* Main emotion curve line */}
                  {stages.length > 0 && (
                    <path
                      d={emotionCurvePath.path}
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      vectorEffect="non-scaling-stroke"
                    />
                  )}

                  {/* Circle markers on curve points - drawn after line so they're visible */}
                  {emotionCurvePath.points.map((point, index) => (
                    <circle
                      key={index}
                      cx={point.x}
                      cy={point.y}
                      r="1.5"
                      fill={point.emotion >= 4 ? '#22c55e' : point.emotion >= 3 ? '#eab308' : '#ef4444'}
                      stroke="#ffffff"
                      strokeWidth="1.2"
                    />
                  ))}
                </svg>

                {/* Emoji markers as HTML overlays */}
                {emotionCurvePath.points.map((point, index) => {
                  const emotion = point.emotion
                  let emoji = '😊'
                  if (emotion >= 4.5) emoji = '😊'
                  else if (emotion >= 3.5) emoji = '🙂'
                  else if (emotion >= 2.5) emoji = '😐'
                  else if (emotion >= 1.5) emoji = '😕'
                  else emoji = '😢'

                  const leftPercent = (point.x / emotionCurvePath.width) * 100
                  const topPercent = (point.y / emotionCurvePath.height) * 100

                  return (
                    <div
                      key={index}
                      style={{
                        position: 'absolute',
                        left: `calc(24px + ${leftPercent}% * (100% - 24px) / 100)`,
                        top: `${topPercent}%`,
                        transform: 'translate(-50%, -50%)',
                        fontSize: '22px',
                        lineHeight: 1,
                      }}
                    >
                      {emoji}
                    </div>
                  )
                })}

                {/* Scale numbers (1-5) */}
                {[1, 2, 3, 4, 5].map((level) => {
                  const availableHeight = emotionCurvePath.height - emotionCurvePath.paddingTop - emotionCurvePath.paddingBottom
                  const y = emotionCurvePath.paddingTop + availableHeight - ((level - 1) / 4) * availableHeight
                  const topPercent = (y / emotionCurvePath.height) * 100

                  return (
                    <div
                      key={level}
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: `${topPercent}%`,
                        transform: 'translateY(-50%)',
                        fontSize: '11px',
                        fontWeight: '600',
                        color: '#6b7280',
                      }}
                    >
                      {level}
                    </div>
                  )
                })}
              </div>

              {/* Emotion scale legend */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', marginTop: '12px', paddingLeft: '8px', paddingRight: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '16px' }}>😢</span>
                  <span style={{ fontSize: '10px', fontWeight: '500', color: '#6b7280' }}>1-2 Frustrated</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '16px' }}>😐</span>
                  <span style={{ fontSize: '10px', fontWeight: '500', color: '#6b7280' }}>3 Neutral</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '16px' }}>😊</span>
                  <span style={{ fontSize: '10px', fontWeight: '500', color: '#6b7280' }}>4-5 Satisfied</span>
                </div>
              </div>
            </div>

            {/* Opportunities Row */}
            <div style={{ backgroundColor: '#f9fafb', padding: '10px', borderRight: '1px solid #e5e7eb', fontWeight: '500', fontSize: '12px', color: '#374151', display: 'flex', alignItems: 'center' }}>
              <span>💡 Opportunities</span>
            </div>
            {stages.map((stage, index) => (
              <div key={index} style={{ padding: '10px', borderRight: index === stages.length - 1 ? 'none' : '1px solid #e5e7eb', backgroundColor: '#f0fdf4' }}>
                <div style={{ fontSize: '11px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <p style={{ color: '#15803d', fontWeight: '500', margin: 0, wordWrap: 'break-word', whiteSpace: 'normal' }}>
                    💡 Enhance {stage.name.toLowerCase()}
                  </p>
                  {stage.painPoints.length > 0 && (
                    <p style={{ color: '#6b7280', lineHeight: '1.5', margin: 0, wordWrap: 'break-word', whiteSpace: 'normal' }}>
                      Address {stage.painPoints.length} pain point{stage.painPoints.length > 1 ? 's' : ''} to improve experience
                    </p>
                  )}
                  {stage.emotions < 4 && (
                    <p style={{ color: '#6b7280', lineHeight: '1.5', margin: 0, wordWrap: 'break-word', whiteSpace: 'normal' }}>
                      Boost emotional satisfaction from {stage.emotions}/5
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }
)

UserJourneyMapVisualExport.displayName = 'UserJourneyMapVisualExport'
