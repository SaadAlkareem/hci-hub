"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCurrentProject } from "@/lib/contexts/ProjectContext";
import {
  useUserStories,
  useCreateUserStory,
  useUpdateUserStory,
  useDeleteUserStory,
  useUserStoryJourneyMapDependencies,
} from "@/lib/hooks/use-user-stories";
import type { UpdateUserStoryInput } from "@/lib/validations/user-story";
import {
  UserStoriesTable,
  UserStoryForm,
} from "@/components/features/user-stories";
import { UserStoryFormEnhanced } from "@/components/features/user-stories";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { ExternalLink, AlertTriangle, Loader2 } from "lucide-react";
import type { UserStory } from "@/lib/types/database";

export default function UserStoriesPage() {
  const router = useRouter();
  const { project, isLoading: projectLoading } = useCurrentProject();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedStory, setSelectedStory] = useState<UserStory | null>(null);

  const { data: paginatedData, isLoading: storiesLoading } = useUserStories(
    project?.id || "",
    {
      sort: "priority_order",
      order: "asc",
    },
    {
      enabled: !!project?.id,
    }
  );

  const userStories = paginatedData?.items || [];

  const createMutation = useCreateUserStory(project?.id || "");
  const updateMutation = useUpdateUserStory(project?.id || "");
  const deleteMutation = useDeleteUserStory(project?.id || "");

  // Fetch journey map dependencies for the selected story
  const { data: dependenciesData, isLoading: dependenciesLoading } =
    useUserStoryJourneyMapDependencies(
      project?.id || "",
      selectedStory?.id || "",
      { enabled: showDeleteDialog && !!selectedStory }
    );

  const journeyMapDependencies = dependenciesData?.journeyMaps || [];
  const hasDependencies = (dependenciesData?.count || 0) > 0;

  if (projectLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Loading project...</p>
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

  const handleCreateStory = () => {
    setShowCreateDialog(true);
  };

  const handleEditStory = (story: UserStory) => {
    setSelectedStory(story);
    setShowEditDialog(true);
  };

  const handleDeleteStory = (story: UserStory) => {
    setSelectedStory(story);
    setShowDeleteDialog(true);
  };

  const handleViewStory = (story: UserStory) => {
    router.push(`/projects/${project.id}/user-stories/${story.id}`);
  };

  const handleCreateSubmit = async (
    values: Partial<UserStory> & {
      generation_method: "manual" | "ai_generated";
    }
  ) => {
    const createInput = {
      title: values.title!,
      user_role: values.user_role!,
      action: values.action!,
      benefit: values.benefit!,
      description: values.description || null,
      acceptance_criteria: values.acceptance_criteria || [],
      priority: values.priority || "medium",
      status: values.status || "backlog",
      story_points: values.story_points || null,
      dependencies: values.dependencies || [],
      generation_method: values.generation_method,
    };
    await createMutation.mutateAsync(createInput);
    setShowCreateDialog(false);
  };

  const handleEditSubmit = async (values: Partial<UserStory>) => {
    if (!selectedStory) return;

    const updateData: UpdateUserStoryInput = {
      ...(values.title !== undefined && { title: values.title }),
      ...(values.user_role !== undefined && { user_role: values.user_role }),
      ...(values.action !== undefined && { action: values.action }),
      ...(values.benefit !== undefined && { benefit: values.benefit }),
      ...(values.description !== undefined && {
        description: values.description,
      }),
      ...(values.acceptance_criteria !== undefined &&
        values.acceptance_criteria !== null && {
          acceptance_criteria: values.acceptance_criteria,
        }),
      ...(values.priority !== undefined &&
        values.priority !== null && { priority: values.priority }),
      ...(values.status !== undefined &&
        values.status !== null && { status: values.status }),
      ...(values.story_points !== undefined && {
        story_points: values.story_points,
      }),
      ...(values.dependencies !== undefined && {
        dependencies: values.dependencies,
      }),
      generation_method: values.generation_method,
    };

    await updateMutation.mutateAsync({
      storyId: selectedStory.id,
      data: updateData,
    });
    setShowEditDialog(false);
    setSelectedStory(null);
  };

  const handleConfirmDelete = async () => {
    if (!selectedStory) return;
    await deleteMutation.mutateAsync(selectedStory.id);
    setShowDeleteDialog(false);
    setSelectedStory(null);
  };

  return (
    <div className="container mx-auto py-8 px-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">User Stories</h1>
          <p className="text-muted-foreground mt-1">
            Manage and organize your project requirements
          </p>
        </div>
        <Button onClick={handleCreateStory}>Create User Story</Button>
      </div>

      {/* User Stories Table */}
      <UserStoriesTable
        projectId={project.id}
        stories={userStories}
        isLoading={storiesLoading}
        onEdit={handleEditStory}
        onDelete={handleDeleteStory}
        onView={handleViewStory}
        enableDragDrop={true}
      />

      {/* Create User Story Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New User Story</DialogTitle>
            <DialogDescription>
              Add a new user story to your project. Toggle between manual entry
              and AI generation.
            </DialogDescription>
          </DialogHeader>
          <UserStoryFormEnhanced
            projectId={project.id}
            availableStories={userStories}
            onSubmit={handleCreateSubmit}
            isSubmitting={createMutation.isPending}
            submitLabel="Create User Story"
          />
        </DialogContent>
      </Dialog>

      {/* Edit User Story Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit User Story</DialogTitle>
            <DialogDescription>
              Update the user story details.
            </DialogDescription>
          </DialogHeader>
          {selectedStory && (
            <UserStoryForm
              projectId={project.id}
              defaultValues={selectedStory}
              availableStories={userStories.filter(
                (s) => s.id !== selectedStory.id
              )}
              onSubmit={handleEditSubmit}
              isSubmitting={updateMutation.isPending}
              submitLabel="Update User Story"
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="max-w-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete User Story</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{selectedStory?.title}
              &quot;? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {/* Journey Map Dependencies Warning - Always reserve space */}
          <div className="">
            {!dependenciesLoading && hasDependencies && (
              <div className="my-4 rounded-lg border border-destructive/50 bg-destructive/10 p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-destructive mt-0.5 flex-shrink-0" />
                  <div className="flex-1 space-y-3">
                    <div>
                      <h4 className="font-semibold text-destructive mb-1">
                        Cascade Deletion Warning
                      </h4>
                      <p className="text-sm text-foreground/90">
                        Deleting this user story will also permanently delete
                        the following {journeyMapDependencies.length} journey{" "}
                        {journeyMapDependencies.length === 1 ? "map" : "maps"}{" "}
                        that reference it:
                      </p>
                    </div>

                    {/* Scrollable List of Journey Maps */}
                    <div className="max-h-[300px] overflow-y-auto space-y-2 pr-2">
                      {journeyMapDependencies.map((journeyMap) => (
                        <div
                          key={journeyMap.id}
                          className="flex items-center justify-between rounded-md border bg-background p-3 hover:bg-accent/50 transition-colors"
                        >
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-base truncate">
                              {journeyMap.title}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Created{" "}
                              {new Date(
                                journeyMap.created_at
                              ).toLocaleDateString()}
                            </p>
                          </div>
                          <Link
                            href={`/projects/${project.id}/user-journey-maps`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ml-3 flex items-center gap-1 text-sm text-primary hover:underline flex-shrink-0"
                            onClick={(e) => e.stopPropagation()}
                          >
                            View
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={dependenciesLoading || deleteMutation.isPending}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={dependenciesLoading || deleteMutation.isPending}
            >
              {dependenciesLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Checking...
                </>
              ) : deleteMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : hasDependencies ? (
                `Delete Story & ${journeyMapDependencies.length} Journey ${
                  journeyMapDependencies.length === 1 ? "Map" : "Maps"
                }`
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
