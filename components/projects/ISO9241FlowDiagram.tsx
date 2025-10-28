'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import {
  Search,
  ClipboardList,
  Lightbulb,
  TestTube,
  ArrowRight,
  Users,
  FileText
} from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import {
  ReactFlow,
  Node,
  Edge,
  Background,
  MarkerType,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

type Phase = {
  id: string
  number: number
  title: string
  subtitle: string
  icon: typeof Search
  color: string
  hoverColor: string
  methods: {
    name: string
    description: string
    icon: typeof Users
    route: string
  }[]
}

const phases: Phase[] = [
  {
    id: 'analysis',
    number: 1,
    title: 'Analysis',
    subtitle: 'Understand context',
    icon: Search,
    color: 'bg-blue-100 border-blue-300 text-blue-900',
    hoverColor: 'hover:bg-blue-200 hover:border-blue-400 hover:shadow-lg',
    methods: [
      {
        name: 'Personas',
        description: 'Create user personas to understand your target audience',
        icon: Users,
        route: 'personas'
      },
      {
        name: 'User Research',
        description: 'Conduct interviews and observations',
        icon: FileText,
        route: 'research'
      }
    ]
  },
  {
    id: 'requirements',
    number: 2,
    title: 'User requirements',
    subtitle: 'Specify needs',
    icon: ClipboardList,
    color: 'bg-green-100 border-green-300 text-green-900',
    hoverColor: 'hover:bg-green-200 hover:border-green-400 hover:shadow-lg',
    methods: [
      {
        name: 'User Stories',
        description: 'Define user stories with acceptance criteria',
        icon: FileText,
        route: 'user-stories'
      },
      {
        name: 'Requirements',
        description: 'Document functional and non-functional requirements',
        icon: ClipboardList,
        route: 'requirements'
      }
    ]
  },
  {
    id: 'solutions',
    number: 3,
    title: 'Solutions',
    subtitle: 'Development',
    icon: Lightbulb,
    color: 'bg-purple-100 border-purple-300 text-purple-900',
    hoverColor: 'hover:bg-purple-200 hover:border-purple-400 hover:shadow-lg',
    methods: [
      {
        name: 'Prototypes',
        description: 'Create low and high-fidelity prototypes',
        icon: Lightbulb,
        route: 'prototypes'
      },
      {
        name: 'Design System',
        description: 'Build design components and patterns',
        icon: FileText,
        route: 'design-system'
      }
    ]
  },
  {
    id: 'evaluation',
    number: 4,
    title: 'Evaluation',
    subtitle: 'Test and optimization',
    icon: TestTube,
    color: 'bg-orange-100 border-orange-300 text-orange-900',
    hoverColor: 'hover:bg-orange-200 hover:border-orange-400 hover:shadow-lg',
    methods: [
      {
        name: 'Usability Testing',
        description: 'Test with real users and gather feedback',
        icon: TestTube,
        route: 'usability-tests'
      },
      {
        name: 'Heuristic Evaluation',
        description: 'Evaluate against usability heuristics',
        icon: ClipboardList,
        route: 'heuristics'
      }
    ]
  }
]

interface ISO9241FlowDiagramProps {
  projectId: string
}

export function ISO9241FlowDiagram({ projectId }: ISO9241FlowDiagramProps) {
  const [selectedPhase, setSelectedPhase] = useState<Phase | null>(null)
  const router = useRouter()

  const handlePhaseClick = (phase: Phase) => {
    setSelectedPhase(phase)
  }

  const handleMethodClick = (methodRoute: string) => {
    router.push(`/projects/${projectId}/${methodRoute}`)
    setSelectedPhase(null)
  }

  // Define nodes with positions in a circular flow
  const nodes: Node[] = [
    {
      id: 'analysis',
      type: 'phaseNode',
      position: { x: 400, y: 0 },
      data: { phase: phases[0], onClick: handlePhaseClick },
      draggable: false,
    },
    {
      id: 'requirements',
      type: 'phaseNode',
      position: { x: 750, y: 250 },
      data: { phase: phases[1], onClick: handlePhaseClick },
      draggable: false,
    },
    {
      id: 'solutions',
      type: 'phaseNode',
      position: { x: 400, y: 500 },
      data: { phase: phases[2], onClick: handlePhaseClick },
      draggable: false,
    },
    {
      id: 'evaluation',
      type: 'phaseNode',
      position: { x: 50, y: 250 },
      data: { phase: phases[3], onClick: handlePhaseClick },
      draggable: false,
    },
  ]

  // Define edges (connections between phases)
  const edges: Edge[] = [
    {
      id: 'analysis-requirements',
      source: 'analysis',
      target: 'requirements',
      type: 'smoothstep',
      animated: true,
      style: { stroke: '#9ca3af', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#9ca3af' },
    },
    {
      id: 'requirements-solutions',
      source: 'requirements',
      target: 'solutions',
      type: 'smoothstep',
      animated: true,
      style: { stroke: '#9ca3af', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#9ca3af' },
    },
    {
      id: 'solutions-evaluation',
      source: 'solutions',
      target: 'evaluation',
      type: 'smoothstep',
      animated: true,
      style: { stroke: '#9ca3af', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#9ca3af' },
    },
    {
      id: 'evaluation-analysis',
      source: 'evaluation',
      target: 'analysis',
      type: 'smoothstep',
      animated: false,
      style: { stroke: '#9ca3af', strokeWidth: 2, strokeDasharray: '5,5' },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#9ca3af' },
      label: 'Iterate',
      labelStyle: { fill: '#9ca3af', fontSize: 12 },
    },
  ]

  const nodeTypes = {
    phaseNode: PhaseNode,
  }

  return (
    <>
      <div className="w-full h-screen flex flex-col">
        {/* Header */}
        <div className="text-center py-8">
          <h1 className="text-3xl font-bold mb-2">ISO 9241-210 Human-centered design</h1>
          <p className="text-muted-foreground">
            Procedure model in user-centered design for products
          </p>
        </div>

        {/* React Flow Diagram */}
        <div className="flex-1 w-full">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            fitView
            fitViewOptions={{ padding: 0.2 }}
            nodesDraggable={false}
            nodesConnectable={false}
            elementsSelectable={false}
            panOnScroll={false}
            zoomOnScroll={false}
            panOnDrag={false}
            preventScrolling={false}
          >
            <Background />
          </ReactFlow>
        </div>
      </div>

      {/* Methods Dialog */}
      <Dialog open={!!selectedPhase} onOpenChange={() => setSelectedPhase(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {selectedPhase && (
                <>
                  <div className={cn(
                    "p-2 rounded-lg",
                    selectedPhase.color
                  )}>
                    <selectedPhase.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="text-xl">
                      {selectedPhase.number}. {selectedPhase.title}
                    </div>
                    <div className="text-sm font-normal text-muted-foreground">
                      {selectedPhase.subtitle}
                    </div>
                  </div>
                </>
              )}
            </DialogTitle>
            <DialogDescription>
              Select a method to explore for this phase
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-3 py-4">
            {selectedPhase?.methods.map((method) => (
              <button
                key={method.name}
                onClick={() => handleMethodClick(method.route)}
                className={cn(
                  "flex items-start gap-4 p-4 rounded-lg border-2 transition-all text-left",
                  "hover:shadow-md hover:border-primary/50",
                  selectedPhase.color.replace('bg-', 'hover:bg-').replace('-100', '-50')
                )}
              >
                <div className={cn(
                  "p-2 rounded-md",
                  selectedPhase.color
                )}>
                  <method.icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold mb-1">{method.name}</h4>
                  <p className="text-sm text-muted-foreground">
                    {method.description}
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground mt-2" />
              </button>
            ))}
          </div>

          <div className="flex justify-end">
            <Button variant="outline" onClick={() => setSelectedPhase(null)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

interface PhaseNodeProps {
  data: {
    phase: Phase
    onClick: (phase: Phase) => void
  }
}

function PhaseNode({ data }: PhaseNodeProps) {
  const { phase, onClick } = data
  const Icon = phase.icon

  return (
    <button
      onClick={() => onClick(phase)}
      className={cn(
        "relative w-64 p-6 rounded-xl border-3 transition-all duration-200 cursor-pointer",
        "transform hover:scale-105",
        phase.color,
        phase.hoverColor
      )}
    >
      <div className="flex flex-col items-center text-center gap-3">
        <Icon className="h-10 w-10" />
        <div>
          <div className="text-lg font-bold">
            {phase.number}. {phase.title}
          </div>
          <div className="text-sm opacity-75">
            {phase.subtitle}
          </div>
        </div>
      </div>

      {/* Click indicator */}
      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-xs opacity-0 hover:opacity-100 transition-opacity">
        <span className="bg-background px-2 py-1 rounded-full border shadow-sm whitespace-nowrap">
          Click to explore
        </span>
      </div>
    </button>
  )
}
