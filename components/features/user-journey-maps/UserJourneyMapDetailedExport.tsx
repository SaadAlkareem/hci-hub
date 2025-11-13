'use client'

import { UserJourneyMap, JourneyStage } from '@/lib/types/database'
import { forwardRef } from 'react'

interface UserJourneyMapDetailedExportProps {
  journeyMap: UserJourneyMap
}

// Fixed width, dynamic height based on number of stages
const EXPORT_WIDTH = 1400

export const UserJourneyMapDetailedExport = forwardRef<HTMLDivElement, UserJourneyMapDetailedExportProps>(
  ({ journeyMap }, ref) => {
    // Calculate height based on number of stages (more stages = more height)
    // Base: 200px header + stages in 2 columns, each ~220px tall (compact)
    const stagesPerColumn = Math.ceil(journeyMap.stages.length / 2)
    const calculatedHeight = 200 + (stagesPerColumn * 220) + 60 // header + stages + padding
    const exportHeight = Math.min(Math.max(calculatedHeight, 800), 2400) // Min 800px, max 2400px

    return (
      <div
        ref={ref}
        style={{
          position: 'absolute',
          left: '-9999px',
          top: '-9999px',
          width: `${EXPORT_WIDTH}px`,
          height: `${exportHeight}px`,
          backgroundColor: '#ffffff',
          fontFamily: 'Arial, sans-serif',
          overflow: 'visible',
          padding: '30px',
          boxSizing: 'border-box',
        }}
      >
        {/* Header */}
        <div style={{ marginBottom: '20px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: '0 0 8px 0', color: '#111827' }}>
            {journeyMap.title}
          </h2>
          {journeyMap.description && (
            <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>
              {journeyMap.description}
            </p>
          )}
          <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
            <span style={{ padding: '4px 12px', backgroundColor: '#f3f4f6', borderRadius: '6px', fontSize: '12px', color: '#374151' }}>
              {journeyMap.stages.length} stages
            </span>
            <span style={{ padding: '4px 12px', backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '6px', fontSize: '12px', color: '#6b7280' }}>
              Created {new Date(journeyMap.created_at).toLocaleDateString()}
            </span>
          </div>
        </div>

        <div style={{ width: '100%', height: '2px', backgroundColor: '#e5e7eb', margin: '20px 0' }} />

        {/* Journey Stages */}
        <div>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: '#111827' }}>Journey Stages</h3>
          <div style={{ display: 'grid', gridTemplateColumns: journeyMap.stages.length <= 2 ? '1fr' : 'repeat(2, 1fr)', gap: '12px' }}>
            {journeyMap.stages.map((stage, index) => (
              <div key={index} style={{ border: '1px solid #e5e7eb', borderRadius: '6px', backgroundColor: '#ffffff', overflow: 'hidden' }}>
                {/* Card Header */}
                <div style={{ padding: '12px', borderBottom: '1px solid #e5e7eb' }}>
                  <div style={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                        <span style={{ padding: '2px 6px', backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '3px', fontSize: '10px', color: '#6b7280' }}>
                          Stage {index + 1}
                        </span>
                        <span style={{ fontSize: '14px' }}>
                          {stage.emotions >= 4 ? '😊' : stage.emotions >= 3 ? '😐' : '😢'}
                        </span>
                      </div>
                      <h4 style={{ fontSize: '13px', fontWeight: '600', margin: '0 0 3px 0', color: '#111827' }}>{stage.name}</h4>
                      <p style={{ fontSize: '10px', color: '#6b7280', margin: 0, lineHeight: '1.4' }}>{stage.description}</p>
                    </div>
                  </div>
                </div>

                {/* Card Content */}
                <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {/* Actions */}
                  {stage.actions.length > 0 && (
                    <div>
                      <h5 style={{ fontSize: '10px', fontWeight: '600', marginBottom: '4px', color: '#111827' }}>Actions</h5>
                      <ul style={{ margin: 0, paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                        {stage.actions.map((action, i) => (
                          <li key={i} style={{ fontSize: '9px', color: '#6b7280', lineHeight: '1.4' }}>{action}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Thoughts */}
                  {stage.thoughts.length > 0 && (
                    <div>
                      <h5 style={{ fontSize: '10px', fontWeight: '600', marginBottom: '4px', color: '#111827' }}>Thoughts</h5>
                      <ul style={{ margin: 0, paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                        {stage.thoughts.map((thought, i) => (
                          <li key={i} style={{ fontSize: '9px', color: '#6b7280', fontStyle: 'italic', lineHeight: '1.4' }}>&ldquo;{thought}&rdquo;</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Pain Points */}
                  {stage.painPoints.length > 0 && (
                    <div>
                      <h5 style={{ fontSize: '10px', fontWeight: '600', marginBottom: '4px', color: '#dc2626' }}>Pain Points</h5>
                      <ul style={{ margin: 0, paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                        {stage.painPoints.map((pain, i) => (
                          <li key={i} style={{ fontSize: '9px', color: '#6b7280', lineHeight: '1.4' }}>{pain}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Touchpoints */}
                  {stage.touchpoints.length > 0 && (
                    <div>
                      <h5 style={{ fontSize: '10px', fontWeight: '600', marginBottom: '4px', color: '#111827' }}>Touchpoints</h5>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                        {stage.touchpoints.map((touchpoint, i) => (
                          <span key={i} style={{ padding: '3px 6px', backgroundColor: '#f3f4f6', borderRadius: '3px', fontSize: '9px', color: '#374151' }}>
                            {touchpoint}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Emotion Rating */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', paddingTop: '6px', borderTop: '1px solid #e5e7eb' }}>
                    <span style={{ fontSize: '10px', fontWeight: '500', color: '#111827' }}>Emotion:</span>
                    <div style={{ display: 'flex', gap: '3px' }}>
                      {[1, 2, 3, 4, 5].map((val) => (
                        <div
                          key={val}
                          style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            backgroundColor: val <= stage.emotions ? '#3b82f6' : '#e5e7eb',
                          }}
                        />
                      ))}
                    </div>
                    <span style={{ fontSize: '9px', color: '#6b7280' }}>
                      ({stage.emotions}/5)
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }
)

UserJourneyMapDetailedExport.displayName = 'UserJourneyMapDetailedExport'
