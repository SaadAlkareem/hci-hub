'use client'

import { UserJourneyMap, JourneyStage } from '@/lib/types/database'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Smile, Frown, Meh, Save, X, Edit2 } from 'lucide-react'
import { useState, useMemo, useCallback, useEffect } from 'react'
import { useUpdateUserJourneyMap } from '@/lib/hooks/use-user-journey-maps'
import { useToast } from '@/hooks/use-toast'

interface UserJourneyMapVisualEditableProps {
  journeyMap: UserJourneyMap
  projectId: string
  onSaveComplete?: () => void
  onJourneyMapChange?: (journeyMap: UserJourneyMap) => void
}

function EmotionIcon({ value }: { value: number }) {
  if (value >= 4) return <Smile className="h-5 w-5 text-green-500" />
  if (value >= 3) return <Meh className="h-5 w-5 text-yellow-500" />
  return <Frown className="h-5 w-5 text-red-500" />
}

export function UserJourneyMapVisualEditable({
  journeyMap,
  projectId,
  onSaveComplete,
  onJourneyMapChange
}: UserJourneyMapVisualEditableProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editedTitle, setEditedTitle] = useState(journeyMap.title)
  const [editedDescription, setEditedDescription] = useState(journeyMap.description || '')
  const [editedStages, setEditedStages] = useState<JourneyStage[]>(journeyMap.stages)
  const [draggedStageIndex, setDraggedStageIndex] = useState<number | null>(null)

  const { mutate: updateJourneyMap, isPending } = useUpdateUserJourneyMap(projectId, journeyMap.id)
  const { toast } = useToast()

  // Create a current journey map with edited values for live preview
  const currentJourneyMap = useMemo(() => ({
    ...journeyMap,
    title: editedTitle,
    description: editedDescription,
    stages: editedStages,
  }), [journeyMap, editedTitle, editedDescription, editedStages])

  // Notify parent component when journey map changes
  useEffect(() => {
    onJourneyMapChange?.(currentJourneyMap)
  }, [currentJourneyMap, onJourneyMapChange])

  // Update a specific stage field
  const updateStage = useCallback((stageIndex: number, updates: Partial<JourneyStage>) => {
    setEditedStages(prev => {
      const newStages = [...prev]
      newStages[stageIndex] = { ...newStages[stageIndex], ...updates }
      return newStages
    })
  }, [])

  // Handle emoji drag to update emotions
  const handleEmojiDrag = useCallback((stageIndex: number, clientY: number, containerRect: DOMRect) => {
    const relativeY = clientY - containerRect.top
    const containerHeight = containerRect.height

    // Calculate emotion value based on Y position (inverted: top = 5, bottom = 1)
    const emotionValue = 5 - ((relativeY / containerHeight) * 4)
    const clampedEmotion = Math.max(1, Math.min(5, emotionValue))
    const roundedEmotion = Math.round(clampedEmotion * 10) / 10 // Round to 1 decimal

    updateStage(stageIndex, { emotions: roundedEmotion })
  }, [updateStage])

  // Save changes
  const handleSave = useCallback(() => {
    // Clean up empty lines before saving
    const cleanedStages = editedStages.map(stage => ({
      ...stage,
      touchpoints: stage.touchpoints.filter(item => item.trim() !== ''),
      actions: stage.actions.filter(item => item.trim() !== ''),
      thoughts: stage.thoughts.filter(item => item.trim() !== ''),
      painPoints: stage.painPoints.filter(item => item.trim() !== ''),
    }))

    updateJourneyMap({
      title: editedTitle,
      description: editedDescription,
      stages: cleanedStages,
    }, {
      onSuccess: () => {
        // Update edited stages with cleaned data to remove empty lines from UI
        setEditedStages(cleanedStages)
        toast({
          title: 'Success',
          description: 'Journey map updated successfully',
        })
        setIsEditing(false)
        onSaveComplete?.()
      },
      onError: (error) => {
        toast({
          title: 'Error',
          description: error.message || 'Failed to update journey map',
          variant: 'destructive',
        })
      }
    })
  }, [editedTitle, editedDescription, editedStages, updateJourneyMap, toast, onSaveComplete])

  // Cancel editing
  const handleCancel = useCallback(() => {
    setEditedTitle(journeyMap.title)
    setEditedDescription(journeyMap.description || '')
    setEditedStages(journeyMap.stages)
    setIsEditing(false)
  }, [journeyMap])

  // Calculate emotion curve path for SVG
  const emotionCurvePath = useMemo(() => {
    const stages = editedStages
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

    // Check if all points have the same Y value (flat line)
    const allSameY = points.every(p => Math.abs(p.y - points[0].y) < 0.01)

    // Special case: all emotions are the same - draw a simple horizontal line
    if (allSameY) {
      const y = points[0].y
      const path = `M ${paddingLeft} ${y} L ${width - paddingRight} ${y}`
      return { path, points, width, height, paddingLeft, paddingRight, paddingTop, paddingBottom }
    }

    // Use cubic bezier curves for smoother lines
    let path = `M ${points[0].x} ${points[0].y}`

    for (let i = 0; i < points.length - 1; i++) {
      const current = points[i]
      const next = points[i + 1]

      // Calculate control points for smooth cubic bezier curve
      const tension = 0.3 // Tension factor (0 = straight, 1 = very curved)

      // Control point 1: extends from current point
      const cp1x = current.x + (next.x - current.x) * tension
      const cp1y = current.y

      // Control point 2: approaches next point
      const cp2x = next.x - (next.x - current.x) * tension
      const cp2y = next.y

      // Create cubic bezier curve
      path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${next.x} ${next.y}`
    }

    return { path, points, width, height, paddingLeft, paddingRight, paddingTop, paddingBottom }
  }, [editedStages])

  return (
    <div className="space-y-6">
      {/* Header with Edit/Save controls */}
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {isEditing ? (
            <div className="space-y-3">
              <Input
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                className="text-2xl font-bold"
                placeholder="Journey map title"
              />
              <Textarea
                value={editedDescription}
                onChange={(e) => setEditedDescription(e.target.value)}
                className="text-muted-foreground"
                placeholder="Journey map description (optional)"
                rows={2}
              />
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-bold mb-2">{editedTitle}</h2>
              {editedDescription && (
                <p className="text-muted-foreground">{editedDescription}</p>
              )}
            </>
          )}
          <div className="flex gap-2 mt-3">
            <Badge variant="secondary">{editedStages.length} stages</Badge>
            <Badge variant="outline">
              Created {new Date(journeyMap.created_at).toLocaleDateString()}
            </Badge>
          </div>
        </div>

        <div className="flex gap-2">
          {isEditing ? (
            <>
              <Button
                onClick={handleCancel}
                variant="outline"
                size="sm"
                disabled={isPending}
              >
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                size="sm"
                disabled={isPending}
              >
                <Save className="h-4 w-4 mr-2" />
                {isPending ? 'Saving...' : 'Save Changes'}
              </Button>
            </>
          ) : (
            <Button
              onClick={() => setIsEditing(true)}
              size="sm"
            >
              <Edit2 className="h-4 w-4 mr-2" />
              Edit
            </Button>
          )}
        </div>
      </div>

      <Separator />

      {/* Visual Journey Map Grid */}
      <div className="w-full overflow-x-auto pb-4">
        <div className="min-w-max">
          <div className="grid gap-0 border rounded-lg overflow-hidden bg-background"
               style={{
                 gridTemplateColumns: `200px repeat(${editedStages.length}, minmax(220px, 1fr))`
               }}>

            {/* Header Row - Stage Names */}
            <div className="bg-muted/50 p-4 border-b border-r font-semibold sticky left-0 z-10">
              Journey Stages
            </div>
            {editedStages.map((stage, stageIndex) => (
              <div key={stageIndex} className="bg-primary/5 p-4 border-b border-r last:border-r-0">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline" className="text-xs">Stage {stageIndex + 1}</Badge>
                  <EmotionIcon value={stage.emotions} />
                </div>
                {isEditing ? (
                  <div className="space-y-2">
                    <Input
                      value={stage.name}
                      onChange={(e) => updateStage(stageIndex, { name: e.target.value })}
                      className="font-bold text-sm h-8"
                      placeholder="Stage name"
                    />
                    <Textarea
                      value={stage.description}
                      onChange={(e) => updateStage(stageIndex, { description: e.target.value })}
                      className="text-xs min-h-[60px]"
                      placeholder="Stage description"
                      rows={3}
                    />
                  </div>
                ) : (
                  <>
                    <h3 className="font-bold text-sm mb-1.5 leading-tight">{stage.name}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">{stage.description}</p>
                  </>
                )}
              </div>
            ))}

            {/* Touchpoints Row */}
            <div className="bg-muted/30 p-4 border-b border-r font-medium text-sm flex items-center sticky left-0 z-10">
              <span className="flex items-center gap-2">
                <span className="text-lg">📍</span>
                Touchpoints
              </span>
            </div>
            {editedStages.map((stage, stageIndex) => (
              <div key={stageIndex} className="p-4 border-b border-r last:border-r-0 bg-background">
                {isEditing ? (
                  <div className="space-y-1">
                    <Textarea
                      value={stage.touchpoints.join('\n')}
                      onChange={(e) => {
                        const items = e.target.value.split('\n').slice(0, 5).map(item => item.slice(0, 50))
                        updateStage(stageIndex, { touchpoints: items })
                      }}
                      className="text-xs min-h-[100px]"
                      placeholder="Enter touchpoints (one per line, max 5, 50 chars each)"
                      rows={5}
                    />
                    <p className="text-xs text-muted-foreground">{stage.touchpoints.length}/5 items</p>
                  </div>
                ) : stage.touchpoints.length > 0 ? (
                  <div className="space-y-1.5">
                    {stage.touchpoints.map((touchpoint, i) => (
                      <div key={i}>
                        <Badge variant="secondary" className="text-xs">
                          {touchpoint}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs text-muted-foreground italic">No touchpoints</span>
                )}
              </div>
            ))}

            {/* Actions Row */}
            <div className="bg-muted/30 p-4 border-b border-r font-medium text-sm flex items-center sticky left-0 z-10">
              <span className="flex items-center gap-2">
                <span className="text-lg">⚡</span>
                Actions
              </span>
            </div>
            {editedStages.map((stage, stageIndex) => (
              <div key={stageIndex} className="p-4 border-b border-r last:border-r-0 bg-background">
                {isEditing ? (
                  <div className="space-y-1">
                    <Textarea
                      value={stage.actions.join('\n')}
                      onChange={(e) => {
                        const items = e.target.value.split('\n').slice(0, 5).map(item => item.slice(0, 50))
                        updateStage(stageIndex, { actions: items })
                      }}
                      className="text-xs min-h-[100px]"
                      placeholder="Enter actions (one per line, max 5, 50 chars each)"
                      rows={5}
                    />
                    <p className="text-xs text-muted-foreground">{stage.actions.length}/5 items</p>
                  </div>
                ) : stage.actions.length > 0 ? (
                  <ul className="space-y-1.5">
                    {stage.actions.map((action, i) => (
                      <li key={i} className="text-xs flex items-start gap-1.5">
                        <span className="text-primary mt-0.5 font-bold">•</span>
                        <span className="leading-relaxed">{action}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-xs text-muted-foreground italic">No actions</span>
                )}
              </div>
            ))}

            {/* Thoughts Row */}
            <div className="bg-muted/30 p-4 border-b border-r font-medium text-sm flex items-center sticky left-0 z-10">
              <span className="flex items-center gap-2">
                <span className="text-lg">💭</span>
                Thoughts
              </span>
            </div>
            {editedStages.map((stage, stageIndex) => (
              <div key={stageIndex} className="p-4 border-b border-r last:border-r-0 bg-background">
                {isEditing ? (
                  <div className="space-y-1">
                    <Textarea
                      value={stage.thoughts.join('\n')}
                      onChange={(e) => {
                        const items = e.target.value.split('\n').slice(0, 5).map(item => item.slice(0, 50))
                        updateStage(stageIndex, { thoughts: items })
                      }}
                      className="text-xs min-h-[100px]"
                      placeholder="Enter thoughts (one per line, max 5, 50 chars each)"
                      rows={5}
                    />
                    <p className="text-xs text-muted-foreground">{stage.thoughts.length}/5 items</p>
                  </div>
                ) : stage.thoughts.length > 0 ? (
                  <ul className="space-y-1.5">
                    {stage.thoughts.map((thought, i) => (
                      <li key={i} className="text-xs italic text-muted-foreground leading-relaxed">
                        &quot;{thought}&quot;
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-xs text-muted-foreground italic">No thoughts</span>
                )}
              </div>
            ))}

            {/* Pain Points Row */}
            <div className="bg-muted/30 p-4 border-b border-r font-medium text-sm flex items-center text-destructive sticky left-0 z-10">
              <span className="flex items-center gap-2">
                <span className="text-lg">⚠️</span>
                Pain Points
              </span>
            </div>
            {editedStages.map((stage, stageIndex) => (
              <div key={stageIndex} className="p-4 border-b border-r last:border-r-0 bg-destructive/5">
                {isEditing ? (
                  <div className="space-y-1">
                    <Textarea
                      value={stage.painPoints.join('\n')}
                      onChange={(e) => {
                        const items = e.target.value.split('\n').slice(0, 5).map(item => item.slice(0, 50))
                        updateStage(stageIndex, { painPoints: items })
                      }}
                      className="text-xs min-h-[100px]"
                      placeholder="Enter pain points (one per line, max 5, 50 chars each)"
                      rows={5}
                    />
                    <p className="text-xs text-muted-foreground">{stage.painPoints.length}/5 items</p>
                  </div>
                ) : stage.painPoints.length > 0 ? (
                  <ul className="space-y-1.5">
                    {stage.painPoints.map((pain, i) => (
                      <li key={i} className="text-xs flex items-start gap-1.5 text-destructive">
                        <span className="mt-0.5">⚠</span>
                        <span className="leading-relaxed">{pain}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-xs text-muted-foreground italic">No pain points</span>
                )}
              </div>
            ))}

            {/* Emotional Curve Row */}
            <div className="bg-muted/30 p-4 border-b border-r font-medium text-sm flex items-center sticky left-0 z-10">
              <span className="flex items-center gap-2">
                <span className="text-lg">📈</span>
                Emotional Curve
              </span>
            </div>
            <div
              className="p-6 border-b border-r-0 relative"
              style={{ gridColumn: '2 / -1' }}
            >
              <div className="w-full h-48 relative pl-6">
                <svg
                  viewBox={`0 0 ${emotionCurvePath.width} ${emotionCurvePath.height}`}
                  className="w-full h-full"
                  preserveAspectRatio="none"
                  style={{ position: 'absolute', left: '1.5rem', right: 0, top: 0, bottom: 0, width: 'calc(100% - 1.5rem)' }}
                >
                  {/* Background gradient zones */}
                  <defs>
                    <linearGradient id="emotionGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#22c55e" stopOpacity="0.1" />
                      <stop offset="50%" stopColor="#eab308" stopOpacity="0.1" />
                      <stop offset="100%" stopColor="#ef4444" stopOpacity="0.1" />
                    </linearGradient>
                    <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="#a855f7" />
                    </linearGradient>
                  </defs>

                  {/* Background fill */}
                  <rect x="0" y="0" width="100" height="100" fill="url(#emotionGradient)" />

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
                        strokeWidth="1"
                        strokeDasharray="4,4"
                      />
                    )
                  })}

                  {/* Area under curve */}
                  {editedStages.length > 0 && (() => {
                    const allSameY = emotionCurvePath.points.every(p => Math.abs(p.y - emotionCurvePath.points[0].y) < 0.01)
                    if (allSameY) {
                      // For flat lines, create a larger area to make it visible
                      const y = emotionCurvePath.points[0].y
                      const areaHeight = 8
                      return (
                        <rect
                          x={emotionCurvePath.paddingLeft}
                          y={y - areaHeight/2}
                          width={emotionCurvePath.width - emotionCurvePath.paddingLeft - emotionCurvePath.paddingRight}
                          height={areaHeight}
                          fill="url(#lineGradient)"
                          fillOpacity="0.15"
                        />
                      )
                    }
                    return (
                      <path
                        d={`${emotionCurvePath.path} L ${emotionCurvePath.width - emotionCurvePath.paddingRight} ${emotionCurvePath.height - emotionCurvePath.paddingBottom} L ${emotionCurvePath.paddingLeft} ${emotionCurvePath.height - emotionCurvePath.paddingBottom} Z`}
                        fill="url(#lineGradient)"
                        fillOpacity="0.1"
                      />
                    )
                  })()}

                  {/* Main emotion curve line */}
                  {editedStages.length > 0 && (() => {
                    const allSameY = emotionCurvePath.points.every(p => Math.abs(p.y - emotionCurvePath.points[0].y) < 0.01)
                    if (allSameY) {
                      // For flat lines, use much larger strokeWidth to compensate for Y-axis compression with preserveAspectRatio="none"
                      const y = emotionCurvePath.points[0].y
                      return (
                        <line
                          x1={emotionCurvePath.paddingLeft}
                          y1={y}
                          x2={emotionCurvePath.width - emotionCurvePath.paddingRight}
                          y2={y}
                          stroke="url(#lineGradient)"
                          strokeWidth="10"
                          strokeLinecap="round"
                          opacity="1"
                          style={{ mixBlendMode: 'normal' }}
                        />
                      )
                    }
                    return (
                      <path
                        d={emotionCurvePath.path}
                        fill="none"
                        stroke="url(#lineGradient)"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                        filter="drop-shadow(0 1px 2px rgba(0,0,0,0.08))"
                      />
                    )
                  })()}
                </svg>

                {/* Emoji markers */}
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

                  return isEditing ? (
                    <div
                      key={index}
                      className="absolute flex flex-col items-center gap-2 select-none"
                      style={{
                        left: `${leftPercent}%`,
                        top: `${topPercent}%`,
                        transform: 'translate(-50%, -50%)',
                        cursor: draggedStageIndex === index ? 'grabbing' : 'grab',
                        transition: draggedStageIndex === index ? 'none' : 'top 0.2s ease-out',
                      }}
                      onMouseDown={(e) => {
                        e.preventDefault()
                        setDraggedStageIndex(index)
                        const container = e.currentTarget.parentElement
                        if (container) {
                          const rect = container.getBoundingClientRect()
                          handleEmojiDrag(index, e.clientY, rect)

                          const handleMouseMove = (moveEvent: MouseEvent) => {
                            handleEmojiDrag(index, moveEvent.clientY, rect)
                          }

                          const handleMouseUp = () => {
                            setDraggedStageIndex(null)
                            document.removeEventListener('mousemove', handleMouseMove)
                            document.removeEventListener('mouseup', handleMouseUp)
                          }

                          document.addEventListener('mousemove', handleMouseMove)
                          document.addEventListener('mouseup', handleMouseUp)
                        }
                      }}
                    >
                      <span className="text-3xl pointer-events-none" style={{ filter: draggedStageIndex === index ? 'brightness(1.2) drop-shadow(0 4px 8px rgba(0,0,0,0.2))' : 'none' }}>
                        {emoji}
                      </span>
                      <span className="text-xs font-bold text-primary bg-background/90 px-2 py-0.5 rounded-full border border-primary/20">
                        {editedStages[index].emotions.toFixed(1)}
                      </span>
                    </div>
                  ) : (
                    <div
                      key={index}
                      className="absolute pointer-events-none"
                      style={{
                        left: `${leftPercent}%`,
                        top: `${topPercent}%`,
                        transform: 'translate(-50%, -50%)',
                        fontSize: '28px',
                        lineHeight: 1,
                      }}
                    >
                      {emoji}
                    </div>
                  )
                })}

                {/* Scale numbers (1-5) as HTML overlays */}
                {[1, 2, 3, 4, 5].map((level) => {
                  const availableHeight = emotionCurvePath.height - (emotionCurvePath.paddingTop ?? 0) - (emotionCurvePath.paddingBottom ?? 0)
                  const y = (emotionCurvePath.paddingTop ?? 0) + availableHeight - ((level - 1) / 4) * availableHeight
                  const topPercent = (y / emotionCurvePath.height) * 100

                  return (
                    <div
                      key={level}
                      className="absolute left-0 text-xs font-semibold text-gray-600"
                      style={{
                        top: `${topPercent}%`,
                        transform: 'translateY(-50%)',
                      }}
                    >
                      {level}
                    </div>
                  )
                })}
              </div>

              {/* Emotion scale legend */}
              <div className="flex items-center justify-between mt-4 px-2">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <Frown className="h-4 w-4 text-red-500" />
                    <span className="text-xs font-medium text-muted-foreground">1-2 Frustrated</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <Meh className="h-4 w-4 text-yellow-500" />
                    <span className="text-xs font-medium text-muted-foreground">3 Neutral</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <Smile className="h-4 w-4 text-green-500" />
                    <span className="text-xs font-medium text-muted-foreground">4-5 Satisfied</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Opportunities Row */}
            <div className="bg-muted/30 p-4 border-r font-medium text-sm flex items-center sticky left-0 z-10">
              <span className="flex items-center gap-2">
                <span className="text-lg">💡</span>
                Opportunities
              </span>
            </div>
            {editedStages.map((stage, index) => (
              <div key={index} className="p-4 border-r last:border-r-0 bg-background">
                <div className="text-xs space-y-1.5">
                  <p className="text-green-700 dark:text-green-400 font-medium">
                    💡 Enhance {stage.name.toLowerCase()}
                  </p>
                  {stage.painPoints.length > 0 && (
                    <p className="text-muted-foreground leading-relaxed">
                      Address {stage.painPoints.length} pain point{stage.painPoints.length > 1 ? 's' : ''} to improve experience
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
