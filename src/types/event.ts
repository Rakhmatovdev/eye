export interface TimelineEvent {
  id: string;
  timestamp: string;
  entity_id: string;
  title: string;
  description: string;
  type: string;
  location?: string;
}
