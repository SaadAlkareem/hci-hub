'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  type NodeTypes,
} from 'reactflow';
import 'reactflow/dist/style.css';

import { DashboardNode } from '@/components/features/dashboard/DashboardNode';
import { ProjectNode } from '@/components/features/dashboard/ProjectNode';
import { ProjectFormDialog } from '@/components/features/projects/ProjectFormDialog';
import { FeaturePageLayout } from '@/components/shared/FeaturePageLayout';
import { useCurrentProject } from '@/lib/contexts/ProjectContext';
import { useProjectStats } from '@/lib/hooks/use-project-stats';
import { transformToGraphNodes } from '@/lib/utils/dashboard-data-transform';
import {
  getRadialLayout,
  createHubEdges,
} from '@/lib/utils/dashboard-layout';
import type { DashboardNode as DashboardNodeType } from '@/lib/types/dashboard';

/**
 * Register custom node types for React Flow
 */
const nodeTypes: NodeTypes = {
  dashboardNode: DashboardNode,
  projectNode: ProjectNode,
};

/**
 * Interactive Project Dashboard Page
 * Canvas with project hub at center and subapps radiating outward
 */
export default function DashboardPage() {
  const router = useRouter();
  const { project, isLoading: projectLoading } = useCurrentProject();
  const { data: stats, isLoading: statsLoading } = useProjectStats(project?.id || '');
  const [showProjectDialog, setShowProjectDialog] = useState(false);

  // Transform data to nodes and apply radial layout
  const initialElements = useMemo(() => {
    if (!project || !stats) return { nodes: [], edges: [] };

    const rawNodes = transformToGraphNodes(project, stats);
    const { nodes } = getRadialLayout(rawNodes);

    // Create edges from project hub to all subapps
    const subappIds = nodes
      .filter(n => n.id !== 'project')
      .map(n => n.id);
    const edges = createHubEdges(subappIds);

    return { nodes, edges };
  }, [project, stats]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialElements.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialElements.edges);

  // Update nodes when data changes
  React.useEffect(() => {
    if (initialElements.nodes.length > 0) {
      setNodes(initialElements.nodes);
      setEdges(initialElements.edges);
    }
  }, [initialElements, setNodes, setEdges]);

  // Handle node click to navigate to subapp or open project dialog
  const onNodeClick = useCallback(
    (_event: React.MouseEvent, node: DashboardNodeType) => {
      if (node.id === 'project') {
        // Open project details/edit dialog
        setShowProjectDialog(true);
      } else if ('route' in node.data) {
        // Navigate to subapp
        router.push(node.data.route);
      }
    },
    [router]
  );

  // Standard loading state
  if (projectLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Loading project...</p>
      </div>
    );
  }

  // Standard not found state
  if (!project) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Project not found</p>
      </div>
    );
  }

  return (
    <>
      <FeaturePageLayout
        title="Project Dashboard"
        description="Interactive overview of your HCI design process. Click any node to navigate."
      >
        {/* Canvas fills remaining space */}
        <div className="h-[calc(100vh-140px)] w-full">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            fitView
            fitViewOptions={{
              padding: 0.15,
              minZoom: 0.4,
              maxZoom: 1,
            }}
            minZoom={0.2}
            maxZoom={1.5}
            defaultEdgeOptions={{
              animated: true,
              style: {
                stroke: 'hsl(var(--primary))',
                strokeWidth: 2,
              },
            }}
            proOptions={{ hideAttribution: true }}
          >
            <Background
              variant={BackgroundVariant.Dots}
              gap={20}
              size={1.5}
              className="opacity-30"
            />
            <Controls
              className="bg-background/95 border border-border shadow-lg rounded-lg"
              showInteractive={false}
            />
            <MiniMap
              nodeStrokeWidth={3}
              zoomable
              pannable
              className="bg-background/95 border border-border shadow-lg rounded-lg hidden lg:block"
              maskColor="hsl(var(--background) / 0.85)"
            />
          </ReactFlow>
        </div>
      </FeaturePageLayout>

      {/* Project Details/Edit Dialog */}
      <ProjectFormDialog
        project={project}
        open={showProjectDialog}
        onOpenChange={setShowProjectDialog}
      />
    </>
  );
}
