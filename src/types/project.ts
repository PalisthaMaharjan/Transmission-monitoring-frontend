export interface Project {
  id: number;
  title: string;
  sub_title: string;
  project_id: string;
  location: string;
  voltage: string; // API returns as string
  status: string;
  towers_count?: number; // Optional since API might not always include this
  created_at: string;
  updated_at: string;
}

export interface TowerLeg {
  id: number;
  leg_name: string;
  kitta_no: string;
  owner: string;
  amount: string;
  remarks: string;
}

export interface Tower {
  id: number;
  tower_name: string;
  tower_type: string;
  address?: string;
  latitude: string;
  longitude: string;
  foundation_progress: number;
  tower_erection_progress: number;
  stringing_progress: number;
  overall_progress: number;
  problems: string | null;
  has_issues: boolean;
  legs: TowerLeg[];
  legs_count: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectWithTowers {
  id: number;
  title: string;
  sub_title: string;
  project_id: string;
  location: string;
  voltage: string;
  status: string;
  towers_count: number;
  towers: Tower[];
  created_at: string;
  updated_at: string;
}

export interface ProjectWithTowersResponse {
  data: ProjectWithTowers;
}

export interface ProjectLinks {
  first: string;
  last: string;
  prev: string;
  next: string;
}

export interface ProjectMeta {
  current_page: number;
  from: number;
  last_page: number;
  per_page: number;
  to: number;
  total: number;
}

export interface ProjectsApiResponse {
  data: Project[];
  links: ProjectLinks;
  meta: ProjectMeta;
}

export interface ProjectFilters {
  search?: string;
  status?: string;
  voltage?: string;
  page?: number;
  per_page?: number;
}
