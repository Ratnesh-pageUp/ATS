/**
 * Application Configuration
 * Centralized configuration management for the frontend
 */

// API Configuration
export const API_CONFIG = {
  // Base URL for API requests - uses environment variable or defaults to localhost
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',

  // API version (if needed in future)
  VERSION: 'v1',

  // Timeout for API requests (in milliseconds)
  TIMEOUT: 30000,
} as const

// Application Configuration
export const APP_CONFIG = {
  // Application name
  NAME: import.meta.env.VITE_APP_NAME || 'ATS Recruitment System',

  // Environment
  ENV: import.meta.env.VITE_NODE_ENV || 'development',

  // Check if running in production
  IS_PRODUCTION: import.meta.env.VITE_NODE_ENV === 'production',

  // Check if running in development
  IS_DEVELOPMENT: import.meta.env.VITE_NODE_ENV !== 'production',
} as const

// File Upload Configuration
export const FILE_UPLOAD_CONFIG = {
  // Max file size in bytes (5MB)
  MAX_SIZE: 5 * 1024 * 1024,

  // Allowed file types for resume upload
  ALLOWED_TYPES: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ] as const,

  // Max file size display string
  MAX_SIZE_DISPLAY: '5MB',
} as const

/**
 * Helper function to get full URL for a resource
 * Handles both full URLs (from Cloudinary) and relative paths (from local storage)
 */
export function getResourceUrl(path: string): string {
  // If already a full URL, return as-is
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path
  }

  // Otherwise, prepend the API base URL
  const baseUrl = API_CONFIG.BASE_URL.replace(/\/$/, '')
  const normalizedPath = path.startsWith('/') ? path : `/${path}`

  return `${baseUrl}${normalizedPath}`
}

/**
 * Helper to check if a file type is allowed for upload
 */
export function isFileTypeAllowed(mimeType: string): boolean {
  return FILE_UPLOAD_CONFIG.ALLOWED_TYPES.includes(mimeType as any)
}

/**
 * Helper to check if file size is within limits
 */
export function isFileSizeValid(sizeInBytes: number): boolean {
  return sizeInBytes <= FILE_UPLOAD_CONFIG.MAX_SIZE
}