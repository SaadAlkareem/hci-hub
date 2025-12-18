// This layout doesn't need to be a client component
// The Suspense boundary for useSearchParams is handled in the page component

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
