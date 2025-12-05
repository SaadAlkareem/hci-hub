'use client'

import { UserJourneyMap, Persona, UserStory } from '@/lib/types/database'
import { forwardRef } from 'react'

interface UserJourneyMapVisualExportProps {
  journeyMap: UserJourneyMap
  persona: Persona | null
  userStories: UserStory[]
}

// Fixed size for A4 landscape
const EXPORT_WIDTH = 1500
const EXPORT_HEIGHT = 1060

// Brand color
const PRIMARY_COLOR = '#DC3C05'
const TEXT_PRIMARY = '#1a1a1a'
const TEXT_SECONDARY = '#6b7280'
const BORDER_COLOR = '#e5e7eb'

// Fixed row heights to fill the page
const ROW_HEIGHT = 135 // Each content row (increased to fill page)

export const UserJourneyMapVisualExport = forwardRef<HTMLDivElement, UserJourneyMapVisualExportProps>(
  ({ journeyMap, persona, userStories }, ref) => {
    const stages = journeyMap.stages
    const stageCount = stages.length

    // Calculate dynamic column width (minimum 150px per stage)
    const labelColumnWidth = 140
    const availableWidth = EXPORT_WIDTH - labelColumnWidth - 80 // 40px padding each side
    const stageWidth = Math.max(150, availableWidth / stageCount)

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
          padding: '30px 40px',
          boxSizing: 'border-box',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '24px',
          marginBottom: '24px',
          paddingBottom: '20px',
          borderBottom: `2px solid ${PRIMARY_COLOR}`
        }}>
          {/* Persona Section - Always show */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            paddingRight: '24px',
            borderRight: `1px solid ${BORDER_COLOR}`
          }}>
            {persona?.photo_url && (
              <img
                src={persona.photo_url}
                alt={persona.name}
                style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: `2px solid ${PRIMARY_COLOR}`
                }}
              />
            )}
            <div>
              <div style={{
                fontSize: '14px',
                fontWeight: '700',
                color: TEXT_PRIMARY,
                lineHeight: '1.2'
              }}>
                {persona?.name || 'Loading...'}
              </div>
              <div style={{
                fontSize: '11px',
                color: TEXT_SECONDARY,
                marginTop: '2px'
              }}>
                {persona?.role || 'Persona'}
              </div>
            </div>
          </div>

          {/* Title Section */}
          <div style={{ flex: 1 }}>
            <h1 style={{
              fontSize: '24px',
              fontWeight: '700',
              margin: '0 0 4px 0',
              color: TEXT_PRIMARY,
              lineHeight: '1.2'
            }}>
              {journeyMap.title}
            </h1>
            {journeyMap.description && (
              <p style={{
                fontSize: '11px',
                color: TEXT_SECONDARY,
                margin: 0,
                lineHeight: '1.4'
              }}>
                {journeyMap.description}
              </p>
            )}
          </div>

          {/* User Stories Section - Always show */}
          <div style={{
            paddingLeft: '24px',
            borderLeft: `1px solid ${BORDER_COLOR}`,
            flex: 1,
            minWidth: '200px',
            maxWidth: '400px'
          }}>
            <div style={{
              fontSize: '10px',
              fontWeight: '600',
              color: TEXT_SECONDARY,
              marginBottom: '6px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              User Stories ({userStories.length})
            </div>
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '6px',
              maxHeight: '60px',
              overflow: 'hidden'
            }}>
              {userStories.length > 0 ? (
                userStories.map((story, idx) => (
                  <div
                    key={story.id}
                    style={{
                      padding: '4px 8px',
                      backgroundColor: '#f3f4f6',
                      borderRadius: '4px',
                      fontSize: '8px',
                      color: TEXT_PRIMARY,
                      lineHeight: '1.2',
                      border: `1px solid ${BORDER_COLOR}`,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      maxWidth: '180px'
                    }}
                  >
                    {idx + 1}. {story.title}
                  </div>
                ))
              ) : (
                <span style={{
                  fontSize: '9px',
                  color: TEXT_SECONDARY,
                  fontStyle: 'italic'
                }}>
                  Loading...
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Journey Map Table */}
        <div style={{
          border: `1px solid ${BORDER_COLOR}`,
          borderRadius: '8px',
          overflow: 'hidden'
        }}>
          {/* Stage Names Row */}
          <div style={{ display: 'flex', borderBottom: `2px solid ${PRIMARY_COLOR}` }}>
            <div style={{
              width: `${labelColumnWidth}px`,
              backgroundColor: '#fafafa',
              padding: '10px 12px',
              fontSize: '11px',
              fontWeight: '600',
              color: TEXT_SECONDARY,
              borderRight: `1px solid ${BORDER_COLOR}`
            }}>
              Journey Stages
            </div>
            {stages.map((stage, index) => (
              <div
                key={index}
                style={{
                  width: `${stageWidth}px`,
                  padding: '10px 12px',
                  backgroundColor: `linear-gradient(135deg, ${PRIMARY_COLOR}, #fb7b50)`,
                  borderRight: index < stageCount - 1 ? `1px solid ${BORDER_COLOR}` : 'none'
                }}
              >
                <div style={{
                  backgroundColor: PRIMARY_COLOR,
                  color: '#ffffff',
                  padding: '10px 12px',
                  borderRadius: '6px',
                  textAlign: 'center'
                }}>
                  <div style={{
                    fontSize: '14px',
                    fontWeight: '700',
                    lineHeight: '1.3',
                    wordWrap: 'break-word',
                    marginBottom: '4px'
                  }}>
                    {stage.name}
                  </div>
                  <div style={{
                    fontSize: '9px',
                    opacity: 0.95,
                    lineHeight: '1.3',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical'
                  }}>
                    {stage.description}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Touchpoints Row */}
          <div style={{ display: 'flex', borderBottom: `1px solid ${BORDER_COLOR}`, minHeight: `${ROW_HEIGHT}px` }}>
            <div style={{
              width: `${labelColumnWidth}px`,
              backgroundColor: '#fafafa',
              padding: '12px',
              fontSize: '11px',
              fontWeight: '600',
              color: TEXT_PRIMARY,
              borderRight: `1px solid ${BORDER_COLOR}`,
              display: 'flex',
              alignItems: 'flex-start',
              gap: '6px'
            }}>
              <span>📍</span> Touchpoints
            </div>
            {stages.map((stage, index) => (
              <div
                key={index}
                style={{
                  width: `${stageWidth}px`,
                  padding: '12px',
                  borderRight: index < stageCount - 1 ? `1px solid ${BORDER_COLOR}` : 'none',
                  backgroundColor: '#ffffff',
                  overflow: 'hidden'
                }}
              >
                {stage.touchpoints.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {stage.touchpoints.map((touchpoint, i) => (
                      <div
                        key={i}
                        style={{
                          fontSize: '9px',
                          color: TEXT_PRIMARY,
                          lineHeight: '1.4',
                          wordWrap: 'break-word'
                        }}
                      >
                        • {touchpoint}
                      </div>
                    ))}
                  </div>
                ) : (
                  <span style={{ fontSize: '9px', color: TEXT_SECONDARY, fontStyle: 'italic' }}>
                    No touchpoints
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Actions Row */}
          <div style={{ display: 'flex', borderBottom: `1px solid ${BORDER_COLOR}`, minHeight: `${ROW_HEIGHT}px` }}>
            <div style={{
              width: `${labelColumnWidth}px`,
              backgroundColor: '#fafafa',
              padding: '12px',
              fontSize: '11px',
              fontWeight: '600',
              color: TEXT_PRIMARY,
              borderRight: `1px solid ${BORDER_COLOR}`,
              display: 'flex',
              alignItems: 'flex-start',
              gap: '6px'
            }}>
              <span>⚡</span> Actions
            </div>
            {stages.map((stage, index) => (
              <div
                key={index}
                style={{
                  width: `${stageWidth}px`,
                  padding: '12px',
                  borderRight: index < stageCount - 1 ? `1px solid ${BORDER_COLOR}` : 'none',
                  backgroundColor: '#ffffff',
                  overflow: 'hidden'
                }}
              >
                {stage.actions.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {stage.actions.map((action, i) => (
                      <div
                        key={i}
                        style={{
                          fontSize: '9px',
                          color: TEXT_PRIMARY,
                          lineHeight: '1.4',
                          wordWrap: 'break-word'
                        }}
                      >
                        • {action}
                      </div>
                    ))}
                  </div>
                ) : (
                  <span style={{ fontSize: '9px', color: TEXT_SECONDARY, fontStyle: 'italic' }}>
                    No actions
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Thoughts Row */}
          <div style={{ display: 'flex', borderBottom: `1px solid ${BORDER_COLOR}`, minHeight: `${ROW_HEIGHT}px` }}>
            <div style={{
              width: `${labelColumnWidth}px`,
              backgroundColor: '#fafafa',
              padding: '12px',
              fontSize: '11px',
              fontWeight: '600',
              color: TEXT_PRIMARY,
              borderRight: `1px solid ${BORDER_COLOR}`,
              display: 'flex',
              alignItems: 'flex-start',
              gap: '6px'
            }}>
              <span>💭</span> Thoughts
            </div>
            {stages.map((stage, index) => (
              <div
                key={index}
                style={{
                  width: `${stageWidth}px`,
                  padding: '12px',
                  borderRight: index < stageCount - 1 ? `1px solid ${BORDER_COLOR}` : 'none',
                  backgroundColor: '#ffffff',
                  overflow: 'hidden'
                }}
              >
                {stage.thoughts.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {stage.thoughts.map((thought, i) => (
                      <div
                        key={i}
                        style={{
                          fontSize: '9px',
                          fontStyle: 'italic',
                          color: '#78716c',
                          lineHeight: '1.4',
                          wordWrap: 'break-word'
                        }}
                      >
                        &ldquo;{thought}&rdquo;
                      </div>
                    ))}
                  </div>
                ) : (
                  <span style={{ fontSize: '9px', color: TEXT_SECONDARY, fontStyle: 'italic' }}>
                    No thoughts
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Pain Points Row */}
          <div style={{ display: 'flex', borderBottom: `1px solid ${BORDER_COLOR}`, minHeight: `${ROW_HEIGHT}px` }}>
            <div style={{
              width: `${labelColumnWidth}px`,
              backgroundColor: '#fafafa',
              padding: '12px',
              fontSize: '11px',
              fontWeight: '600',
              color: TEXT_PRIMARY,
              borderRight: `1px solid ${BORDER_COLOR}`,
              display: 'flex',
              alignItems: 'flex-start',
              gap: '6px'
            }}>
              <span>⚠️</span> Pain Points
            </div>
            {stages.map((stage, index) => (
              <div
                key={index}
                style={{
                  width: `${stageWidth}px`,
                  padding: '12px',
                  borderRight: index < stageCount - 1 ? `1px solid ${BORDER_COLOR}` : 'none',
                  backgroundColor: '#ffffff',
                  overflow: 'hidden'
                }}
              >
                {stage.painPoints.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {stage.painPoints.map((pain, i) => (
                      <div
                        key={i}
                        style={{
                          fontSize: '9px',
                          color: '#dc2626',
                          lineHeight: '1.4',
                          wordWrap: 'break-word'
                        }}
                      >
                        ⚠ {pain}
                      </div>
                    ))}
                  </div>
                ) : (
                  <span style={{ fontSize: '9px', color: TEXT_SECONDARY, fontStyle: 'italic' }}>
                    No pain points
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Emotion Row */}
          <div style={{ display: 'flex', borderBottom: `1px solid ${BORDER_COLOR}`, minHeight: `${ROW_HEIGHT}px` }}>
            <div style={{
              width: `${labelColumnWidth}px`,
              backgroundColor: '#fafafa',
              padding: '12px',
              fontSize: '11px',
              fontWeight: '600',
              color: TEXT_PRIMARY,
              borderRight: `1px solid ${BORDER_COLOR}`,
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <span>😊</span> Emotion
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
                <div
                  key={index}
                  style={{
                    width: `${stageWidth}px`,
                    padding: '10px 12px',
                    borderRight: index < stageCount - 1 ? `1px solid ${BORDER_COLOR}` : 'none',
                    backgroundColor: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                >
                  <span style={{ fontSize: '24px', lineHeight: '1' }}>{emoji}</span>
                  <span style={{
                    fontSize: '16px',
                    fontWeight: '700',
                    color: color
                  }}>
                    {stage.emotions.toFixed(1)}
                  </span>
                </div>
              )
            })}
          </div>

          {/* Opportunities Row */}
          <div style={{ display: 'flex', minHeight: `${ROW_HEIGHT}px` }}>
            <div style={{
              width: `${labelColumnWidth}px`,
              backgroundColor: '#fafafa',
              padding: '12px',
              fontSize: '11px',
              fontWeight: '600',
              color: TEXT_PRIMARY,
              borderRight: `1px solid ${BORDER_COLOR}`,
              display: 'flex',
              alignItems: 'flex-start',
              gap: '6px'
            }}>
              <span>💡</span> Opportunities
            </div>
            {stages.map((stage, index) => (
              <div
                key={index}
                style={{
                  width: `${stageWidth}px`,
                  padding: '12px',
                  borderRight: index < stageCount - 1 ? `1px solid ${BORDER_COLOR}` : 'none',
                  backgroundColor: '#ffffff',
                  overflow: 'hidden'
                }}
              >
                <div style={{
                  fontSize: '9px',
                  color: '#15803d',
                  fontWeight: '500',
                  lineHeight: '1.4',
                  wordWrap: 'break-word'
                }}>
                  {stage.painPoints.length > 0
                    ? `Address ${stage.painPoints.length} pain point${stage.painPoints.length > 1 ? 's' : ''}`
                    : `Enhance experience`
                  }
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
