import { ProjectsApiResponse, ProjectFilters, Project, ProjectWithTowersResponse } from '@/types/project';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Helper function to construct API URLs properly
const buildApiUrl = (endpoint: string) => {
  const baseUrl = API_BASE_URL.endsWith('/') ? API_BASE_URL.slice(0, -1) : API_BASE_URL;
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${baseUrl}${cleanEndpoint}`;
};

export const projectApi = {
  async getProjects(filters: ProjectFilters = {}): Promise<ProjectsApiResponse> {
    const searchParams = new URLSearchParams();
    
    if (filters.search) searchParams.append('search', filters.search);
    if (filters.status) searchParams.append('status', filters.status);
    if (filters.voltage) searchParams.append('voltage', filters.voltage);
    if (filters.page) searchParams.append('page', filters.page.toString());
    if (filters.per_page) searchParams.append('per_page', filters.per_page.toString());

    const queryString = searchParams.toString();
    const url = buildApiUrl(`/api/v1/projects${queryString ? `?${queryString}` : ''}`);

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        mode: 'cors', // Explicitly set CORS mode
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error Response:', errorText);
        throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
      }

      const data: ProjectsApiResponse = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  },

  async getProjectById(id: number): Promise<Project> {
    try {
      const url = buildApiUrl(`/api/v1/projects/${id}`);
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.data;
    } catch (error) {
      console.error('Error fetching project:', error);
      throw error;
    }
  },

  async getProjectWithTowers(id: number): Promise<ProjectWithTowersResponse> {
    try {
      const url = buildApiUrl(`/api/v1/projects/${id}/with-towers`);

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        mode: 'cors',
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error Response:', errorText);
        throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
      }

      const data: ProjectWithTowersResponse = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching project with towers:', error);
      throw error;
    }
  }
};
