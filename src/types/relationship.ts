export interface Relationship {
  id: string;
  source: string;
  target: string;
  type: string;
  label: string;
  properties?: Record<string, string | number>;
  evidence_source?: string;
  evidence_ids?: string[];
  confidence?: number;
  valid_from?: string;
  valid_to?: string;
}
