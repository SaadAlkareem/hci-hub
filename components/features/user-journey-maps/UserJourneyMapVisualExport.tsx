'use client'

import { UserJourneyMap, Persona, UserStory } from '@/lib/types/database'
import { forwardRef } from 'react'

interface UserJourneyMapVisualExportProps {
  journeyMap: UserJourneyMap
  persona: Persona | null
  userStories: UserStory[]
}

// Fixed size for A4 landscape - optimized for better quality
const EXPORT_WIDTH = 2000
const EXPORT_HEIGHT = 1300

// Brand color
const PRIMARY_COLOR = '#DC3C05'
const TEXT_PRIMARY = '#1a1a1a'
const TEXT_SECONDARY = '#6b7280'
const BORDER_COLOR = '#e5e7eb'

export const UserJourneyMapVisualExport = forwardRef<HTMLDivElement, UserJourneyMapVisualExportProps>(
  ({ journeyMap, persona, userStories }, ref) => {
    const stages = journeyMap.stages
    const stageCount = stages.length

    // Calculate dynamic column width accounting for borders
    const borderSpace = stageCount > 0 ? stageCount : 0
    const stageWidth = stageCount > 0 ? (EXPORT_WIDTH - 200 - borderSpace - 40) / stageCount : 300
    const gridWidth = 200 + (stageWidth * stageCount)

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
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          overflow: 'hidden',
          padding: '30px',
          boxSizing: 'border-box',
        }}
      >
        {/* Header with Title and Persona */}
        <div style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: '20px',
          marginBottom: '16px',
          paddingBottom: '16px',
          borderBottom: `2px solid ${PRIMARY_COLOR}`
        }}>
          {/* Title Section */}
          <div style={{ flex: 1 }}>
            <h1 style={{
              fontSize: '26px',
              fontWeight: '700',
              margin: '0 0 6px 0',
              color: TEXT_PRIMARY,
              lineHeight: '1.2',
              wordWrap: 'break-word',
              overflowWrap: 'break-word'
            }}>
              {journeyMap.title}
            </h1>
            {journeyMap.description && (
              <p style={{
                fontSize: '12px',
                color: TEXT_SECONDARY,
                margin: 0,
                lineHeight: '1.4',
                wordWrap: 'break-word',
                overflowWrap: 'break-word'
              }}>
                {journeyMap.description}
              </p>
            )}
          </div>

          {/* Persona Section - Right side */}
          {persona && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '8px 16px',
              backgroundColor: '#f9fafb',
              borderRadius: '8px',
              border: `1px solid ${BORDER_COLOR}`,
              minWidth: '280px'
            }}>
              {persona.photo_url && (
                <div style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  flexShrink: 0,
                  border: `2px solid ${PRIMARY_COLOR}`
                }}>
                  <img
                    src={persona.photo_url}
                    alt={persona.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />
                </div>
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontSize: '14px',
                  fontWeight: '700',
                  color: TEXT_PRIMARY,
                  lineHeight: '1.2',
                  marginBottom: '2px',
                  wordWrap: 'break-word',
                  overflowWrap: 'break-word'
                }}>
                  {persona.name}
                </div>
                {persona.role && (
                  <div style={{
                    fontSize: '11px',
                    color: TEXT_SECONDARY,
                    lineHeight: '1.3',
                    wordWrap: 'break-word',
                    overflowWrap: 'break-word'
                  }}>
                    {persona.role}
                  </div>
                )}
                <div style={{
                  display: 'flex',
                  gap: '8px',
                  fontSize: '10px',
                  color: TEXT_SECONDARY,
                  marginTop: '4px',
                  flexWrap: 'wrap'
                }}>
                  {persona.age && <span>{persona.age} years</span>}
                  {persona.occupation && <span>• {persona.occupation}</span>}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Stories Section */}
        {userStories.length > 0 && (
          <div style={{
            marginBottom: '16px',
            padding: '12px 16px',
            backgroundColor: '#f0f9ff',
            borderRadius: '8px',
            border: '1px solid #bfdbfe'
          }}>
            <div style={{
              fontSize: '11px',
              fontWeight: '600',
              color: TEXT_SECONDARY,
              marginBottom: '8px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              User Stories Timeline ({userStories.length})
            </div>
            <div style={{
              display: 'flex',
              gap: '8px',
              flexWrap: 'wrap'
            }}>
              {userStories.map((story, idx) => (
                <div
                  key={story.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 10px',
                    backgroundColor: '#ffffff',
                    borderRadius: '6px',
                    fontSize: '10px',
                    color: TEXT_PRIMARY,
                    border: `1px solid #bfdbfe`,
                    maxWidth: '300px'
                  }}
                >
                  <div style={{
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    backgroundColor: PRIMARY_COLOR,
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '9px',
                    fontWeight: '700',
                    flexShrink: 0
                  }}>
                    {idx + 1}
                  </div>
                  <span style={{
                    lineHeight: '1.3',
                    wordWrap: 'break-word',
                    overflowWrap: 'break-word',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}>
                    {story.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Journey Map Table */}
        <div style={{ width: '100%', overflowX: 'auto' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: `200px repeat(${stageCount}, ${stageWidth}px)`,
            width: `${gridWidth}px`,
            border: `1px solid ${BORDER_COLOR}`,
            borderRadius: '8px',
            overflow: 'hidden',
            backgroundColor: '#ffffff'
          }}>
            {/* Stage Names Row */}
            <div style={{
              backgroundColor: '#f9fafb',
              padding: '10px',
              borderBottom: '1px solid #e5e7eb',
              borderRight: '1px solid #e5e7eb',
              fontWeight: '600',
              fontSize: '13px',
              color: '#111827',
              display: 'flex',
              alignItems: 'center'
            }}>
              Journey Stages
            </div>
            {stages.map((stage, index) => (
              <div key={index} style={{
                backgroundColor: PRIMARY_COLOR,
                padding: '10px',
                borderBottom: '1px solid #e5e7eb',
                borderRight: index === stageCount - 1 ? 'none' : '1px solid #e5e7eb'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '6px'
                }}>
                  <span style={{
                    padding: '3px 8px',
                    backgroundColor: 'rgba(255,255,255,0.3)',
                    borderRadius: '4px',
                    fontSize: '10px',
                    color: '#ffffff',
                    fontWeight: '600'
                  }}>
                    Stage {index + 1}
                  </span>
                </div>
                <h3 style={{
                  fontWeight: '700',
                  fontSize: '14px',
                  margin: '0 0 4px 0',
                  color: '#ffffff',
                  lineHeight: '1.3',
                  wordWrap: 'break-word',
                  overflowWrap: 'break-word'
                }}>
                  {stage.name}
                </h3>
                <p style={{
                  fontSize: '11px',
                  color: 'rgba(255,255,255,0.95)',
                  margin: 0,
                  lineHeight: '1.4',
                  wordWrap: 'break-word',
                  overflowWrap: 'break-word',
                  whiteSpace: 'normal'
                }}>
                  {stage.description}
                </p>
              </div>
            ))}

            {/* Touchpoints Row */}
            <div style={{
              backgroundColor: '#f9fafb',
              padding: '10px',
              borderBottom: '1px solid #e5e7eb',
              borderRight: '1px solid #e5e7eb',
              fontWeight: '500',
              fontSize: '12px',
              color: '#374151',
              display: 'flex',
              alignItems: 'center'
            }}>
              <span>📍 Touchpoints</span>
            </div>
            {stages.map((stage, index) => (
              <div key={index} style={{
                padding: '10px',
                borderBottom: '1px solid #e5e7eb',
                borderRight: index === stageCount - 1 ? 'none' : '1px solid #e5e7eb',
                backgroundColor: '#ffffff'
              }}>
                {stage.touchpoints.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {stage.touchpoints.map((touchpoint, i) => (
                      <span key={i} style={{
                        padding: '5px 8px',
                        backgroundColor: '#f3f4f6',
                        borderRadius: '4px',
                        fontSize: '11px',
                        color: '#374151',
                        wordWrap: 'break-word',
                        overflowWrap: 'break-word',
                        wordBreak: 'break-word',
                        whiteSpace: 'normal',
                        display: 'block',
                        lineHeight: '1.5'
                      }}>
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
            <div style={{
              backgroundColor: '#f9fafb',
              padding: '10px',
              borderBottom: '1px solid #e5e7eb',
              borderRight: '1px solid #e5e7eb',
              fontWeight: '500',
              fontSize: '12px',
              color: '#374151',
              display: 'flex',
              alignItems: 'center'
            }}>
              <span>⚡ Actions</span>
            </div>
            {stages.map((stage, index) => (
              <div key={index} style={{
                padding: '10px',
                borderBottom: '1px solid #e5e7eb',
                borderRight: index === stageCount - 1 ? 'none' : '1px solid #e5e7eb',
                backgroundColor: '#ffffff'
              }}>
                {stage.actions.length > 0 ? (
                  <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {stage.actions.map((action, i) => (
                      <li key={i} style={{
                        fontSize: '11px',
                        display: 'flex',
                        alignItems: 'start',
                        gap: '6px',
                        color: '#374151'
                      }}>
                        <span style={{ color: '#3b82f6', fontWeight: '700', flexShrink: 0 }}>•</span>
                        <span style={{
                          lineHeight: '1.5',
                          wordWrap: 'break-word',
                          overflowWrap: 'break-word',
                          wordBreak: 'break-word',
                          whiteSpace: 'normal',
                          flex: 1,
                          minWidth: 0
                        }}>
                          {action}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span style={{ fontSize: '11px', color: '#9ca3af', fontStyle: 'italic' }}>No actions</span>
                )}
              </div>
            ))}

            {/* Thoughts Row */}
            <div style={{
              backgroundColor: '#f9fafb',
              padding: '10px',
              borderBottom: '1px solid #e5e7eb',
              borderRight: '1px solid #e5e7eb',
              fontWeight: '500',
              fontSize: '12px',
              color: '#374151',
              display: 'flex',
              alignItems: 'center'
            }}>
              <span>💭 Thoughts</span>
            </div>
            {stages.map((stage, index) => (
              <div key={index} style={{
                padding: '10px',
                borderBottom: '1px solid #e5e7eb',
                borderRight: index === stageCount - 1 ? 'none' : '1px solid #e5e7eb',
                backgroundColor: '#ffffff'
              }}>
                {stage.thoughts.length > 0 ? (
                  <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {stage.thoughts.map((thought, i) => (
                      <li key={i} style={{
                        fontSize: '11px',
                        fontStyle: 'italic',
                        color: '#6b7280',
                        lineHeight: '1.5',
                        wordWrap: 'break-word',
                        overflowWrap: 'break-word',
                        wordBreak: 'break-word',
                        whiteSpace: 'normal'
                      }}>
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
            <div style={{
              backgroundColor: '#f9fafb',
              padding: '10px',
              borderBottom: '1px solid #e5e7eb',
              borderRight: '1px solid #e5e7eb',
              fontWeight: '500',
              fontSize: '12px',
              color: '#374151',
              display: 'flex',
              alignItems: 'center'
            }}>
              <span>⚠️ Pain Points</span>
            </div>
            {stages.map((stage, index) => (
              <div key={index} style={{
                padding: '10px',
                borderBottom: '1px solid #e5e7eb',
                borderRight: index === stageCount - 1 ? 'none' : '1px solid #e5e7eb',
                backgroundColor: '#fef2f2'
              }}>
                {stage.painPoints.length > 0 ? (
                  <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {stage.painPoints.map((pain, i) => (
                      <li key={i} style={{
                        fontSize: '11px',
                        display: 'flex',
                        alignItems: 'start',
                        gap: '6px'
                      }}>
                        <span style={{ color: '#dc2626', flexShrink: 0 }}>⚠</span>
                        <span style={{
                          lineHeight: '1.5',
                          wordWrap: 'break-word',
                          overflowWrap: 'break-word',
                          wordBreak: 'break-word',
                          whiteSpace: 'normal',
                          flex: 1,
                          minWidth: 0,
                          color: '#dc2626'
                        }}>
                          {pain}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span style={{ fontSize: '11px', color: '#9ca3af', fontStyle: 'italic' }}>No pain points</span>
                )}
              </div>
            ))}

            {/* Emotion Row */}
            <div style={{
              backgroundColor: '#f9fafb',
              padding: '10px',
              borderBottom: '1px solid #e5e7eb',
              borderRight: '1px solid #e5e7eb',
              fontWeight: '500',
              fontSize: '12px',
              color: '#374151',
              display: 'flex',
              alignItems: 'center'
            }}>
              <span>😊 Emotion</span>
            </div>
            {stages.map((stage, index) => {
              let emoji = '😊'
              let color = '#10b981'

              if (stage.emotions >= 4.5) {
                emoji = '😊'
                color = '#10b981'
              } else if (stage.emotions >= 3.5) {
                emoji = '🙂'
                color = '#84cc16'
              } else if (stage.emotions >= 2.5) {
                emoji = '😐'
                color = '#f59e0b'
              } else if (stage.emotions >= 1.5) {
                emoji = '😕'
                color = '#f97316'
              } else {
                emoji = '😢'
                color = '#ef4444'
              }

              return (
                <div key={index} style={{
                  padding: '10px',
                  borderBottom: '1px solid #e5e7eb',
                  borderRight: index === stageCount - 1 ? 'none' : '1px solid #e5e7eb',
                  backgroundColor: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: '60px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '28px', lineHeight: '1' }}>{emoji}</span>
                    <span style={{
                      fontSize: '16px',
                      fontWeight: '700',
                      color: color
                    }}>
                      {stage.emotions.toFixed(1)}/5
                    </span>
                  </div>
                </div>
              )
            })}

            {/* Opportunities Row */}
            <div style={{
              backgroundColor: '#f9fafb',
              padding: '10px',
              borderRight: '1px solid #e5e7eb',
              fontWeight: '500',
              fontSize: '12px',
              color: '#374151',
              display: 'flex',
              alignItems: 'center'
            }}>
              <span>💡 Opportunities</span>
            </div>
            {stages.map((stage, index) => (
              <div key={index} style={{
                padding: '10px',
                borderRight: index === stageCount - 1 ? 'none' : '1px solid #e5e7eb',
                backgroundColor: '#f0fdf4'
              }}>
                <p style={{
                  color: '#15803d',
                  fontWeight: '500',
                  margin: 0,
                  fontSize: '11px',
                  wordWrap: 'break-word',
                  overflowWrap: 'break-word',
                  wordBreak: 'break-word',
                  whiteSpace: 'normal'
                }}>
                  {stage.painPoints.length > 0
                    ? `💡 Address ${stage.painPoints.length} pain point${stage.painPoints.length > 1 ? 's' : ''}`
                    : `💡 Enhance ${stage.name.toLowerCase()}`
                  }
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }
)

UserJourneyMapVisualExport.displayName = 'UserJourneyMapVisualExport'
