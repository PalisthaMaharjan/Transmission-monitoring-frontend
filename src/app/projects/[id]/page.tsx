'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Building2 } from 'lucide-react';
import { projectApi } from '@/services/projectApi';
import { ProjectWithTowers, Tower, TowerLeg } from '@/types/project';

// Using Tower interface from types/project.ts

export default function ProjectDetailsPage() {
  const params = useParams<{ id: string }>();
  const projectIdParam = params?.id;
  const [selectedTower, setSelectedTower] = useState<Tower | null>(null);
  const [showTowerModal, setShowTowerModal] = useState(false);
  const [project, setProject] = useState<ProjectWithTowers | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch project data on component mount
  useEffect(() => {
    const fetchProjectData = async () => {
      try {
        setLoading(true);
        setError(null);
        const projectId = parseInt(projectIdParam ?? '', 10);
        if (Number.isNaN(projectId)) {
          throw new Error('Invalid project ID');
        }
        const response = await projectApi.getProjectWithTowers(projectId);
        setProject(response.data);
      } catch (err) {
        console.error('Error fetching project:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch project data');
      } finally {
        setLoading(false);
      }
    };

    fetchProjectData();
  }, [projectIdParam]);

  // Show loading state
  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#006699] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading project details...</p>
        </div>
      </main>
    );
  }

  // Show error state
  if (error) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Project</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Link 
            href="/projects" 
            className="inline-flex items-center px-4 py-2 bg-[#006699] text-white rounded-lg hover:bg-[#006699] transition"
          >
            ← Back to Projects
          </Link>
        </div>
      </main>
    );
  }

  // Show not found state
  if (!project) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-400 text-6xl mb-4">📋</div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Project Not Found</h2>
          <p className="text-gray-600 mb-4">The requested project could not be found.</p>
          <Link 
            href="/projects" 
            className="inline-flex items-center px-4 py-2 bg-[#006699] text-white rounded-lg hover:bg-[#006699] transition"
          >
            ← Back to Projects
          </Link>
        </div>
      </main>
    );
  }

  // Calculate overall project progress from towers
  const calculateProjectProgress = () => {
    if (!project.towers || project.towers.length === 0) {
      return { foundation: 0, towerErection: 0, conductor: 0 };
    }

    const totals = project.towers.reduce(
      (acc, tower) => ({
        foundation: acc.foundation + tower.foundation_progress,
        towerErection: acc.towerErection + tower.tower_erection_progress,
        conductor: acc.conductor + tower.stringing_progress,
      }),
      { foundation: 0, towerErection: 0, conductor: 0 }
    );

    return {
      foundation: Math.round(totals.foundation / project.towers.length),
      towerErection: Math.round(totals.towerErection / project.towers.length),
      conductor: Math.round(totals.conductor / project.towers.length),
    };
  };

  const projectProgress = calculateProjectProgress();

  const getTowerIcon = (tower: Tower) => {
    const foundation = tower.foundation_progress;
    const towerErection = tower.tower_erection_progress;
    const conductor = tower.stringing_progress;
    
    // Helper function to get foundation style
    const getFoundationStyle = () => {
      if (foundation === 100) {
        return <div className="absolute bottom-0 w-12 h-3 bg-orange-600 rounded"></div>;
      } else if (foundation > 0) {
        return <div className="absolute bottom-0 w-12 h-3 border-2 border-orange-600 border-dashed rounded opacity-60"></div>;
      } else {
        return <div className="absolute bottom-0 w-12 h-3 border-2 border-gray-300 border-dashed rounded"></div>;
      }
    };

    // Helper function to get tower structure style
    const getTowerStructureStyle = () => {
      if (towerErection === 100) {
        return <div className="absolute bottom-3 left-2 w-8 h-16 bg-gray-700 rounded-t"></div>;
      } else if (towerErection > 0) {
        return <div className="absolute bottom-3 left-2 w-8 h-16 border-2 border-gray-600 border-dashed rounded-t opacity-60"></div>;
      } else {
        return <div className="absolute bottom-3 left-2 w-8 h-16 border-2 border-gray-300 border-dashed rounded-t"></div>;
      }
    };

    // Helper function to get conductor lines style
    const getConductorLinesStyle = () => {
      if (conductor === 100) {
        return (
          <>
            {/* Conductor lines */}
            <div className="absolute top-0 left-4 w-0.5 h-2 bg-[#006699]"></div>
            <div className="absolute top-0 left-6 w-0.5 h-2 bg-[#006699]"></div>
            <div className="absolute top-0 left-8 w-0.5 h-2 bg-[#006699]"></div>
            {/* Insulator circles */}
            <div className="absolute top-2 left-3 w-2 h-2 bg-blue-400 rounded-full"></div>
            <div className="absolute top-2 left-5 w-2 h-2 bg-blue-400 rounded-full"></div>
            <div className="absolute top-2 left-7 w-2 h-2 bg-blue-400 rounded-full"></div>
          </>
        );
      } else if (conductor > 0) {
        return (
          <>
            {/* Faded conductor lines */}
            <div className="absolute top-0 left-4 w-0.5 h-2 border border-[#006699] opacity-40"></div>
            <div className="absolute top-0 left-6 w-0.5 h-2 border border-[#006699] opacity-40"></div>
            <div className="absolute top-0 left-8 w-0.5 h-2 border border-[#006699] opacity-40"></div>
            {/* Faded insulator circles */}
            <div className="absolute top-2 left-3 w-2 h-2 border border-blue-400 rounded-full opacity-40"></div>
            <div className="absolute top-2 left-5 w-2 h-2 border border-blue-400 rounded-full opacity-40"></div>
            <div className="absolute top-2 left-7 w-2 h-2 border border-blue-400 rounded-full opacity-40"></div>
          </>
        );
      }
      return null;
    };

    return (
      <div className="relative w-16 h-20">
        {getFoundationStyle()}
        {getTowerStructureStyle()}
        {getConductorLinesStyle()}
      </div>
    );
  };

  const getProgressColor = (percentage: number) => {
    if (percentage === 100) return 'text-green-600';
    if (percentage >= 80) return 'text-[#006699]';
    if (percentage >= 50) return 'text-yellow-600';
    return 'text-gray-400';
  };

  const openTowerModal = (tower: Tower) => {
    setSelectedTower(tower);
    setShowTowerModal(true);
  };

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Page Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-[90%] mx-auto px-6 py-6">
          <div className="flex items-center space-x-4">
            <Link href="/projects" className="text-[#006699] hover:text-bg-[#006699]">
              ← Back to Projects
            </Link>
            <div className="h-6 w-px bg-gray-300"></div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{project.title}</h1>
              <p className="text-gray-600 text-sm">{project.sub_title}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Project Overview */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{project.towers_count}</div>
              <div className="text-sm text-gray-600">Total Towers</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-[#006699]">{projectProgress.foundation}%</div>
              <div className="text-sm text-gray-600">Foundation</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{projectProgress.towerErection}%</div>
              <div className="text-sm text-gray-600">Tower Erection</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{projectProgress.conductor}%</div>
              <div className="text-sm text-gray-600">Stringing</div>
            </div>
          </div>
        </div>
      </div>

      {/* Towers Display */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Tower Progress</h2>
        {project.towers && project.towers.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {project.towers.map((tower) => (
              <div 
                key={tower.id} 
                className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => openTowerModal(tower)}
              >
                <div className="p-4 text-center">
                  <div className="flex justify-center mb-3">
                    {getTowerIcon(tower)}
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{tower.tower_name}</h3>
                  <p className="text-sm text-gray-600 mb-3">{tower.tower_type}</p>
                  
                  {/* Progress indicators */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500">F</span>
                      <span className={`font-medium ${getProgressColor(tower.foundation_progress)}`}>
                        {tower.foundation_progress}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500">T</span>
                      <span className={`font-medium ${getProgressColor(tower.tower_erection_progress)}`}>
                        {tower.tower_erection_progress}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500">S</span>
                      <span className={`font-medium ${getProgressColor(tower.stringing_progress)}`}>
                        {tower.stringing_progress}%
                      </span>
                    </div>
                  </div>

                  {tower.has_issues && (
                    <div className="mt-3">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        Has Issues
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="flex justify-center mb-4">
              <Building2 size={54} className="text-gray-300" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No any towers</h3>
            <p className="text-gray-600">This project doesn't have any towers yet.</p>
          </div>
        )}
      </div>

      {/* Tower Details Modal */}
      {showTowerModal && selectedTower && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">{selectedTower.tower_name} Details</h2>
                
              </div>

              {/* Tower General Details */}
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tower Type:</label>
                  <div className="text-gray-900">{selectedTower.tower_type}</div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Coordinates:</label>
                  <div className="text-gray-900">Lat: {selectedTower.latitude}, Long: {selectedTower.longitude}</div>
                </div>
                {selectedTower.address && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Address:</label>
                    <div className="text-gray-900">{selectedTower.address}</div>
                  </div>
                )}
              </div>

              {/* Progress Overview */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Progress Overview</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-[#006699]">{selectedTower.foundation_progress}%</div>
                    <div className="text-sm text-[#006699]">Foundation</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{selectedTower.tower_erection_progress}%</div>
                    <div className="text-sm text-green-600">Tower Erection</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">{selectedTower.stringing_progress}%</div>
                    <div className="text-sm text-purple-600">Stringing</div>
                  </div>
                </div>
              </div>

              {/* Legs Table */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Tower Legs Details</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full border border-gray-200 rounded-lg">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">Leg</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">Kitta No</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">Owner</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">Amount (RS)</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">Remarks</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {selectedTower.legs.map((leg) => (
                        <tr key={leg.id}>
                          <td className="px-4 py-3 text-sm font-medium text-gray-900 border-b border-gray-200">{leg.leg_name}</td>
                          <td className="px-4 py-3 text-sm text-gray-900 border-b border-gray-200">{leg.kitta_no}</td>
                          <td className="px-4 py-3 text-sm text-gray-900 border-b border-gray-200">{leg.owner}</td>
                          <td className="px-4 py-3 text-sm text-gray-900 border-b border-gray-200">{parseFloat(leg.amount).toFixed(0)}</td>
                          <td className="px-4 py-3 text-sm text-gray-900 border-b border-gray-200">{leg.remarks}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Problems Section */}
              {selectedTower.problems && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Problems if any!</h3>
                  <div className="space-y-2">
                    <div className="flex items-start space-x-2">
                      <span className="text-red-500 mt-1">•</span>
                      <span className="text-gray-700">{selectedTower.problems}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                <button 
                  onClick={() => setShowTowerModal(false)}
                  className="px-4 py-2 cursor-pointer border border-gray-300 text-gray-700 rounded-lg hover:border-[#006699] hover:text-[#006699] transition"
                >
                  Close
                </button>
                
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
} 