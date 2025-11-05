/**
 * API Environment Configuration
 *
 * Controls whether to use mock data or production API
 *
 * Options:
 * - 'mock': Use frontend mock data (no backend required)
 * - 'production': Use real backend API endpoints
 */
export const API_MODE: 'mock' | 'production' = 'mock'

/**
 * Helper function to check if we're in mock mode
 */
export const isMockMode = () => API_MODE === 'mock'

/**
 * Helper function to check if we're in production mode
 */
export const isProductionMode = () => API_MODE === 'production'
