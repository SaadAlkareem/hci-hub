"use client";

import { useState, useEffect } from "react";
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  getFilteredRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
  type VisibilityState,
  type ColumnFiltersState,
  type Row,
} from "@tanstack/react-table";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ArrowUpDown,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  Eye,
  GripVertical,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type {
  UserStory,
  UserStoryPriority,
  UserStoryStatus,
} from "@/lib/types/database";
import { useUpdateStoryOrder } from "@/lib/hooks/use-user-stories";
import { toast } from "sonner";

interface UserStoriesTableProps {
  projectId: string;
  stories: UserStory[];
  isLoading?: boolean;
  onEdit?: (story: UserStory) => void;
  onDelete?: (story: UserStory) => void;
  onView?: (story: UserStory) => void;
  enableDragDrop?: boolean;
}

// Priority badge variant mapping
const priorityVariants: Record<
  UserStoryPriority,
  "default" | "secondary" | "destructive" | "outline"
> = {
  low: "secondary",
  medium: "default",
  high: "outline",
  critical: "destructive",
};

// Status badge variant mapping
const statusVariants: Record<
  UserStoryStatus,
  "default" | "secondary" | "outline"
> = {
  backlog: "secondary",
  in_progress: "default",
  done: "outline",
};

// Sortable Row Component
function SortableRow({
  row,
  onView,
}: {
  row: Row<UserStory>;
  onView?: (story: UserStory) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: row.original.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <TableRow
      ref={setNodeRef}
      style={style}
      data-state={row.getIsSelected() && "selected"}
      className={isDragging ? "relative z-50" : ""}
      onClick={() => onView?.(row.original)}
    >
      {/* Drag Handle Cell */}
      <TableCell className="w-[40px]">
        <button
          className="cursor-grab active:cursor-grabbing p-1 hover:bg-muted rounded"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </button>
      </TableCell>
      {row.getVisibleCells().map((cell) => (
        <TableCell key={cell.id}>
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      ))}
    </TableRow>
  );
}

export function UserStoriesTable({
  projectId,
  stories,
  isLoading = false,
  onEdit,
  onDelete,
  onView,
  enableDragDrop = true,
}: UserStoriesTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });
  const [orderedStories, setOrderedStories] = useState<UserStory[]>(stories);

  // Update ordered stories when stories prop changes
  useEffect(() => {
    setOrderedStories(stories);
  }, [stories]);

  // React Query mutation for updating story order
  const updateStoryOrder = useUpdateStoryOrder(projectId);

  // DnD Kit sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Require 8px movement before dragging starts
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Handle drag end
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = orderedStories.findIndex(
      (story) => story.id === active.id
    );
    const newIndex = orderedStories.findIndex((story) => story.id === over.id);

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    // Optimistically reorder locally
    const reorderedStories = arrayMove(orderedStories, oldIndex, newIndex);
    setOrderedStories(reorderedStories);

    // Calculate new priority_order values
    // Use a spacing of 1000 to allow for future insertions
    const updates = reorderedStories.map((story, index) => ({
      id: story.id,
      priority_order: (index + 1) * 1000,
    }));

    // Send update to backend
    updateStoryOrder.mutate(
      { stories: updates },
      {
        onError: () => {
          // Revert on error
          setOrderedStories(stories);
          toast.error("Failed to update story order");
        },
      }
    );
  };

  const columns: ColumnDef<UserStory>[] = [
    {
      accessorKey: "title",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="-ml-4"
          >
            Title
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const story = row.original;
        return (
          <div className="max-w-[300px]">
            <div className="font-medium truncate">{story.title}</div>
            <div className="text-xs text-muted-foreground truncate">
              As a {story.user_role}, I want to {story.action}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "priority",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="-ml-4"
          >
            Priority
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const priority = row.getValue("priority") as UserStoryPriority | null;
        if (!priority) return <span className="text-muted-foreground">-</span>;
        return (
          <div className="text-center w-[64px]">
            <Badge variant={priorityVariants[priority]} className="capitalize">
              {priority}
            </Badge>
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="-ml-4"
          >
            Status
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const status = row.getValue("status") as UserStoryStatus | null;
        if (!status) return <span className="text-muted-foreground">-</span>;
        return (
          <Badge variant={statusVariants[status]} className="capitalize">
            {status.replace("_", " ")}
          </Badge>
        );
      },
    },
    {
      accessorKey: "story_points",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="-ml-4"
          >
            Points
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const points = row.getValue("story_points") as number | null;
        return <div className="text-left pl-5 font-mono">{points ?? "-"}</div>;
      },
    },
    {
      accessorKey: "generation_method",
      header: "Method",
      cell: ({ row }) => {
        const method = row.original.generation_method;
        return (
          <div className="text-center w-[64px]">
            <Badge variant="outline" className="capitalize text-xs">
              {method === "ai_generated" ? "AI" : "Manual"}
            </Badge>
          </div>
        );
      },
    },
    {
      accessorKey: "dependencies",
      header: "Dependencies",
      cell: ({ row }) => {
        const deps = row.original.dependencies || [];
        if (deps.length === 0) {
          return <span className="text-muted-foreground text-sm">-</span>;
        }
        return (
          <div className="text-sm">
            {deps.length} {deps.length === 1 ? "dependency" : "dependencies"}
          </div>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const story = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-[#0a0a0a]">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              {onView && (
                <DropdownMenuItem
                  className="hover:bg-[#333333]"
                  onClick={() => {
                    onView(story);
                  }}
                >
                  View details
                </DropdownMenuItem>
              )}
              {onEdit && (
                <DropdownMenuItem
                  className="hover:bg-[#333333]"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(story);
                  }}
                >
                  Edit story
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator className="bg-white" />
              {onDelete && (
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(story);
                  }}
                  className="text-destructive hover:bg-[#333333]"
                >
                  Delete story
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  const table = useReactTable({
    data: orderedStories,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      pagination,
    },
    getRowId: (row) => row.id, // Use story ID as row ID for DnD
  });

  if (isLoading) {
    return <TableSkeleton />;
  }

  const content = (
    <div className="space-y-4">
      {/* Column visibility toggle */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          {table.getFilteredRowModel().rows.length} total stories
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <Eye className="mr-2 h-4 w-4" />
              Columns
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-[#0a0a0a]">
            {table
              .getAllColumns()
              .filter((column) => column.getCanHide())
              .map((column) => {
                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize hover:bg-[#333333]"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) =>
                      column.toggleVisibility(!!value)
                    }
                  >
                    {column.id}
                  </DropdownMenuCheckboxItem>
                );
              })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {enableDragDrop && (
                  <TableHead className="w-[40px]">
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                  </TableHead>
                )}
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {enableDragDrop ? (
              <>
                {table.getRowModel().rows?.length ? (
                  table
                    .getRowModel()
                    .rows.map((row) => (
                      <SortableRow key={row.id} row={row} onView={onView} />
                    ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length + 1}
                      className="h-24 text-center"
                    >
                      No user stories found.
                    </TableCell>
                  </TableRow>
                )}
              </>
            ) : (
              <>
                {table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() && "selected"}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="h-24 text-center"
                    >
                      No user stories found.
                    </TableCell>
                  </TableRow>
                )}
              </>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Page {table.getState().pagination.pageIndex + 1} of{" "}
          {table.getPageCount()}
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );

  if (enableDragDrop) {
    return (
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={table.getRowModel().rows.map((row) => row.id)}
          strategy={verticalListSortingStrategy}
        >
          {content}
        </SortableContext>
      </DndContext>
    );
  }

  return content;
}

function TableSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-32 bg-muted animate-pulse rounded" />
      <div className="rounded-md border">
        <div className="p-4 space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 bg-muted animate-pulse rounded" />
          ))}
        </div>
      </div>
    </div>
  );
}
