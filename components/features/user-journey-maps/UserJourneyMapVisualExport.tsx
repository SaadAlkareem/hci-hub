'use client'

import { UserJourneyMap, Persona, UserStory } from '@/lib/types/database'
import { forwardRef } from 'react'

interface UserJourneyMapVisualExportProps {
  journeyMap: UserJourneyMap
  persona?: Persona | null
  userStories?: UserStory[]
}

// Fixed size for A4 landscape - optimized for 96 DPI with 2x scale
// A4 landscape: 297mm x 210mm = 1122px x 794px at 96 DPI
// Using slightly larger dimensions for better quality when scaled and to fit all content
const EXPORT_WIDTH = 2000
const EXPORT_HEIGHT = 1300  // Increased to fit persona and user stories

export const UserJourneyMapVisualExport = forwardRef<HTMLDivElement, UserJourneyMapVisualExportProps>(
  ({ journeyMap, persona, userStories = [] }, ref) => {
    const stages = journeyMap.stages
    // Calculate stage width accounting for borders (1px between each column)
    // Total borders = stages.length (one border for each stage column on the right side)
    const borderSpace = stages.length > 0 ? stages.length : 0
    const stageWidth = stages.length > 0 ? (EXPORT_WIDTH - 200 - borderSpace - 40) / stages.length : 300

    // Calculate exact grid width to ensure right border aligns with last stage
    const gridWidth = 200 + (stageWidth * stages.length)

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
          padding: '23px',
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
            <span style={{ padding: '2px 10px 15px 10px', backgroundColor: '#f3f4f6', borderRadius: '4px', fontSize: '11px', color: '#374151' }}>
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
          <div style={{ display: 'grid', gridTemplateColumns: `200px repeat(${stages.length}, ${stageWidth}px)`, width: `${gridWidth}px`, border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#ffffff' }}>

            {/* Header Row - Stage Names */}
            <div style={{ backgroundColor: '#f9fafb', padding: '10px', borderBottom: '1px solid #e5e7eb', borderRight: '1px solid #e5e7eb', fontWeight: '600', fontSize: '13px', color: '#111827', display: 'flex', alignItems: 'center' }}>
              Journey Stages
            </div>
            {stages.map((stage, index) => (
              <div key={index} style={{ backgroundColor: '#eff6ff', padding: '10px', borderBottom: '1px solid #e5e7eb', borderRight: index === stages.length - 1 ? 'none' : '1px solid #e5e7eb' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <span style={{ padding: '4px 8px 15px 8px', backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '4px', fontSize: '11px', color: '#6b7280', display: 'inline-flex', alignItems: 'center', lineHeight: '1.2' }}>
                    Stage {index + 1}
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
                      <span key={i} style={{ padding: '5px 8px', backgroundColor: '#f3f4f6', borderRadius: '4px', fontSize: '11px', color: '#374151', wordWrap: 'break-word', overflowWrap: 'break-word', whiteSpace: 'normal', display: 'block', lineHeight: '1.5' }}>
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
                        <span style={{ color: '#3b82f6', fontWeight: '700', flexShrink: 0 }}>•</span>
                        <span style={{ lineHeight: '1.5', wordWrap: 'break-word', overflowWrap: 'break-word', wordBreak: 'break-word', whiteSpace: 'normal', flex: 1, minWidth: 0 }}>{action}</span>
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
                        <span style={{ color: '#dc2626', flexShrink: 0 }}>⚠</span>
                        <span style={{ lineHeight: '1.5', wordWrap: 'break-word', overflowWrap: 'break-word', wordBreak: 'break-word', whiteSpace: 'normal', flex: 1, minWidth: 0, color: '#dc2626' }}>{pain}</span>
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
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Persona Section */}
        {persona && (
          <div style={{ marginTop: '20px' }}>
            <div style={{ width: '100%', height: '1px', backgroundColor: '#e5e7eb', margin: '10px 0' }} />
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '10px', color: '#111827' }}>Persona</h3>
            <div style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '12px', backgroundColor: '#ffffff' }}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'start' }}>
                {persona.photo_url && (
                  <div style={{ width: '60px', height: '60px', borderRadius: '50%', overflow: 'hidden', flexShrink: 0, border: '2px solid #e5e7eb' }}>
                    <img src={persona.photo_url} alt={persona.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                )}
                <div style={{ flex: 1 }}>
                  <h4 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 4px 0', color: '#111827' }}>{persona.name}</h4>
                  {persona.role && <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 8px 0' }}>{persona.role}</p>}
                  <div style={{ display: 'flex', gap: '12px', fontSize: '11px', color: '#6b7280', flexWrap: 'wrap' }}>
                    {persona.age && <span>Age: {persona.age}</span>}
                    {persona.occupation && <span>Occupation: {persona.occupation}</span>}
                    {persona.location && <span>Location: {persona.location}</span>}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* User Stories Timeline Section */}
        {userStories.length > 0 && (
          <div style={{ marginTop: '20px' }}>
            <div style={{ width: '100%', height: '1px', backgroundColor: '#e5e7eb', margin: '10px 0' }} />
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '10px', color: '#111827' }}>User Stories Timeline</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {userStories.map((story, index) => (
                <div key={story.id} style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '10px', backgroundColor: '#ffffff' }}>
                  <div style={{ display: 'flex', alignItems: 'start', gap: '8px' }}>
                    <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#3b82f6', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '600', flexShrink: 0 }}>
                      {index + 1}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '12px', fontWeight: '500', margin: '0 0 4px 0', color: '#111827', wordWrap: 'break-word', overflowWrap: 'break-word', whiteSpace: 'normal' }}>
                        {story.title}
                      </p>
                      {story.user_story && (
                        <p style={{ fontSize: '11px', color: '#6b7280', margin: 0, fontStyle: 'italic', wordWrap: 'break-word', overflowWrap: 'break-word', whiteSpace: 'normal' }}>
                          {story.user_story}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }
)

UserJourneyMapVisualExport.displayName = 'UserJourneyMapVisualExport'
