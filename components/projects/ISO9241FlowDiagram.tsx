'use client'

import { useState, useRef, useEffect } from 'react'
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
  const containerRef = useRef<HTMLDivElement>(null)

  const planRef = useRef<HTMLDivElement>(null)
  const analysisRef = useRef<HTMLDivElement>(null)
  const requirementsRef = useRef<HTMLDivElement>(null)
  const solutionsRef = useRef<HTMLDivElement>(null)
  const evaluationRef = useRef<HTMLDivElement>(null)
  const productRef = useRef<HTMLDivElement>(null)

  // Fixed positions from user's layout
  const fixedOffsets = {
    plan: { x: -21.421875, y: -307.32421875 },
    analysis: { x: -5.875, y: -316.5546875 },
    requirements: { x: -64.0703125, y: -12.140625 },
    solutions: { x: -14.328125, y: 314.71484375 },
    evaluation: { x: 37.91015625, y: -15.83203125 },
    product: { x: -136.01171875, y: 170.9375 },
  }

  const handlePhaseClick = (phase: Phase) => {
    setSelectedPhase(phase)
  }

  const handleMethodClick = (methodRoute: string) => {
    router.push(`/projects/${projectId}/${methodRoute}`)
    setSelectedPhase(null)
  }

  const [nodePositions, setNodePositions] = useState<{
    plan?: { x: number; y: number }
    analysis?: { x: number; y: number }
    requirements?: { x: number; y: number }
    solutions?: { x: number; y: number }
    evaluation?: { x: number; y: number }
    product?: { x: number; y: number }
  }>({})

  const updateConnections = () => {
    if (!containerRef.current) return

    const getCenter = (ref: React.RefObject<HTMLDivElement | null>) => {
      if (!ref.current || !containerRef.current) return null
      const rect = ref.current.getBoundingClientRect()
      const containerRect = containerRef.current.getBoundingClientRect()
      return {
        x: rect.left + rect.width / 2 - containerRect.left,
        y: rect.top + rect.height / 2 - containerRect.top
      }
    }

    const plan = getCenter(planRef)
    const analysis = getCenter(analysisRef)
    const requirements = getCenter(requirementsRef)
    const solutions = getCenter(solutionsRef)
    const evaluation = getCenter(evaluationRef)
    const product = getCenter(productRef)

    setNodePositions({
      plan: plan || undefined,
      analysis: analysis || undefined,
      requirements: requirements || undefined,
      solutions: solutions || undefined,
      evaluation: evaluation || undefined,
      product: product || undefined
    })
  }

  useEffect(() => {
    // Initial update with a slight delay to ensure DOM is ready
    const timer = setTimeout(updateConnections, 100)
    window.addEventListener('resize', updateConnections)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', updateConnections)
    }
  }, [])

  const { plan, analysis, requirements, solutions, evaluation, product } = nodePositions

  return (
    <>
      <div className="w-full max-w-7xl mx-auto p-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold mb-2">ISO 9241-210 Human-centered design</h1>
          <p className="text-muted-foreground">
            Procedure model in user-centered design for products according to ISO 9241-210:2010
          </p>
        </div>

        {/* Flow Diagram */}
        <div ref={containerRef} className="relative min-h-[650px] w-full flex items-center justify-center">
          {/* SVG Layer for Connections */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }}>
            <defs>
              <marker
                id="arrowhead"
                markerWidth="12"
                markerHeight="12"
                refX="10"
                refY="6"
                orient="auto"
              >
                <polygon points="0 0, 12 6, 0 12" fill="#1f2937" />
              </marker>
            </defs>

            {/* Solid Arrow: 1. Analysis → 2. Requirements */}
            {analysis && requirements && (
              <path
                d={`M ${analysis.x + 50} ${analysis.y + 50} Q ${analysis.x + 80} ${(analysis.y + requirements.y) / 2}, ${requirements.x - 20} ${requirements.y - 40}`}
                stroke="#1f2937"
                strokeWidth="2.5"
                fill="none"
                markerEnd="url(#arrowhead)"
              />
            )}

            {/* Solid Arrow: 2. Requirements → 3. Solutions */}
            {requirements && solutions && (
              <path
                d={`M ${requirements.x} ${requirements.y + 50} Q ${requirements.x - 50} ${requirements.y + 120}, ${solutions.x + 80} ${solutions.y - 30}`}
                stroke="#1f2937"
                strokeWidth="2.5"
                fill="none"
                markerEnd="url(#arrowhead)"
              />
            )}

            {/* Solid Arrow: 3. Solutions → 4. Evaluation */}
            {solutions && evaluation && (
              <path
                d={`M ${solutions.x - 80} ${solutions.y - 30} Q ${solutions.x - 180} ${solutions.y - 80}, ${evaluation.x} ${evaluation.y + 50}`}
                stroke="#1f2937"
                strokeWidth="2.5"
                fill="none"
                markerEnd="url(#arrowhead)"
              />
            )}

            {/* Dashed Arrow: 4. Evaluation → 1. Analysis */}
            {evaluation && analysis && (
              <path
                d={`M ${evaluation.x + 80} ${evaluation.y - 20} L ${analysis.x - 80} ${analysis.y + 60}`}
                stroke="#1f2937"
                strokeWidth="2"
                fill="none"
                strokeDasharray="8,5"
                markerEnd="url(#arrowhead)"
              />
            )}

            {/* Dashed Arrow: 4. Evaluation → 2. Requirements */}
            {evaluation && requirements && (
              <path
                d={`M ${evaluation.x + 100} ${evaluation.y} L ${requirements.x - 100} ${requirements.y}`}
                stroke="#1f2937"
                strokeWidth="2"
                fill="none"
                strokeDasharray="8,5"
                markerEnd="url(#arrowhead)"
              />
            )}

            {/* Dashed Arrow: 4. Evaluation → 3. Solutions */}
            {evaluation && solutions && (
              <path
                d={`M ${evaluation.x + 30} ${evaluation.y + 60} Q ${evaluation.x + 80} ${solutions.y}, ${solutions.x - 100} ${solutions.y + 20}`}
                stroke="#1f2937"
                strokeWidth="2"
                fill="none"
                strokeDasharray="8,5"
                markerEnd="url(#arrowhead)"
              />
            )}
          </svg>

          <div className="relative w-full h-full">
            {/* Plan HCD Box */}
            <div
              ref={planRef}
              className="absolute top-0 left-[10%]"
              style={{
                transform: `translate(${fixedOffsets.plan.x}px, ${fixedOffsets.plan.y}px)`,
                zIndex: 10
              }}
            >
              <div className="w-48 p-4 rounded-lg border-2 border-gray-800 bg-white text-center shadow-sm">
                <div className="text-base font-semibold text-gray-900">Plan HCD</div>
              </div>
            </div>

            {/* Phase 1: Analysis */}
            <div
              ref={analysisRef}
              className="absolute top-8 left-1/2 -translate-x-1/2"
              style={{
                transform: `translate(calc(-50% + ${fixedOffsets.analysis.x}px), ${fixedOffsets.analysis.y}px)`,
                zIndex: 10
              }}
            >
              <PhaseCard
                phase={phases[0]}
                onClick={() => handlePhaseClick(phases[0])}
              />
            </div>

            {/* Phase 2: User Requirements */}
            <div
              ref={requirementsRef}
              className="absolute top-[45%] right-[5%] -translate-y-1/2"
              style={{
                transform: `translate(${fixedOffsets.requirements.x}px, calc(-50% + ${fixedOffsets.requirements.y}px))`,
                zIndex: 10
              }}
            >
              <PhaseCard
                phase={phases[1]}
                onClick={() => handlePhaseClick(phases[1])}
              />
            </div>

            {/* Phase 3: Solutions */}
            <div
              ref={solutionsRef}
              className="absolute bottom-12 left-1/2 -translate-x-1/2"
              style={{
                transform: `translate(calc(-50% + ${fixedOffsets.solutions.x}px), ${fixedOffsets.solutions.y}px)`,
                zIndex: 10
              }}
            >
              <PhaseCard
                phase={phases[2]}
                onClick={() => handlePhaseClick(phases[2])}
              />
            </div>

            {/* Phase 4: Evaluation */}
            <div
              ref={evaluationRef}
              className="absolute top-[45%] left-[5%] -translate-y-1/2"
              style={{
                transform: `translate(${fixedOffsets.evaluation.x}px, calc(-50% + ${fixedOffsets.evaluation.y}px))`,
                zIndex: 10
              }}
            >
              <PhaseCard
                phase={phases[3]}
                onClick={() => handlePhaseClick(phases[3])}
              />
            </div>

            {/* Product Meets Requirements */}
            <div
              ref={productRef}
              className="absolute bottom-0 left-[8%]"
              style={{
                transform: `translate(${fixedOffsets.product.x}px, ${fixedOffsets.product.y}px)`,
                zIndex: 10
              }}
            >
              <div className="w-60 px-6 py-3 rounded-full border-2 border-gray-800 bg-white text-center shadow-sm">
                <div className="text-sm font-medium text-gray-900">Product meets requirements</div>
              </div>
            </div>
          </div>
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

interface PhaseCardProps {
  phase: Phase
  onClick: () => void
}

function PhaseCard({ phase, onClick }: PhaseCardProps) {
  const Icon = phase.icon

  return (
    <button
      onClick={onClick}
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
      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-xs opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="bg-background px-2 py-1 rounded-full border shadow-sm whitespace-nowrap">
          Click to explore
        </span>
      </div>
    </button>
  )
}
