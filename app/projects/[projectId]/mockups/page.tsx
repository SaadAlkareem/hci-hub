'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { PlusCircle, ArrowLeft } from 'lucide-react';
import {
  useMockups,
  useCreateMockup,
  useUpdateMockup,
  useDeleteMockup,
} from '@/lib/hooks/use-mockups';
import {
  MockupCard,
  MockupFormDialog,
  MockupViewer,
} from '@/components/features/mockups';
import type { Mockup } from '@/lib/types/database';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

// --- 修正版ページコンポーネント ---
export default function MockupsPage({
  params,
}: {
  params: Promise<{ projectId: string }>; // ← Promise型にする
}) {
  // ✅ React.use() で Promise を解決
  const { projectId } = React.use(params);

  // --- (1) State Management ---
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedMockup, setSelectedMockup] = useState<Mockup | null>(null);
  const [viewingMockup, setViewingMockup] = useState<Mockup | null>(null);

  // --- (2) Data Fetching & Mutations ---
  const { data: mockups, isLoading, error } = useMockups(projectId);
  const createMutation = useCreateMockup(projectId);
  const updateMutation = useUpdateMockup(projectId, selectedMockup?.id || '');
  const deleteMutation = useDeleteMockup(projectId);

  // --- (3) Event Handlers ---
  const handleOpenCreateDialog = () => {
    setSelectedMockup(null);
    setCreateDialogOpen(true);
  };

  const handleOpenEditDialog = (mockup: Mockup) => {
    setSelectedMockup(mockup);
    setEditDialogOpen(true);
  };

  const handleOpenDeleteDialog = (mockup: Mockup) => {
    setSelectedMockup(mockup);
    setDeleteDialogOpen(true);
  };

  const handleViewMockup = (mockup: Mockup) => {
    setViewingMockup(mockup);
  };

  const handleCloseViewer = () => {
    setViewingMockup(null);
  };

  const confirmDelete = async () => {
    if (!selectedMockup) return;

    deleteMutation.mutate(selectedMockup.id, {
      onSuccess: () => {
        toast.success('Mockup deleted successfully!');
        setDeleteDialogOpen(false);
        setSelectedMockup(null);
      },
      onError: (error) => {
        toast.error(`Failed to delete mockup: ${error.message}`);
      },
    });
  };

  // --- (4) JSX ---
  if (viewingMockup) {
    return (
      <div className="space-y-4">
        <Button variant="outline" size="sm" onClick={handleCloseViewer}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to List
        </Button>
        <MockupViewer mockup={viewingMockup} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Mockups</h1>
        <Button onClick={handleOpenCreateDialog}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Mockup
        </Button>
      </div>

      {isLoading && <p>Loading mockups...</p>}

      {error && <p className="text-red-600">Error loading mockups: {error.message}</p>}

      {!isLoading && !error && (
        <>
          {mockups?.length === 0 && (
            <div className="text-center py-12 border-2 border-dashed rounded-lg">
              <h2 className="text-xl font-semibold mb-2">No mockups found</h2>
              <p className="text-slate-600 dark:text-slate-400 mb-4">
                Get started by adding your first Figma mockup.
              </p>
              <Button onClick={handleOpenCreateDialog}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Mockup
              </Button>
            </div>
          )}

          {mockups && mockups.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {mockups.map((mockup) => (
                <MockupCard
                  key={mockup.id}
                  mockup={mockup}
                  onView={() => handleViewMockup(mockup)}
                  onEdit={() => handleOpenEditDialog(mockup)}
                  onDelete={() => handleOpenDeleteDialog(mockup)}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Dialogs */}
      <MockupFormDialog
        projectId={projectId}
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={() => setCreateDialogOpen(false)}
      />

      <MockupFormDialog
        projectId={projectId}
        mockup={selectedMockup}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onSuccess={() => {
          setEditDialogOpen(false);
          setSelectedMockup(null);
        }}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the mockup &quot;{selectedMockup?.title}&quot;. 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={deleteMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
