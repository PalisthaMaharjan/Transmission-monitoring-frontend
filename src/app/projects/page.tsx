'use client';

import Link from "next/link";
import { useState, useEffect } from "react";
import { projectApi } from "@/services/projectApi";
import { Project, ProjectsApiResponse, ProjectFilters } from "@/types/project";
import { ChevronsLeft, ChevronsRight } from "lucide-react";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<ProjectFilters>({
    search: '',
    status: '',
    voltage: '',
    page: 1,
    per_page: 12
  });
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
    from: 0,
    to: 0
  });

  // Fetch projects from API
  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError(null);
      const response: ProjectsApiResponse = await projectApi.getProjects(filters);
      setProjects(response.data);
      setPagination({
        current_page: response.meta.current_page,
        last_page: response.meta.last_page,
        total: response.meta.total,
        from: response.meta.from,
        to: response.meta.to
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch projects');
      console.error('Error fetching projects:', err);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchProjects();
  }, [filters]);

  // Handle filter changes
  const handleFilterChange = (key: keyof ProjectFilters, value: string | number) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: key !== 'page' ? 1 : (typeof value === 'number' ? value : prev.page) // Reset to page 1 when other filters change
    }));
  };

  // Handle pagination
  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }));
  };

  // Map API status to display status and color
  const getStatusInfo = (status: string) => {
    switch (status.toLowerCase()) {
      case 'study':
        return { display: 'Study', color: 'green' };
      case 'under construction':
      case 'construction':
        return { display: 'Under Construction', color: 'yellow' };
      case 'under operation':
      case 'operation':
        return { display: 'Under Operation', color: 'blue' };
      default:
        return { display: status, color: 'gray' };
    }
  };

  const getStatusColor = (color: string) => {
    switch (color) {
      case 'green': return 'bg-green-100 text-green-700';
      case 'yellow': return 'bg-yellow-100 text-yellow-700';
      case 'blue': return 'bg-blue-100 text-blue-700';
      case 'red': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getProgressColor = (percentage: number) => {
    if (percentage === 100) return 'text-green-600';
    if (percentage >= 80) return 'text-[#006699]';
    if (percentage >= 50) return 'text-yellow-600';
    return 'text-gray-400';
  };

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Page Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-[90%] mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Projects</h1>
              <p className="text-gray-600 mt-2">Monitor and manage transmission line projects</p>
            </div>
          
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-[90%] mx-auto px-6 py-4">
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search projects..."
                value={filters.search || ''}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 text-black placeholder:text-gray-400 focus:ring-blue-500 focus:border-transparent"
                data-testid="search-input"
              />
            </div>
            <select 
              value={filters.status || ''}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              data-testid="status-filter"
            >
              <option value="">All Status</option>
              <option value="study">Study</option>
              <option value="under construction">Under Construction</option>
              <option value="under operation">Under Operation</option>
            </select>
           
          </div>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="max-w-[90%] mx-auto px-6 py-8">
        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#006699]"></div>
            <span className="ml-3 text-gray-600">Loading projects...</span>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <div className="text-red-600 font-medium mb-2">Error loading projects</div>
            <div className="text-red-500 text-sm mb-4">{error}</div>
            <button 
              onClick={fetchProjects}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
              data-testid="retry-button"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Projects Grid */}
        {!loading && !error && (
          <>
            {projects.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-500 text-lg mb-2">No projects found</div>
                <div className="text-gray-400 text-sm">Try adjusting your search or filter criteria</div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {projects.map((project) => {
                  const statusInfo = getStatusInfo(project.status);
                  return (
                    <div key={project.id} className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow" data-testid={`project-card-${project.id}`}>
                      <div className="p-6">
                        {/* Project Header */}
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">{project.title}</h3>
                            <p className="text-sm text-gray-600 mt-1">{project.sub_title}</p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(statusInfo.color)}`}>
                            {statusInfo.display}
                          </span>
                        </div>

                        {/* Project Details */}
                        <div className="space-y-3 mb-6">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-500">Project ID:</span>
                            <span className="font-medium text-gray-900">{project.project_id}</span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-500">Location:</span>
                            <span className="font-medium text-gray-900">{project.location}</span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-500">Voltage:</span>
                            <span className="font-medium text-gray-900">{project.voltage}kV</span>
                          </div>
                         
                        </div>

                        {/* Progress Bars - Using mock data since API doesn't provide progress */}
               

                        {/* Action Buttons */}
                        <div className="flex gap-2">
                          <Link 
                            href={`/projects/${project.id}`}
                            className="flex-1 bg-[#006699] text-white px-4 py-2 rounded-lg text-sm hover:bg-[#36a4db] transition text-center"
                            data-testid={`view-details-${project.id}`}
                          >
                            View Details
                          </Link>
                         
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Pagination */}
        {!loading && !error && pagination.last_page > 1 && (
          <div className="mt-8 flex items-center justify-end">
            <nav className="flex items-center space-x-2">
              <button 
                onClick={() => handlePageChange(pagination.current_page - 1)}
                disabled={pagination.current_page <= 1}
                className="px-3 py-2 border border-gray-300 text-gray-500 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                data-testid="prev-page"
              >
                <ChevronsLeft size={16} />
              </button>
              
              {/* Page Numbers */}
              {Array.from({ length: Math.min(5, pagination.last_page) }, (_, i) => {
                const pageNum = Math.max(1, pagination.current_page - 2) + i;
                if (pageNum > pagination.last_page) return null;
                
                return (
                  <button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    className={`px-3 py-1 rounded-lg ${
                      pageNum === pagination.current_page
                        ? 'bg-[#006699] text-white'
                        : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                    data-testid={`page-${pageNum}`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              
              <button 
                onClick={() => handlePageChange(pagination.current_page + 1)}
                disabled={pagination.current_page >= pagination.last_page}
                className="px-3 py-2 border border-gray-300 text-gray-500 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                data-testid="next-page"
              >
                <ChevronsRight size={16} />
              </button>
            </nav>
            
            {/* Pagination Info */}
            <div className="ml-6 text-sm text-gray-500">
              Showing {pagination.from} to {pagination.to} of {pagination.total} projects
            </div>
          </div>
        )}
      </div>
    </main>
  );
} 