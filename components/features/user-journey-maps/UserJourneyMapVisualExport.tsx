'use client'

import { UserJourneyMap } from '@/lib/types/database'
import { forwardRef } from 'react'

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
              <div key={index} style={{ padding: '10px', borderBottom: '1px solid #e5e7eb', borderRight: index === stages.length - 1 ? 'none' : '1px solid #e5e7eb', backgroundColor: '#ffffff' }}>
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
            <div style={{ backgroundColor: '#f9fafb', padding: '10px', borderBottom: '1px solid #e5e7eb', borderRight: '1px solid #e5e7eb', fontWeight: '500', fontSize: '12px', color: '#374151', display: 'flex', alignItems: 'center' }}>
              <span>⚠️ Pain Points</span>
            </div>
            {stages.map((stage, index) => (
              <div key={index} style={{ padding: '10px', borderBottom: '1px solid #e5e7eb', borderRight: index === stages.length - 1 ? 'none' : '1px solid #e5e7eb', backgroundColor: '#fef2f2' }}>
                {stage.painPoints.length > 0 ? (
                  <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {stage.painPoints.map((pain, i) => (
                      <li key={i} style={{ fontSize: '11px', display: 'flex', alignItems: 'start', gap: '6px' }}>
                        <span style={{ color: '#dc2626' }}>⚠</span>
                        <span style={{ lineHeight: '1.5', wordWrap: 'break-word', whiteSpace: 'normal', flex: 1, color: '#dc2626' }}>{pain}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span style={{ fontSize: '11px', color: '#9ca3af', fontStyle: 'italic' }}>No pain points</span>
                )}
              </div>
            ))}

            {/* Emotion Row */}
            <div style={{ backgroundColor: '#f9fafb', padding: '10px', borderBottom: '1px solid #e5e7eb', borderRight: '1px solid #e5e7eb', fontWeight: '500', fontSize: '12px', color: '#374151', display: 'flex', alignItems: 'center' }}>
              <span>😊 Emotion</span>
            </div>
            {stages.map((stage, index) => {
              let emoji = '😊'
              if (stage.emotions >= 4.5) emoji = '😊'
              else if (stage.emotions >= 3.5) emoji = '🙂'
              else if (stage.emotions >= 2.5) emoji = '😐'
              else if (stage.emotions >= 1.5) emoji = '😕'
              else emoji = '😢'

              return (
                <div key={index} style={{ padding: '10px', borderBottom: '1px solid #e5e7eb', borderRight: index === stages.length - 1 ? 'none' : '1px solid #e5e7eb', backgroundColor: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '24px', lineHeight: '1.2', display: 'inline-flex', alignItems: 'center' }}>{emoji}</span>
                    <span style={{ fontSize: '13px', fontWeight: '600', color: '#374151', lineHeight: '1.2' }}>{stage.emotions}/5</span>
                  </div>
                </div>
              )
            })}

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
