import { Node, Edge } from 'reactflow';

/**
 * Subapp identifier for dashboard nodes
 */
export type SubappType =
  | 'user-stories'
  | 'personas'
  | 'user-journeys'
  | 'mockups'
  | 'wireframes';

/**
 * Data structure for dashboard node
 */
export interface NodeData {
  id: string;
  label: string;
  count: number;
  lastUpdated: string | null;
  icon: string; // Lucide icon name
  route: string; // Navigation route (e.g., /projects/[id]/user-stories)
  type: SubappType;
}

/**
 * Data structure for central project node
 */
export interface ProjectNodeData {
  id: string;
  projectName: string;
  description: string | null;
  currentPhase: string | null;
  startDate: string | null;
}

/**
 * Union type for all node data
 */
export type AnyNodeData = NodeData | ProjectNodeData;

/**
 * Dashboard node type (extends React Flow Node)
 * Can be either a subapp node or project node
 */
export type DashboardNode = Node<AnyNodeData>;

/**
 * Dashboard edge type (extends React Flow Edge)
 */
export type DashboardEdge = Edge;

/**
 * Complete dashboard graph data
 */
export interface DashboardGraphData {
  nodes: DashboardNode[];
  edges: DashboardEdge[];
}
