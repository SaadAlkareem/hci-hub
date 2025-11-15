// File: app/projects/[projectId]/mockups/page.tsx
// (Reverting to simpler Client Component structure)

'use client'; // Make the entire page a Client Component

import { useMockups } from '@/lib/hooks/use-mockups';
import { useEffect } from 'react';

export default function MockupsTestPage({
  params,
}: {
  params: { projectId: string };
}) {
  // Directly use params.projectId passed from Next.js router
  
  const projectId = params.projectId; 
  
  // ★★★ Call the hook with the projectId ★★★
  const { data, error, isLoading } = useMockups(projectId);

  // ★★★ Log the results to the console ★★★
  useEffect(() => {
    console.log('--- Mockups Test ---');
    console.log('Project ID from params:', projectId); 
    console.log('Is Loading:', isLoading);
    console.log('Data:', data);
    console.log('Error:', error);
    console.log('--------------------');
  }, [projectId, isLoading, data, error]);

  return (
    <div>
      <h1>Mockups Test Page</h1>
      <p>
        Testing... Check the browser&apos;s developer console for results.
      </p>
      {isLoading && <p>Loading...</p>}
      {/* Display API error message if it exists */}
      {error && <p style={{ color: 'red' }}>Error: {error.message}</p>} 
      {data && <p>Data loaded! Items found: {data.length}</p>}
    </div>
  );
}