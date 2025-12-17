import { Position } from "reactflow";
import type { DashboardNode, DashboardEdge } from "@/lib/types/dashboard";

/**
 * Node dimensions for layout calculation
 */
const SUBAPP_NODE_WIDTH = 360;
const SUBAPP_NODE_HEIGHT = 240;
const PROJECT_NODE_WIDTH = 520;
const PROJECT_NODE_HEIGHT = 300;

/**
 * Calculate radial layout for dashboard nodes
 * Places project node in center with subapps arranged in a circle around it
 */
export function getRadialLayout(nodes: DashboardNode[]): {
  nodes: DashboardNode[];
} {
  const centerX = 0;
  const centerY = 0;
  const radius = 500; // Distance from center to subapp nodes

  const layoutedNodes: DashboardNode[] = nodes.map((node, index) => {
    // Project node goes in the center
    if (node.id === "project") {
      return {
        ...node,
        position: {
          x: centerX - PROJECT_NODE_WIDTH / 2,
          y: centerY - PROJECT_NODE_HEIGHT / 2,
        },
      };
    }

    // Calculate position for subapp nodes in a circle
    const subappNodes = nodes.filter((n) => n.id !== "project");
    const nodeIndex = subappNodes.findIndex((n) => n.id === node.id);
    const angle = (nodeIndex * 2 * Math.PI) / subappNodes.length;

    // Offset angle to start from top
    const adjustedAngle = angle - Math.PI / 2;

    const x =
      centerX + radius * Math.cos(adjustedAngle) - SUBAPP_NODE_WIDTH / 2;
    const y =
      centerY + radius * Math.sin(adjustedAngle) - SUBAPP_NODE_HEIGHT / 2;

    return {
      ...node,
      position: { x, y },
    };
  });

  return { nodes: layoutedNodes };
}

/**
 * Create edges from project hub to all subapps
 * Edges connect from the closest side of the project node to each subapp
 */
/*export function createHubEdges(subappIds: string[]): DashboardEdge[] {
  const totalNodes = subappIds.length;

  return subappIds.map((subappId, index) => {
    // Calculate the angle for this node (same as in getRadialLayout)
    const angle = (index * 2 * Math.PI) / totalNodes;
    const adjustedAngle = angle - Math.PI / 2;

    // Determine which handle to use based on the angle
    // Convert angle to degrees for easier calculation
    const degrees = (adjustedAngle * 180 / Math.PI + 360) % 360;

    let sourceHandle: string;

    // Top: 315° to 45° (0° is pointing right, going counter-clockwise)
    if (degrees >= 315 || degrees < 45) {
      sourceHandle = "right";
    }
    // Right-top: 45° to 135°
    else if (degrees >= 45 && degrees < 135) {
      sourceHandle = "bottom";
    }
    // Bottom: 135° to 225°
    else if (degrees >= 135 && degrees < 225) {
      sourceHandle = "left";
    }
    // Left-bottom: 225° to 315°
    else {
      sourceHandle = "bottom";
    }

    return {
      id: `project-to-${subappId}`,
      source: "project",
      sourceHandle,
      target: subappId,
      type: "straight",
      animated: true,
      style: { strokeWidth: 2 },
    };
  });
}*/

export function createHubEdges(subappIds: string[]): DashboardEdge[] {
  const total = subappIds.length;

  return subappIds.map((subappId, index) => {
    const angle = (index * 2 * Math.PI) / total;
    const adjusted = angle - Math.PI / 2;

    const dx = Math.cos(adjusted);
    const dy = Math.sin(adjusted);

    let sourceHandle: "top" | "right" | "bottom" | "left";

    if (Math.abs(dx) > Math.abs(dy)) {
      sourceHandle = dx > 0 ? "right" : "left";
    } else {
      sourceHandle = dy > 0 ? "bottom" : "top";
    }

    return {
      id: `project-to-${subappId}`,
      source: "project",
      sourceHandle,
      target: subappId,
      type: "smoothstep",
      animated: true,
      style: { strokeWidth: 2 },
    };
  });
}
