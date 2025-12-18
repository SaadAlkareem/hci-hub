'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { BackButton } from '@/components/ui/back-button';
import { Plus, Layers, ExternalLink, Maximize, Minimize, Trash2 } from 'lucide-react';
import {
  useMockups,
  useDeleteMockup,
} from '@/lib/hooks/use-mockups';
import {
  MockupFormDialog,
  MockupViewer,
  MockupList,
} from '@/components/features/mockups';
import { FeaturePageLayout } from '@/components/shared/FeaturePageLayout';
import { FeatureEmptyState } from '@/components/shared/FeatureEmptyState';
import type { Mockup } from '@/lib/types/database';
import { DeleteConfirmDialog } from '@/components/shared/DeleteConfirmDialog';
import { TablePagination } from '@/components/ui/table-pagination';
import { usePagination } from '@/lib/hooks/use-pagination';
import { useFullscreen } from '@/lib/hooks/use-fullscreen';
import { usePageState } from '@/lib/hooks/use-page-state';
import { useCurrentProject } from '@/lib/contexts/ProjectContext';

export default function MockupsContent() {
  const { project, isLoading: isLoadingProject } = useCurrentProject();
  const projectId = project?.id || '';

  // --- (1) State Management ---
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedMockup, setSelectedMockup] = useState<Mockup | null>(null);
  const [viewingMockupId, setViewingMockupId] = useState<string | null>(null);
  // Track which mockups have been opened (their iframes should stay loaded)
  const [openedMockupIds, setOpenedMockupIds] = useState<Set<string>>(new Set());
  const viewerRef = React.useRef<HTMLDivElement>(null);
  const { isFullscreen, toggleFullscreen } = useFullscreen(viewerRef);

  // --- (2) Data Fetching & Mutations ---
  const { data: mockups, isLoading, error } = useMockups(projectId);
  const deleteMutation = useDeleteMockup(projectId);

  // Use page state hook with sessionStorage
  const { state: pageState, updateState } = usePageState({
    storageKey: 'mockupsPageState',
    defaultValues: { page: '1' },
  });

  // Use pagination hook with 12 items per page
  const pagination = usePagination<Mockup>({
    items: mockups || [],
    itemsPerPage: 12,
    initialPage: parseInt(pageState.page, 10),
  });

  // Sync pagination with page state
  useEffect(() => {
    const currentPageNum = parseInt(pageState.page, 10)
    if (pagination.currentPage !== currentPageNum) {
      updateState({ page: pagination.currentPage.toString() })
    }
  }, [pagination.currentPage]);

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
    setViewingMockupId(mockup.id);
    // Add to opened set so iframe stays loaded
    setOpenedMockupIds(prev => new Set(prev).add(mockup.id));
  };

  const handleCloseViewer = () => {
    setViewingMockupId(null);
  };

  const confirmDelete = async () => {
    if (!selectedMockup) return;

    deleteMutation.mutate(selectedMockup.id, {
      onSuccess: () => {
        toast.success('Mockup deleted successfully!');
        setDeleteDialogOpen(false);
        setSelectedMockup(null);
        // Close viewer if we're viewing the deleted mockup
        if (viewingMockupId === selectedMockup.id) {
          setViewingMockupId(null);
        }
        // Remove from opened set
        setOpenedMockupIds(prev => {
          const next = new Set(prev);
          next.delete(selectedMockup.id);
          return next;
        });
      },
      onError: (error) => {
        toast.error(`Failed to delete mockup: ${error.message}`);
      },
    });
  };

  if (isLoadingProject) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Project not found</p>
      </div>
    );
  }

  // Get mockups that have been opened (to render their iframes)
  const openedMockups = mockups?.filter(m => openedMockupIds.has(m.id)) || [];

  // --- (4) JSX ---
  // Render both list and detail views, using CSS to show/hide
  // This prevents iframe reload when switching between views
  return (
    <>
      {/* Detail Views - render all opened mockups, show only the active one */}
      {/* This keeps iframes loaded in DOM so they don't reload when switching */}
      {openedMockups.map(mockup => (
        <div
          key={mockup.id}
          className={viewingMockupId === mockup.id ? 'block' : 'hidden'}
        >
          <div className="w-full h-full py-4 px-2 sm:px-3 lg:px-4">
            <div className="mb-4 px-2">
              <BackButton onClick={handleCloseViewer} />
            </div>
            <MockupViewer
              mockup={mockup}
              viewerRef={viewingMockupId === mockup.id ? viewerRef : undefined}
              actions={
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    asChild
                  >
                    <a href={mockup.figma_url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Open in Figma
                    </a>
                  </Button>
                  <Button variant="outline" size="sm" onClick={toggleFullscreen}>
                    {isFullscreen ? (
                      <>
                        <Minimize className="h-4 w-4 mr-2" />
                        Exit Fullscreen
                      </>
                    ) : (
                      <>
                        <Maximize className="h-4 w-4 mr-2" />
                        Fullscreen
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenDeleteDialog(mockup)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                </>
              }
            />
          </div>
        </div>
      ))}

      {/* List View - hidden when viewing detail */}
      <div className={viewingMockupId ? 'hidden' : 'block'}>
        <FeaturePageLayout
          title="Mockups"
          description="Manage high-fidelity designs and prototypes"
          action={
            <Button onClick={handleOpenCreateDialog}>
              <Plus className="mr-2 h-4 w-4" />
              Create Mockup
            </Button>
          }
        >
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-muted-foreground">Loading...</p>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-red-500">Error: {error instanceof Error ? error.message : 'Failed to load mockups'}</p>
            </div>
          ) : !mockups || mockups.length === 0 ? (
            <FeatureEmptyState
              icon={Layers}
              title="No mockups yet"
              description="Get started by adding your first Figma mockup to document your design progress."
            />
          ) : (
            <div className="space-y-4">
              <MockupList
                mockups={pagination.paginatedItems}
                onView={handleViewMockup}
                onEdit={handleOpenEditDialog}
                onDelete={handleOpenDeleteDialog}
              />
              {pagination.totalPages > 1 && (
                <TablePagination
                  currentPage={pagination.currentPage}
                  totalPages={pagination.totalPages}
                  onPreviousPage={pagination.previousPage}
                  onNextPage={pagination.nextPage}
                  canPreviousPage={pagination.canPreviousPage}
                  canNextPage={pagination.canNextPage}
                />
              )}
            </div>
          )}
        </FeaturePageLayout>
      </div>

      {/* Dialogs - always available */}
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

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        itemName={selectedMockup?.title || ''}
        itemType="mockup"
        onConfirm={confirmDelete}
        isDeleting={deleteMutation.isPending}
      />
    </>
  );
}
