// File: lib/hooks/use-mockups.ts

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  type Mockup,
  type CreateMockupData,
  type UpdateMockupData,
} from '@/lib/types/database';

// A helper function to fetch data from our API
// This simplifies the 'queryFn' in useQuery
const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) {
    const errorBody = await res.json();
    throw new Error(errorBody.error || 'Failed to fetch data');
  }
  return res.json();
};

// --- Query Hooks (for fetching data) ---

/**
 * (Hook 1) Fetches all mockups for a specific project.
 */
export const useMockups = (projectId: string) => {
  const queryKey = ['mockups', projectId]; // Unique key for this query

  return useQuery<Mockup[]>({
    queryKey: queryKey,
    
    // ↓↓↓ ここを修正しました ↓↓↓
    queryFn: () => {
      // もしprojectIdがまだ 'undefined' なら、APIを呼ばずに空の配列を返す
      if (!projectId) {
        return Promise.resolve([]);
      }
      // projectId がある場合のみ、APIを呼ぶ
      return fetcher(`/api/projects/${projectId}/mockups`);
    },
    // ↑↑↑ ここまで修正 ↑↑↑

    enabled: !!projectId, // Only run query if projectId is available
  });
};

/**
 * (Hook 2) Fetches a single mockup by its ID.
 */
export const useMockup = (projectId: string, mockupId: string) => {
  const queryKey = ['mockups', projectId, mockupId];

  return useQuery<Mockup>({
    queryKey: queryKey,

    // ↓↓↓ ここを修正しました ↓↓↓
    queryFn: () => {
      // どちらかのIDが 'undefined' なら、APIを呼ばない
      if (!projectId || !mockupId) {
        return Promise.resolve(null as unknown as Mockup); // nullを返す
      }
      // 両方のIDがある場合のみ、APIを呼ぶ
      return fetcher(`/api/projects/${projectId}/mockups/${mockupId}`);
    },
    // ↑↑↑ ここまで修正 ↑↑↑

    enabled: !!projectId && !!mockupId, // Only run if both IDs are available
  });
};

// --- Mutation Hooks (for creating, updating, deleting data) ---

/**
 * (Hook 3) Creates a new mockup.
 */
export const useCreateMockup = (projectId: string) => {
  const queryClient = useQueryClient(); // Gets access to the cache

  return useMutation({
    // Calls the POST endpoint from Phase 4
    mutationFn: async (mockupData: CreateMockupData): Promise<Mockup> => {
      const res = await fetch(`/api/projects/${projectId}/mockups`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mockupData),
      });
      if (!res.ok) {
        const errorBody = await res.json();
        throw new Error(errorBody.error?.message || 'Failed to create mockup');
      }
      return res.json();
    },
    // After success, invalidate the cache to refetch the list
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mockups', projectId] });
    },
  });
};

/**
 * (Hook 4) Updates an existing mockup.
 */
export const useUpdateMockup = (projectId: string, mockupId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    // Calls the PATCH endpoint from Phase 4
    mutationFn: async (
      mockupData: UpdateMockupData
    ): Promise<Mockup> => {
      const res = await fetch(
        `/api/projects/${projectId}/mockups/${mockupId}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(mockupData),
        }
      );
      if (!res.ok) {
        const errorBody = await res.json();
        throw new Error(errorBody.error?.message || 'Failed to update mockup');
      }
      return res.json();
    },
    // After success, invalidate both the list and the single item queries
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mockups', projectId] });
      queryClient.invalidateQueries({
        queryKey: ['mockups', projectId, mockupId],
      });
    },
  });
};

/**
 * (Hook 5) Deletes a mockup.
 */
export const useDeleteMockup = (projectId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    // Calls the DELETE endpoint from Phase 4
    mutationFn: async (mockupId: string) => {
      const res = await fetch(
        `/api/projects/${projectId}/mockups/${mockupId}`,
        {
          method: 'DELETE',
        }
      );
      if (!res.ok) {
        const errorBody = await res.json();
        throw new Error(errorBody.error?.message || 'Failed to delete mockup');
      }
      // DELETE returns 204 No Content, so no JSON to parse
      return;
    },
    // After success, invalidate the list query
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mockups', projectId] });
    },
  });
};