import type { ProjectStats } from "@/lib/validations/dashboard";
import type { DashboardNode, SubappType } from "@/lib/types/dashboard";
import type { Project } from "@/lib/types/database";

/**
 * Transform project data and stats into React Flow nodes
 * Includes a central project node and subapp nodes around it
 */
export function transformToGraphNodes(
  project: Project,
  stats: ProjectStats
): DashboardNode[] {
  // Create central project node
  const projectNode: DashboardNode = {
    id: "project",
    type: "projectNode",
    position: { x: 0, y: 0 }, // Will be set by layout algorithm
    data: {
      id: "project",
      projectName: project.name,
      description: project.description,
      currentPhase: project.current_phase,
      startDate: project.start_date,
    },
  };

  // Create subapp nodes
  const subapps: Array<{
    id: SubappType;
    label: string;
    icon: string;
    statsKey: keyof ProjectStats;
  }> = [
    {
      id: "user-stories",
      label: "User Stories",
      icon: "FileText",
      statsKey: "userStories",
    },
    {
      id: "personas",
      label: "Personas",
      icon: "Users",
      statsKey: "personas",
    },
    {
      id: "user-journeys",
      label: "User Journeys",
      icon: "Map",
      statsKey: "userJourneys",
    },
    {
      id: "wireframes",
      label: "Wireframes",
      icon: "Layers",
      statsKey: "wireframes",
    },
    {
      id: "mockups",
      label: "Mockups",
      icon: "Figma",
      statsKey: "mockups",
    },
  ];

  const subappNodes: DashboardNode[] = subapps.map((subapp) => {
    const subappStats = stats[subapp.statsKey];

    return {
      id: subapp.id,
      type: "dashboardNode",
      position: { x: 0, y: 0 }, // Will be set by layout algorithm
      data: {
        id: subapp.id,
        label: subapp.label,
        count: subappStats.count,
        lastUpdated: subappStats.lastUpdated,
        icon: subapp.icon,
        route: `/projects/${project.id}/${subapp.id}`,
        type: subapp.id,
      },
    };
  });

  return [projectNode, ...subappNodes];
}
