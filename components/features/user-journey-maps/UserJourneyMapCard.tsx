'use client'

import { UserJourneyMap } from '@/lib/types/database'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Trash2, Eye, FileDown } from 'lucide-react'
import { useState } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { useDeleteUserJourneyMap } from '@/lib/hooks/use-user-journey-maps'
import { useToast } from '@/hooks/use-toast'

interface UserJourneyMapCardProps {
  journeyMap: UserJourneyMap
  onView?: (journeyMap: UserJourneyMap) => void
  onExportPDF?: (journeyMap: UserJourneyMap) => void
}

export function UserJourneyMapCard({ journeyMap, onView, onExportPDF }: UserJourneyMapCardProps) {
  const { toast } = useToast()
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const deleteMutation = useDeleteUserJourneyMap(journeyMap.project_id)

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync(journeyMap.id)
      toast({
        title: 'Success',
        description: 'Journey map deleted successfully',
      })
      setShowDeleteDialog(false)
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete journey map',
        variant: 'destructive',
      })
    }
  }

  // Calculate average emotion across all stages
  const avgEmotion =
    journeyMap.stages.length > 0
      ? journeyMap.stages.reduce((sum, stage) => sum + stage.emotions, 0) / journeyMap.stages.length
      : 0

  const emotionLabel = avgEmotion >= 4 ? 'Positive' : avgEmotion >= 3 ? 'Neutral' : 'Negative'
  const emotionColor = avgEmotion >= 4 ? 'bg-green-500' : avgEmotion >= 3 ? 'bg-yellow-500' : 'bg-red-500'

  return (
    <>
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <CardTitle className="text-xl">{journeyMap.title}</CardTitle>
              {journeyMap.description && (
                <CardDescription className="line-clamp-2">{journeyMap.description}</CardDescription>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onView?.(journeyMap)}
                title="View details"
              >
                <Eye className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onExportPDF?.(journeyMap)}
                title="Export as PDF"
              >
                <FileDown className="h-4 w-4 text-blue-600" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowDeleteDialog(true)}
                title="Delete journey map"
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{journeyMap.stages.length} stages</Badge>
              <Badge className={emotionColor}>{emotionLabel} Journey</Badge>
            </div>

            {/* Preview of stage names */}
            <div className="flex flex-wrap gap-1 text-sm text-muted-foreground">
              {journeyMap.stages.slice(0, 4).map((stage, index) => (
                <span key={index}>
                  {stage.name}
                  {index < Math.min(3, journeyMap.stages.length - 1) && ' →'}
                </span>
              ))}
              {journeyMap.stages.length > 4 && <span>...</span>}
            </div>

            <div className="text-xs text-muted-foreground">
              Created {new Date(journeyMap.created_at).toLocaleDateString()}
            </div>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Journey Map</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{journeyMap.title}&quot;? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
