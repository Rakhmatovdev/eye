export interface Case {
  id: string;
  title: string;
  description: string;
  status: 'open' | 'in-progress' | 'closed' | 'archived';
  priority: 'low' | 'medium' | 'high' | 'critical';
  assignee: string;
  entityCount: number;
  created_at: string;
  updated_at?: string;
}
