'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { ThemeProvider } from 'next-themes'

// ============================================================
// QueryClient Singleton Pattern for Next.js App Router
// ============================================================
// Using module-level singleton to ensure QueryClient persists
// across all navigation and re-renders in the browser.

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Cache settings
        staleTime: 5 * 60 * 1000, // 5 minutes - data is considered fresh
        gcTime: 30 * 60 * 1000, // 30 minutes - unused data is garbage collected

        // CRITICAL: Disable all automatic refetching
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,

        // Retry settings
        retry: 1,
      },
    },
  })
}

// Global singleton for browser environment
let browserQueryClient: QueryClient | undefined = undefined

function getQueryClient() {
  if (typeof window === 'undefined') {
    // Server: Always create a new QueryClient (SSR safety)
    return makeQueryClient()
  } else {
    // Browser: Create once and reuse (singleton pattern)
    if (!browserQueryClient) {
      browserQueryClient = makeQueryClient()
    }
    return browserQueryClient
  }
}

// ============================================================
// Unified Providers Component
// ============================================================
// This component wraps all client-side providers in one place.
// It must be used in app/layout.tsx to wrap the entire app.

export function Providers({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient()

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem
      disableTransitionOnChange
    >
      <QueryClientProvider client={queryClient}>
        {children}
        <ReactQueryDevtools initialIsOpen={false} />
      </QueryClientProvider>
    </ThemeProvider>
  )
}
