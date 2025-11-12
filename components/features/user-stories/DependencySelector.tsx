"use client";

import { useState, useMemo } from "react";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type {
  UserStory,
  Dependency,
  DependencyType,
} from "@/lib/types/database";

interface DependencySelectorProps {
  currentStoryId?: string;
  availableStories: UserStory[];
  value: Dependency[];
  onChange: (dependencies: Dependency[]) => void;
  disabled?: boolean;
}

const dependencyTypeLabels: Record<DependencyType, string> = {
  blocks: "Blocks",
  requires: "Requires",
  relates_to: "Relates to",
};

const dependencyTypeDescriptions: Record<DependencyType, string> = {
  blocks: "This story blocks the selected story from being completed",
  requires: "This story requires the selected story to be completed first",
  relates_to: "This story is related to the selected story",
};

export function DependencySelector({
  currentStoryId,
  availableStories,
  value,
  onChange,
  disabled = false,
}: DependencySelectorProps) {
  const [open, setOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<DependencyType>("requires");

  // Filter out current story and already selected stories
  const filteredStories = useMemo(() => {
    const selectedIds = new Set(value.map((dep) => dep.story_id));
    return availableStories.filter(
      (story) => story.id !== currentStoryId && !selectedIds.has(story.id)
    );
  }, [availableStories, currentStoryId, value]);

  const handleAddDependency = (storyId: string) => {
    const newDependency: Dependency = {
      story_id: storyId,
      type: selectedType,
    };
    onChange([...value, newDependency]);
    setOpen(false);
  };

  const handleRemoveDependency = (storyId: string) => {
    onChange(value.filter((dep) => dep.story_id !== storyId));
  };

  const handleUpdateDependencyType = (
    storyId: string,
    type: DependencyType
  ) => {
    onChange(
      value.map((dep) => (dep.story_id === storyId ? { ...dep, type } : dep))
    );
  };

  const getStoryById = (storyId: string) => {
    return availableStories.find((story) => story.id === storyId);
  };

  return (
    <div className="space-y-3">
      {/* Selected Dependencies */}
      {value.length > 0 && (
        <div className="space-y-2">
          {value.map((dep) => {
            const story = getStoryById(dep.story_id);
            if (!story) return null;

            return (
              <div
                key={dep.story_id}
                className="flex items-center gap-2 p-2 border rounded-md bg-white"
              >
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">
                    {story.title}
                  </div>
                  <div className="text-xs text-muted-foreground truncate">
                    As a {story.user_role}
                  </div>
                </div>
                <Select
                  value={dep.type}
                  onValueChange={(type) =>
                    handleUpdateDependencyType(
                      dep.story_id,
                      type as DependencyType
                    )
                  }
                  disabled={disabled}
                >
                  <SelectTrigger className="w-[130px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    {(
                      Object.keys(dependencyTypeLabels) as DependencyType[]
                    ).map((type) => (
                      <SelectItem key={type} value={type}>
                        {dependencyTypeLabels[type]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveDependency(dep.story_id)}
                  disabled={disabled}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Dependency Button */}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
            disabled={disabled || filteredStories.length === 0}
          >
            {filteredStories.length === 0
              ? "No more stories available"
              : "Add dependency..."}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0 bg-[#0a0a0a]" align="start">
          <div className="p-2 border-b">
            <Select
              value={selectedType}
              onValueChange={(value) =>
                setSelectedType(value as DependencyType)
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent defaultValue={"Requires"} className="bg-[#0a0a0a]">
                {(Object.keys(dependencyTypeLabels) as DependencyType[]).map(
                  (type) => (
                    <SelectItem key={type} value={type}>
                      <div className="flex flex-col">
                        <span className="font-medium">
                          {dependencyTypeLabels[type]}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {dependencyTypeDescriptions[type]}
                        </span>
                      </div>
                    </SelectItem>
                  )
                )}
              </SelectContent>
            </Select>
          </div>
          <Command>
            <CommandInput placeholder="Search user stories..." />
            <CommandList>
              <CommandEmpty>No story found.</CommandEmpty>
              <CommandGroup>
                {filteredStories.map((story) => (
                  <CommandItem
                    key={story.id}
                    value={story.id}
                    onSelect={() => handleAddDependency(story.id)}
                  >
                    <Check className={cn("mr-2 h-4 w-4", "opacity-0")} />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{story.title}</div>
                      <div className="text-xs text-muted-foreground truncate">
                        As a {story.user_role}, I want to {story.action}
                      </div>
                    </div>
                    {story.priority && (
                      <Badge
                        variant="outline"
                        className="ml-2 capitalize text-xs"
                      >
                        {story.priority}
                      </Badge>
                    )}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {/* Help Text */}
      {value.length === 0 && (
        <p className="text-xs text-muted-foreground">
          No dependencies added yet. Dependencies help track relationships
          between user stories.
        </p>
      )}
    </div>
  );
}
