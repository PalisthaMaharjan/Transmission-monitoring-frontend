# API Integration Documentation

## Overview
The projects page has been updated to integrate with the `/api/v1/projects` API endpoint.

## API Structure
Based on the provided API documentation, the endpoint returns:

```json
{
  "data": [
    {
      "id": 1,
      "title": "Power Grid Project",
      "sub_title": "Main Transmission Line",
      "project_id": "PROJ-001",
      "location": "New York, NY",
      "voltage": 132,
      "status": "active",
      "towers_count": 5,
      "created_at": "2024-01-01T00:00:00.000000Z",
      "updated_at": "2024-01-01T00:00:00.000000Z"
    }
  ],
  "links": {
    "first": "string",
    "last": "string",
    "prev": "string",
    "next": "string"
  },
  "meta": {
    "current_page": 0,
    "from": 0,
    "last_page": 0,
    "per_page": 0,
    "to": 0,
    "total": 0
  }
}
```

## Features Implemented

### 1. TypeScript Interfaces
- Created `src/types/project.ts` with proper type definitions
- Includes `Project`, `ProjectsApiResponse`, `ProjectLinks`, `ProjectMeta`, and `ProjectFilters` interfaces

### 2. API Service
- Created `src/services/projectApi.ts` with API functions
- Supports filtering by search, status, voltage, and pagination
- Includes error handling and proper HTTP status checking

### 3. Component Updates
- Converted to client-side component with React hooks
- Added state management for projects, loading, error, filters, and pagination
- Implemented real-time filtering and search functionality
- Added loading states and error handling with retry functionality

### 4. UI Enhancements
- Functional search input with real-time filtering
- Status and voltage filter dropdowns
- Dynamic pagination with page numbers
- Loading spinner and error states
- Empty state when no projects found
- Added `data-testid` attributes for testing

## Configuration

### Environment Variables
Create a `.env.local` file with:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

**Important**: Make sure your `NEXT_PUBLIC_API_URL` does NOT include `/api` at the end. The service will automatically append the correct API path.

### Common URL Configuration Examples:
- ✅ Correct: `http://localhost:8000`
- ✅ Correct: `https://api.yourdomain.com`
- ❌ Wrong: `http://localhost:8000/api` (will cause double `/api` in URL)

### API Endpoint
The component expects the API to be available at:
- Base URL: `NEXT_PUBLIC_API_URL` (defaults to `http://localhost:8000`)
- Endpoint: `/api/v1/projects`
- Method: GET
- Query Parameters: `search`, `status`, `voltage`, `page`, `per_page`

## Status Mapping
The API status values are mapped to display-friendly labels:
- `active` → "On Track" (green)
- `delayed` → "Delayed" (yellow)
- `completed` → "Completed" (green)
- `planning` → "Planning" (blue)

## Notes
- Progress bars are currently showing "N/A" since the API doesn't provide progress data
- The component handles API errors gracefully with retry functionality
- Pagination is fully functional with proper page number generation
- All user-interactable elements include `data-testid` attributes for testing
