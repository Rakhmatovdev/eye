export type EntityType = 'person' | 'organization' | 'vehicle' | 'location' | 'phone' | 'document' | 'transaction';
export type ClassificationLevel = 'public' | 'internal' | 'confidential' | 'secret';

export interface Entity {
  id: string;
  type: EntityType;
  name: string;
  classification: ClassificationLevel;
  risk_score?: number;
  created_at: string;
  updated_at: string;
  tags: string[];
  source: string;
  properties: Record<string, string | number | boolean>;
  geo?: { lat: number; lng: number; address?: string };
  masked?: boolean;
  masked_fields?: string[];
  case_ids: string[];
}
