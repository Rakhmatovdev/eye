import apiClient, { unwrap, type Envelope } from './apiClient';
import type { Entity, EntityType, ClassificationLevel } from '../data/mockEntities';
import type { Relationship } from '../data/mockRelationships';
import type { TimelineEvent } from '../data/mockEvents';
import type { Case } from '../data/mockCases';
import type { AuthUser } from '../store/authStore';
import type { ResolutionCandidate } from './workspaceApi';

export type { ResolutionCandidate };

/* ----------------------------- Backend shapes ---------------------------- */

interface BackendUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  clearance_level: number;
  status: string;
  mfa_enabled?: boolean;
}

// LoginData covers both outcomes of POST /auth/login: a normal success
// (user — the access/refresh tokens ride on HttpOnly cookies the backend
// sets on the response, never in this body) and the MFA challenge
// (`mfa_required: true`, no user yet).
interface LoginData {
  user?: BackendUser;
  mfa_required?: boolean;
}

interface BackendEntity {
  id: string;
  type: string;
  properties: Record<string, unknown> | null;
  classification: string;
  source_id: string;
  masked?: boolean;
  masked_fields?: string[];
  created_at: string;
  updated_at: string;
}

interface BackendRelationship {
  id: string;
  entity_id_from: string;
  entity_id_to: string;
  type: string;
  evidence_source?: string;
  evidence_ids?: string[];
  confidence?: number;
  valid_from?: string;
  valid_to?: string;
  properties: Record<string, unknown> | null;
  created_at: string;
}

interface GraphData {
  nodes: BackendEntity[] | null;
  edges: BackendRelationship[] | null;
}

interface BackendEvent {
  id: string;
  timestamp: string;
  entity_id: string;
  title: string;
  description: string;
  type: string;
  location: string;
}

/* ------------------------------- Mappers --------------------------------- */

// clearance_level (1-5) → human label used by the UI.
const CLEARANCE_LABELS: Record<number, string> = {
  1: 'PUBLIC',
  2: 'INTERNAL',
  3: 'SECRET',
  4: 'TOP_SECRET',
  5: 'COSMIC',
};

export function mapUser(u: BackendUser): AuthUser {
  return {
    id: u.id,
    name: `${u.first_name} ${u.last_name}`.trim() || u.email,
    email: u.email,
    role: u.role,
    clearance: CLEARANCE_LABELS[u.clearance_level] || `LVL-${u.clearance_level}`,
    mfaEnabled: !!u.mfa_enabled,
  };
}

function asString(v: unknown): string | undefined {
  return v == null ? undefined : String(v);
}

// Backend stores everything free-form in `properties`; the UI expects a richer
// flat shape. Pull name/tags/geo out of properties, keep the rest as-is.
export function mapEntity(e: BackendEntity): Entity {
  const props = (e.properties || {}) as Record<string, unknown>;

  const name =
    asString(props.name) ||
    asString(props.label) ||
    asString(props.title) ||
    e.id;

  let tags: string[] = [];
  if (Array.isArray(props.tags)) {
    tags = props.tags.map((t) => String(t));
  } else if (typeof props.tags === 'string') {
    tags = props.tags.split(',').map((t) => t.trim()).filter(Boolean);
  }

  const lat = props.lat ?? props.latitude;
  const lng = props.lng ?? props.longitude;
  const geo =
    lat != null && lng != null
      ? { lat: Number(lat), lng: Number(lng), address: asString(props.address) }
      : undefined;

  // Keep only primitive props for the flat `properties` map the UI renders,
  // excluding keys already surfaced as dedicated fields (name/geo/tags/risk) so
  // the attributes list doesn't redundantly repeat them.
  const EXTRACTED = new Set([
    'name', 'label', 'title', 'tags', 'lat', 'lng', 'latitude', 'longitude', 'address', 'risk_score',
  ]);
  const flatProps: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(props)) {
    if (v == null) continue;
    if (typeof v === 'object') continue;
    if (EXTRACTED.has(k)) continue;
    flatProps[k] = v as string | number | boolean;
  }

  return {
    id: e.id,
    type: (e.type as EntityType) || 'document',
    name,
    classification: (e.classification as ClassificationLevel) || 'internal',
    risk_score: props.risk_score != null ? Number(props.risk_score) : undefined,
    created_at: e.created_at,
    updated_at: e.updated_at,
    tags,
    source: e.source_id || 'unknown',
    properties: flatProps,
    geo,
    masked: e.masked,
    masked_fields: e.masked_fields,
    case_ids: [],
  };
}

export function mapEvent(e: BackendEvent): TimelineEvent {
  return {
    id: e.id,
    timestamp: e.timestamp,
    entity_id: e.entity_id,
    title: e.title,
    description: e.description,
    type: e.type,
    location: e.location || undefined,
  };
}

export function mapRelationship(r: BackendRelationship): Relationship {
  const props = (r.properties || {}) as Record<string, unknown>;
  return {
    id: r.id,
    source: r.entity_id_from,
    target: r.entity_id_to,
    type: r.type,
    label: asString(props.label) || r.type,
    evidence_source: r.evidence_source,
    evidence_ids: r.evidence_ids,
    confidence: r.confidence,
    valid_from: r.valid_from,
    valid_to: r.valid_to,
  };
}

/* --------------------------------- API ----------------------------------- */

// LoginResult is either the MFA challenge (caller must resubmit with `otp`)
// or a completed login (user — the session cookies are already set by the
// time this resolves).
export type LoginResult =
  | { mfaRequired: true }
  | { mfaRequired: false; user: AuthUser };

export const authApi = {
  async login(email: string, password: string, otp?: string): Promise<LoginResult> {
    const res = await apiClient.post<Envelope<LoginData>>('/auth/login', {
      email,
      password,
      otp: otp || undefined,
    });
    const data = unwrap(res.data);
    if (data.mfa_required) {
      return { mfaRequired: true };
    }
    return {
      mfaRequired: false,
      user: mapUser(data.user as BackendUser),
    };
  },
  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      /* best-effort; token is dropped client-side regardless */
    }
  },
  async me(): Promise<AuthUser> {
    const res = await apiClient.get<Envelope<BackendUser>>('/auth/me');
    return mapUser(unwrap(res.data));
  },
  // Backend revokes all refresh tokens on success — callers must force a
  // fresh login afterwards (the current session's access token still works
  // until it expires, but silent refresh will no longer succeed).
  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await apiClient.post('/auth/change-password', {
      current_password: currentPassword,
      new_password: newPassword,
    });
  },
  // Backend always returns a generic {message} regardless of whether the
  // email is registered — resetToken/resetLink are only present outside
  // production (no email sender configured yet).
  async forgotPassword(email: string): Promise<{ message: string; resetToken?: string; resetLink?: string }> {
    const res = await apiClient.post<Envelope<{ message: string; reset_token?: string; reset_link?: string }>>(
      '/auth/forgot-password',
      { email }
    );
    const data = unwrap(res.data);
    return { message: data.message, resetToken: data.reset_token, resetLink: data.reset_link };
  },
  async resetPassword(token: string, newPassword: string): Promise<void> {
    await apiClient.post('/auth/reset-password', { token, new_password: newPassword });
  },
};

/* --------------------------------- MFA ------------------------------------ */

export interface MFAEnrollment {
  secret: string;
  otpauthUrl: string;
}

export const mfaApi = {
  async enroll(): Promise<MFAEnrollment> {
    const res = await apiClient.post<Envelope<{ secret: string; otpauth_url: string }>>('/auth/mfa/enroll');
    const data = unwrap(res.data);
    return { secret: data.secret, otpauthUrl: data.otpauth_url };
  },
  async verify(otp: string): Promise<void> {
    await apiClient.post('/auth/mfa/verify', { otp });
  },
  async disable(otp: string): Promise<void> {
    await apiClient.post('/auth/mfa/disable', { otp });
  },
};

/* ------------------------------- Sessions ---------------------------------- */

export interface Session {
  id: string;
  deviceLabel: string;
  ip: string;
  createdAt: string;
  lastUsedAt: string;
  isCurrent: boolean;
}

interface BackendSession {
  id: string;
  device_label: string;
  ip: string;
  created_at: string;
  last_used_at: string;
  is_current: boolean;
}

function mapSession(s: BackendSession): Session {
  return {
    id: s.id,
    deviceLabel: s.device_label,
    ip: s.ip,
    createdAt: s.created_at,
    lastUsedAt: s.last_used_at,
    isCurrent: s.is_current,
  };
}

export const sessionsApi = {
  async list(): Promise<Session[]> {
    const res = await apiClient.get<Envelope<BackendSession[] | null>>('/auth/sessions');
    return (unwrap(res.data) || []).map(mapSession);
  },
  // Revocation takes effect at that device's next silent-refresh attempt
  // (its access token is a stateless JWT, valid until its own ~15min expiry
  // regardless of session state) — not an instant kick.
  async revoke(id: string): Promise<void> {
    await apiClient.delete(`/auth/sessions/${id}`);
  },
  async revokeOthers(): Promise<number> {
    const res = await apiClient.post<Envelope<{ revoked: number }>>('/auth/sessions/revoke-others');
    return unwrap(res.data).revoked;
  },
};

export const entitiesApi = {
  async search(params: { search?: string; type?: string; classification?: string; page: number; limit: number }, signal?: AbortSignal) {
    const res = await apiClient.get<Envelope<BackendEntity[] | null>>('/entities', {
      params: { ...params, type: params.type === 'all' ? undefined : params.type, classification: params.classification === 'all' ? undefined : params.classification }, signal,
    });
    return { entities: (unwrap(res.data) || []).map(mapEntity), total: res.data.meta?.total ?? 0 };
  },
  async list(params: { search?: string; type?: string; classification?: string } = {}): Promise<Entity[]> {
    const res = await apiClient.get<Envelope<BackendEntity[] | null>>('/entities', {
      params: {
        search: params.search || undefined,
        type: params.type && params.type !== 'all' ? params.type : undefined,
        classification: params.classification && params.classification !== 'all' ? params.classification : undefined,
      },
    });
    return (unwrap(res.data) || []).map(mapEntity);
  },

  async get(id: string, abacMask = false): Promise<Entity> {
    const res = await apiClient.get<Envelope<BackendEntity>>(`/entities/${id}`, abacMask ? { params: { abac_mask: 'true' } } : undefined);
    return mapEntity(unwrap(res.data));
  },

  async exportCsv(params: { search?: string; type?: string; classification?: string } = {}): Promise<Blob> {
    const res = await apiClient.get('/entities/export.csv', {
      params: {
        search: params.search || undefined,
        type: params.type && params.type !== 'all' ? params.type : undefined,
        classification: params.classification && params.classification !== 'all' ? params.classification : undefined,
      },
      responseType: 'blob',
    });
    return res.data;
  },

  async expand(nodeId: string): Promise<{ nodes: Entity[]; edges: Relationship[] }> {
    const res = await apiClient.post<Envelope<GraphData>>('/graph/expand', { node_id: nodeId });
    const data = unwrap(res.data);
    return {
      nodes: (data.nodes || []).map(mapEntity),
      edges: (data.edges || []).map(mapRelationship),
    };
  },

  async path(startId: string, endId: string): Promise<{ nodes: Entity[]; edges: Relationship[] }> {
    const res = await apiClient.post<Envelope<GraphData>>('/graph/path', {
      start_id: startId,
      end_id: endId,
    });
    const data = unwrap(res.data);
    return {
      nodes: (data.nodes || []).map(mapEntity),
      edges: (data.edges || []).map(mapRelationship),
    };
  },

  // Full replace of type/classification/properties. Callers should seed the
  // properties payload from the entity's current (mapped) shape so fields the
  // UI doesn't expose for editing (geo, tags, risk_score, ...) round-trip
  // instead of being dropped.
  async update(
    id: string,
    input: { type?: string; classification?: string; properties?: Record<string, unknown> }
  ): Promise<Entity> {
    const res = await apiClient.put<Envelope<BackendEntity>>(`/entities/${id}`, input);
    return mapEntity(unwrap(res.data));
  },

  // Deletes the entity and its relationships (backend cascades).
  async remove(id: string): Promise<void> {
    await apiClient.delete(`/entities/${id}`);
  },

  async resolutionCandidates(id: string, minConfidence = 0.65): Promise<ResolutionCandidate[]> {
    const res = await apiClient.get<Envelope<ResolutionCandidate[] | null>>(`/entities/${encodeURIComponent(id)}/resolution-candidates`, {
      params: { min_confidence: minConfidence },
    });
    return unwrap(res.data) || [];
  },
};

export const relationshipsApi = {
  async remove(id: string): Promise<void> {
    await apiClient.delete(`/entities/relationship/${id}`);
  },
};

/* ------------------------------- Sensors --------------------------------- */

export interface Sensor {
  id: string;
  name: string;
  type: string;
  status: string;
  lat: number;
  lng: number;
  area: string;
  coverage_radius: number;
  resolution: string;
  classification: string;
  feed_url: string;
  stream_url?: string;
  stream_protocol?: string;
  stream_status?: string;
  heading?: number;
  fov?: number;
  ptz_enabled?: boolean;
  anpr_enabled?: boolean;
  face_recognition_enabled?: boolean;
  fps?: number;
  bitrate?: number;
  model?: string;
  last_heartbeat: string;
}

export interface Detection {
  id: string;
  sensor_id: string;
  sensor_name: string;
  entity_id: string;
  entity_name: string;
  kind: string;
  confidence: number;
  lat: number;
  lng: number;
  area: string;
  timestamp: string;
  plate_number?: string;
  plate_normalized?: string;
  vehicle_color?: string;
  vehicle_make?: string;
  match_score?: number;
  match_reason?: string;
  snapshot_url?: string;
}

export interface PlateRecognitionResult {
  plate: {
    raw: string;
    normalized: string;
    formatted: string;
    region_code: string;
    region_name: string;
    category: string;
    series: string;
    number: string;
    is_valid: boolean;
  };
  match_score: number;
  entity_id?: string;
  entity_name?: string;
  watchlist: boolean;
}

export interface StreamInfo {
  sensor_id: string;
  sensor_name: string;
  stream_url: string;
  stream_protocol: string;
  stream_status: string;
  fps: number;
  bitrate: number;
  resolution: string;
  heading: number;
  fov: number;
  vision_cone: [number, number][];
  snapshot_url: string;
  last_detection?: Detection;
}

export interface SensorStats {
  total: number;
  online: number;
  degraded: number;
  offline: number;
  detections_24h: number;
  identified_hits: number;
}

export const sensorsApi = {
  async list(params: { type?: string; status?: string } = {}): Promise<Sensor[]> {
    const res = await apiClient.get<Envelope<Sensor[] | null>>('/sensors', {
      params: {
        type: params.type && params.type !== 'all' ? params.type : undefined,
        status: params.status && params.status !== 'all' ? params.status : undefined,
      },
    });
    return unwrap(res.data) || [];
  },
  async detections(params: { sensorId?: string; entityId?: string; limit?: number } = {}): Promise<Detection[]> {
    const res = await apiClient.get<Envelope<Detection[] | null>>('/sensors/detections', {
      params: { sensor_id: params.sensorId, entity_id: params.entityId, limit: params.limit },
    });
    return unwrap(res.data) || [];
  },
  async stats(): Promise<SensorStats> {
    const res = await apiClient.get<Envelope<SensorStats>>('/sensors/stats');
    return unwrap(res.data);
  },
  async stream(sensorId: string): Promise<StreamInfo> {
    const res = await apiClient.get<Envelope<StreamInfo>>(`/sensors/${sensorId}/stream`);
    return unwrap(res.data);
  },
  async recognizePlate(plate: string): Promise<PlateRecognitionResult> {
    const res = await apiClient.post<Envelope<PlateRecognitionResult>>('/sensors/lpr/recognize', { plate });
    return unwrap(res.data);
  },
  async ingestDetection(sensorId: string, payload: {
    kind: string;
    confidence?: number;
    plate_number?: string;
    vehicle_color?: string;
    vehicle_make?: string;
    face_embedding?: number[];
  }): Promise<Detection> {
    const res = await apiClient.post<Envelope<Detection>>(`/sensors/${sensorId}/ingest`, payload);
    return unwrap(res.data);
  },
};

/* ------------------------------- Military -------------------------------- */

export interface Unit {
  id: string; callsign: string; name: string; type: string; domain: string;
  status: string; readiness: string; lat: number; lng: number;
  strength: number; heading: number; speed: number; updated_at: string;
}
export interface Threat {
  id: string; designation: string; type: string; classification: string;
  threat_level: string; lat: number; lng: number; heading: number; speed: number;
  confidence: number; entity_id: string; last_seen: string;
}
export interface Mission {
  id: string; name: string; status: string; priority: string; objective: string;
  area: string; assigned_units: string[]; progress: number; starts_at: string; updated_at: string;
}
export interface MilitaryStats {
  units: number; units_ready: number; threats: number; critical_threats: number; active_missions: number;
}

export const militaryApi = {
  async units(): Promise<Unit[]> {
    const res = await apiClient.get<Envelope<Unit[] | null>>('/military/units');
    return unwrap(res.data) || [];
  },
  async threats(classification?: string): Promise<Threat[]> {
    const res = await apiClient.get<Envelope<Threat[] | null>>('/military/threats', {
      params: { classification: classification && classification !== 'all' ? classification : undefined },
    });
    return unwrap(res.data) || [];
  },
  async missions(): Promise<Mission[]> {
    const res = await apiClient.get<Envelope<Mission[] | null>>('/military/missions');
    return unwrap(res.data) || [];
  },
  async stats(): Promise<MilitaryStats> {
    const res = await apiClient.get<Envelope<MilitaryStats>>('/military/stats');
    return unwrap(res.data);
  },
};

/* -------------------------------- Cases ---------------------------------- */

interface BackendCase {
  updated_at?: string;
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  classification?: string;
  owner_id?: string;
  created_at: string;
}

export function mapCase(c: BackendCase): Case {
  return {
    ...(c.updated_at ? { updated_at: c.updated_at } : {}),
    id: c.id,
    title: c.title,
    description: c.description,
    status: (c.status as Case['status']) || 'open',
    priority: (c.priority as Case['priority']) || 'medium',
    assignee: c.owner_id ? c.owner_id.slice(0, 8) : 'unassigned',
    entityCount: 0,
    created_at: c.created_at,
  };
}

export const casesApi = {
  async listPaged(page=1,limit=20,signal?:AbortSignal):Promise<{cases:Case[];total:number}>{const res=await apiClient.get<Envelope<BackendCase[]>>('/cases/page',{params:{page,limit},signal});return {cases:(unwrap(res.data)||[]).map(mapCase),total:res.data.meta?.total??0};},
  async list(): Promise<Case[]> {
    const res = await apiClient.get<Envelope<BackendCase[] | null>>('/cases');
    return (unwrap(res.data) || []).map(mapCase);
  },
  async exportCsv(): Promise<Blob> {
    const res = await apiClient.get('/cases/export.csv', { responseType: 'blob' });
    return res.data;
  },
  async get(id: string): Promise<Case> {
    const res = await apiClient.get<Envelope<BackendCase>>(`/cases/${id}`);
    return mapCase(unwrap(res.data));
  },
  async update(id: string, patch: { title?: string; description?: string; status?: string; expected_updated_at?: string }): Promise<Case> {
    const res = await apiClient.patch<Envelope<BackendCase>>(`/cases/${id}`, patch);
    return mapCase(unwrap(res.data));
  },
  async remove(id: string): Promise<void> {
    await apiClient.delete(`/cases/${id}`);
  },
  async entities(caseId: string): Promise<Entity[]> {
    const res = await apiClient.get<Envelope<BackendEntity[] | null>>(`/cases/${caseId}/entities`);
    return (unwrap(res.data) || []).map(mapEntity);
  },
  async addEntity(caseId: string, entityId: string): Promise<void> {
    await apiClient.post(`/cases/${caseId}/entities`, { entity_id: entityId });
  },
  async removeEntity(caseId: string, entityId: string): Promise<void> {
    await apiClient.delete(`/cases/${caseId}/entities/${entityId}`);
  },
};

export type WorkItemStatus = 'open' | 'in_review' | 'changes_requested' | 'approved' | 'completed';
export interface WorkItemHistory { actor_id: string; action: string; comment?: string; at: string }
export interface WorkItem {
  id: string; case_id: string; title: string; description: string; assignee_id: string;
  reviewer_id?: string; due_at?: string; status: WorkItemStatus; created_by: string;
  created_at: string; updated_at: string; history: WorkItemHistory[]; overdue: boolean;
}
export const workflowApi = {
  async list(caseId: string): Promise<WorkItem[]> {
    const res = await apiClient.get<Envelope<WorkItem[] | null>>(`/cases/${caseId}/tasks`);
    return unwrap(res.data) || [];
  },
  async create(caseId: string, input: { title: string; description: string; assignee_id: string; reviewer_id?: string; due_at?: string }): Promise<WorkItem> {
    const res = await apiClient.post<Envelope<WorkItem>>(`/cases/${caseId}/tasks`, input);
    return unwrap(res.data);
  },
  async transition(caseId: string, taskId: string, action: string, comment = ''): Promise<WorkItem> {
    const res = await apiClient.post<Envelope<WorkItem>>(`/cases/${caseId}/tasks/${taskId}/transition`, { action, comment });
    return unwrap(res.data);
  },
};

/* ----------------------------- Attachments --------------------------------- */

// Files attached to an entity or a case (backend: internal/attachments,
// GridFS-backed). subjectType is the URL resource segment itself
// ("entities"/"cases") rather than a separate "entity"/"case" enum that
// would just need mapping back to this anyway.
export type AttachmentSubject = 'entities' | 'cases';

export interface Attachment {
  id: string;
  filename: string;
  content_type: string;
  size: number;
  uploaded_by: string;
  sha256: string;
  evidence_source?: string;
  collected_at?: string;
  notes?: string;
  created_at: string;
}

export interface AttachmentVerification {
  attachment_id: string;
  status: 'valid' | 'mismatch' | 'unverified';
  expected_sha256?: string;
  actual_sha256?: string;
}
export interface AttachmentText { attachment_id: string; subject_type: string; subject_id: string; filename: string; text: string; extractor: string; extracted_at: string }
export interface AttachmentTextHit { attachment_id: string; filename: string; snippet: string }

export const attachmentsApi = {
  async list(subjectType: AttachmentSubject, subjectId: string): Promise<Attachment[]> {
    const res = await apiClient.get<Envelope<Attachment[] | null>>(`/${subjectType}/${subjectId}/attachments`);
    return unwrap(res.data) || [];
  },
  async upload(subjectType: AttachmentSubject, subjectId: string, file: File, metadata: { evidenceSource?: string; collectedAt?: string; notes?: string } = {}): Promise<Attachment> {
    // `apiClient`'s default Content-Type is "application/json" — axios 1.x
    // only skips its FormData-to-JSON transform (formDataToJSON) when the
    // resolved Content-Type is NOT application/json; it does not clear a
    // JSON Content-Type just because the body happens to be FormData (see
    // node_modules/axios/lib/defaults/index.js transformRequest). Left as
    // the default, axios silently serializes this FormData into a JSON
    // string instead of sending it as multipart — the backend then sees no
    // "file" field at all and 400s with "file is required" (found by
    // actually driving this through a browser — frontend/e2e/attachments.spec.ts —
    // not just curl, which bypasses this axios codepath entirely). Setting
    // Content-Type to undefined here overrides the instance default for
    // just this request, so axios leaves the FormData untouched and the
    // browser sets its own "multipart/form-data; boundary=..." header.
    const form = new FormData();
    form.append('file', file);
    if (metadata.evidenceSource) form.append('evidence_source', metadata.evidenceSource);
    if (metadata.collectedAt) form.append('collected_at', metadata.collectedAt);
    if (metadata.notes) form.append('notes', metadata.notes);
    const res = await apiClient.post<Envelope<Attachment>>(`/${subjectType}/${subjectId}/attachments`, form, {
      headers: { 'Content-Type': undefined },
    });
    return unwrap(res.data);
  },
  async verify(subjectType: AttachmentSubject, subjectId: string, attachmentId: string): Promise<AttachmentVerification> {
    const res = await apiClient.get<Envelope<AttachmentVerification>>(`/${subjectType}/${subjectId}/attachments/${attachmentId}/verify`);
    return unwrap(res.data);
  },
  async extractText(subjectType: AttachmentSubject, subjectId: string, attachmentId: string): Promise<AttachmentText> {
    const res = await apiClient.post<Envelope<AttachmentText>>(`/${subjectType}/${subjectId}/attachments/${attachmentId}/extract-text`);
    return unwrap(res.data);
  },
  async text(subjectType: AttachmentSubject, subjectId: string, attachmentId: string): Promise<AttachmentText> {
    const res = await apiClient.get<Envelope<AttachmentText>>(`/${subjectType}/${subjectId}/attachments/${attachmentId}/text`);
    return unwrap(res.data);
  },
  async searchText(subjectType: AttachmentSubject, subjectId: string, query: string): Promise<AttachmentTextHit[]> {
    const res = await apiClient.get<Envelope<AttachmentTextHit[] | null>>(`/${subjectType}/${subjectId}/attachments/search-text`, { params: { q: query } });
    return unwrap(res.data) || [];
  },
  async download(subjectType: AttachmentSubject, subjectId: string, attachmentId: string): Promise<Blob> {
    const res = await apiClient.get(`/${subjectType}/${subjectId}/attachments/${attachmentId}`, { responseType: 'blob' });
    return res.data;
  },
  async remove(subjectType: AttachmentSubject, subjectId: string, attachmentId: string): Promise<void> {
    await apiClient.delete(`/${subjectType}/${subjectId}/attachments/${attachmentId}`);
  },
};

/* ------------------------------- Projects --------------------------------- */

export type ProjectStatus = 'active' | 'archived';

export interface Project {
  id: string;
  title: string;
  description: string;
  status: ProjectStatus;
  owner_id: string;
  my_role?: 'owner' | 'admin' | 'viewer' | 'analyst' | 'reviewer';
  created_at: string;
  updated_at: string;
}

export interface ProjectCaseSummary {
  id: string;
  title: string;
  status: string;
  priority: string;
  classification: string;
  created_at: string;
}

export interface ProjectMember {
  project_id: string;
  user_id: string;
  user_name?: string;
  user_email?: string;
  role: 'viewer' | 'analyst' | 'reviewer';
  added_by: string;
  created_at: string;
}

export interface ProjectMemberCandidate {
  id: string;
  name: string;
  email: string;
  role: string;
}

export const projectsApi = {
  async list(): Promise<Project[]> {
    const res = await apiClient.get<Envelope<Project[] | null>>('/projects');
    return unwrap(res.data) || [];
  },
  async get(id: string): Promise<Project> {
    const res = await apiClient.get<Envelope<Project>>(`/projects/${id}`);
    return unwrap(res.data);
  },
  async create(input: { title: string; description?: string }): Promise<Project> {
    const res = await apiClient.post<Envelope<Project>>('/projects', input);
    return unwrap(res.data);
  },
  async update(id: string, patch: { title?: string; description?: string; status?: ProjectStatus }): Promise<Project> {
    const res = await apiClient.patch<Envelope<Project>>(`/projects/${id}`, patch);
    return unwrap(res.data);
  },
  async remove(id: string): Promise<void> {
    await apiClient.delete(`/projects/${id}`);
  },
  async cases(id: string): Promise<ProjectCaseSummary[]> {
    const res = await apiClient.get<Envelope<ProjectCaseSummary[] | null>>(`/projects/${id}/cases`);
    return unwrap(res.data) || [];
  },
  async addCase(id: string, caseId: string): Promise<void> {
    await apiClient.post(`/projects/${id}/cases`, { case_id: caseId });
  },
  async removeCase(id: string, caseId: string): Promise<void> {
    await apiClient.delete(`/projects/${id}/cases/${caseId}`);
  },
  async members(id: string): Promise<ProjectMember[]> {
    const res = await apiClient.get<Envelope<ProjectMember[] | null>>(`/projects/${id}/members`);
    return unwrap(res.data) || [];
  },
  async addMember(id: string, userId: string, role: ProjectMember['role']): Promise<ProjectMember> {
    const res = await apiClient.post<Envelope<ProjectMember>>(`/projects/${id}/members`, { user_id: userId, role });
    return unwrap(res.data);
  },
  async removeMember(id: string, userId: string): Promise<void> {
    await apiClient.delete(`/projects/${id}/members/${userId}`);
  },
  async memberCandidates(id: string, q = ''): Promise<ProjectMemberCandidate[]> {
    const res = await apiClient.get<Envelope<ProjectMemberCandidate[] | null>>(`/projects/${id}/member-candidates`, { params: { q: q || undefined } });
    return unwrap(res.data) || [];
  },
};

/* ---------------------------------- AI ----------------------------------- */

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface AIEvidence {
  id: string;
  entity_id: string;
  attachment_id?: string;
  classification: string;
  excerpt: string;
  snapshot_sha256: string;
  file_sha256?: string;
  retrieved_at: string;
}
export interface AIClaim { text: string; kind: 'observation' | 'inference'; citation_ids: string[] }
export interface AIChatResponse { reply: string; source: string; citations: AIEvidence[]; claims: AIClaim[]; grounding: 'references_checked' | 'insufficient_evidence' }

export interface ChatHistoryEntry {
  message: string;
  reply: string;
  source: string;
  ts: string;
  citations?: AIEvidence[];
  claims?: AIClaim[];
  grounding?: AIChatResponse['grounding'];
}

export const aiApi = {
  async chat(message: string, history: ChatTurn[] = [], context?: string): Promise<AIChatResponse> {
    const res = await apiClient.post<Envelope<AIChatResponse>>('/ai/chat', {
      message,
      history,
      context,
    });
    return unwrap(res.data);
  },
  // Oldest-first past exchanges for this user. Callers should tolerate this
  // 404ing (endpoint may not exist yet) and just start with an empty chat.
  async history(limit = 50): Promise<ChatHistoryEntry[]> {
    const res = await apiClient.get<Envelope<ChatHistoryEntry[] | null>>('/ai/history', { params: { limit } });
    return unwrap(res.data) || [];
  },
};

export const timelineApi = {
  async list(params: { type?: string; entityId?: string } = {}): Promise<TimelineEvent[]> {
    const res = await apiClient.get<Envelope<BackendEvent[] | null>>('/timeline', {
      params: {
        type: params.type && params.type !== 'all' ? params.type : undefined,
        entity_id: params.entityId || undefined,
      },
    });
    return (unwrap(res.data) || []).map(mapEvent);
  },
};

/* -------------------------------- Alerts --------------------------------- */

export type AlertSeverity = 'critical' | 'high' | 'medium' | 'low';

export interface Alert {
  id: string;
  rule_id: string;
  rule_name: string;
  severity: AlertSeverity;
  title: string;
  message: string;
  entity_id?: string;
  threat_id?: string;
  detection_id?: string;
  acknowledged: boolean;
  state: 'new' | 'acknowledged' | 'investigating' | 'resolved' | 'false_positive';
  assigned_to?: string;
  resolution_note?: string;
  history?: { actor_id: string; action: string; note?: string; at: string }[];
  ack_by?: string;
  ack_at?: string;
  created_at: string;
}

export interface AlertsPage {
  alerts: Alert[];
  page: number;
  limit: number;
  total: number;
}

export const alertsApi = {
  // Always paginated server-side (default page=1 limit=20), newest first.
  async list(
    params: { acknowledged?: boolean; severity?: string; page?: number; limit?: number } = {}
  ): Promise<AlertsPage> {
    const res = await apiClient.get<Envelope<Alert[] | null>>('/alerts', {
      params: {
        acknowledged: params.acknowledged,
        severity: params.severity && params.severity !== 'all' ? params.severity : undefined,
        page: params.page,
        limit: params.limit,
      },
    });
    const alerts = unwrap(res.data) || [];
    return {
      alerts,
      page: res.data.meta?.page ?? params.page ?? 1,
      limit: res.data.meta?.limit ?? params.limit ?? 20,
      total: res.data.meta?.total ?? alerts.length,
    };
  },
  // ack_by is set server-side from the caller's JWT email.
  async ack(id: string): Promise<Alert> {
    const res = await apiClient.patch<Envelope<Alert>>(`/alerts/${id}/ack`);
    return unwrap(res.data);
  },
  async setState(id: string, state: Alert['state'], note = ''): Promise<Alert> {
    const res = await apiClient.patch<Envelope<Alert>>(`/alerts/${id}/state`, { state, note });
    return unwrap(res.data);
  },
  async assign(id: string, userId: string): Promise<Alert> {
    const res = await apiClient.patch<Envelope<Alert>>(`/alerts/${id}/assign`, { user_id: userId });
    return unwrap(res.data);
  },
};

/* ------------------------------- Watchlist -------------------------------- */

export interface WatchlistEntry {
  id: string;
  entity_id: string;
  entity_label: string;
  note?: string;
  created_by: string;
  created_at: string;
}

export const watchlistApi = {
  async list(): Promise<WatchlistEntry[]> {
    const res = await apiClient.get<Envelope<WatchlistEntry[] | null>>('/watchlist');
    return unwrap(res.data) || [];
  },
  // 409s if the entity is already watchlisted — callers should catch that and
  // show an "already watchlisted" state rather than a generic error.
  async add(entityId: string, note?: string): Promise<WatchlistEntry> {
    const res = await apiClient.post<Envelope<WatchlistEntry>>('/watchlist', {
      entity_id: entityId,
      note: note || undefined,
    });
    return unwrap(res.data);
  },
  async remove(id: string): Promise<void> {
    await apiClient.delete(`/watchlist/${id}`);
  },
};

export interface SavedSearch {
  id: string;
  name: string;
  query: string;
  type: string;
  classification: string;
  created_at: string;
  updated_at: string;
	alerts_enabled: boolean;
	last_checked_at: string;
}

export const savedSearchesApi = {
	async setAlerts(id: string, enabled: boolean): Promise<SavedSearch> {
		return unwrap((await apiClient.patch<Envelope<SavedSearch>>(`/saved-searches/${encodeURIComponent(id)}/alerts`, { alerts_enabled: enabled })).data);
	},
  async list(): Promise<SavedSearch[]> {
    const res = await apiClient.get<Envelope<SavedSearch[] | null>>('/saved-searches');
    return unwrap(res.data) || [];
  },
  async create(input: { name: string; query: string; type: string; classification: string }): Promise<SavedSearch> {
    const res = await apiClient.post<Envelope<SavedSearch>>('/saved-searches', input);
    return unwrap(res.data);
  },
  async remove(id: string): Promise<void> {
    await apiClient.delete(`/saved-searches/${id}`);
  },
};

/* ---------------------------- Graph analysis ------------------------------ */

export interface TopConnectedEntity {
  entity_id: string;
  label: string;
  type: string;
  degree: number;
}

export interface GraphStats {
  top_connected: TopConnectedEntity[];
  total_nodes: number;
  total_edges: number;
}

export const graphApi = {
  async shortestPath(from: string, to: string): Promise<{ nodes: Entity[]; edges: Relationship[]; length: number }> {
    const res = await apiClient.get<Envelope<GraphData & { length: number }>>('/graph/shortest-path', {
      params: { from, to },
    });
    const data = unwrap(res.data);
    return {
      nodes: (data.nodes || []).map(mapEntity),
      edges: (data.edges || []).map(mapRelationship),
      length: data.length,
    };
  },
  async commonNeighbors(a: string, b: string): Promise<{ entities: Entity[]; count: number }> {
    const res = await apiClient.get<Envelope<{ entities: BackendEntity[] | null; count: number }>>(
      '/graph/common-neighbors',
      { params: { a, b } }
    );
    const data = unwrap(res.data);
    return { entities: (data.entities || []).map(mapEntity), count: data.count };
  },
  async stats(): Promise<GraphStats> {
    const res = await apiClient.get<Envelope<GraphStats>>('/graph/stats');
    return unwrap(res.data);
  },
};

/* ------------------------------- Patterns --------------------------------- */

export type PatternType = 'co_location' | 'hub_entity' | 'threat_correlation' | 'burst_activity' | 'statistical_outlier';

export interface Pattern {
  id: string;
  type: PatternType;
  score: number;
  title: string;
  description: string;
  entity_ids: string[];
  evidence: string[];
  detected_at: string;
}

export const patternsApi = {
  async list(): Promise<Pattern[]> {
    const res = await apiClient.get<Envelope<{ patterns: Pattern[] | null }>>('/analytics/patterns');
    return unwrap(res.data).patterns || [];
  },
};

/* -------------------------------- Reports ---------------------------------- */

export interface Report {
  markdown: string;
  generated_at: string;
  subject_id: string;
}

export const reportsApi = {
  async entity(id: string): Promise<Report> {
    const res = await apiClient.get<Envelope<Report>>(`/entities/${id}/report`);
    return unwrap(res.data);
  },
  async case(id: string): Promise<Report> {
    const res = await apiClient.get<Envelope<Report>>(`/cases/${id}/report`);
    return unwrap(res.data);
  },
  async entityPdf(id: string): Promise<Blob> {
    const res = await apiClient.get(`/entities/${id}/report/pdf`, { responseType: 'blob' });
    return res.data;
  },
  async entityCsv(id: string): Promise<Blob> {
    const res = await apiClient.get(`/entities/${id}/report/csv`, { responseType: 'blob' });
    return res.data;
  },
  async casePdf(id: string): Promise<Blob> {
    const res = await apiClient.get(`/cases/${id}/report/pdf`, { responseType: 'blob' });
    return res.data;
  },
  async caseCsv(id: string): Promise<Blob> {
    const res = await apiClient.get(`/cases/${id}/report/csv`, { responseType: 'blob' });
    return res.data;
  },
};

// Build a graph from the whole entity set: entities are nodes, and each node's
// neighbourhood is fetched via /graph/expand and merged (deduped). There is no
// "list all relationships" endpoint, so this is the MVP way to assemble edges.
export async function fetchGraph(limit = 40, caseId?: string): Promise<{ nodes: Entity[]; edges: Relationship[]; total_nodes?: number; truncated?: boolean }> {
  if(caseId){const res=await apiClient.get<Envelope<{nodes:BackendEntity[];edges:BackendRelationship[];total_nodes:number;truncated:boolean}>>(`/cases/${encodeURIComponent(caseId)}/graph`);const data=unwrap(res.data);return {nodes:(data.nodes??[]).map(mapEntity),edges:(data.edges??[]).map(mapRelationship),total_nodes:data.total_nodes,truncated:data.truncated};}
  const entities = caseId ? await casesApi.entities(caseId) : await entitiesApi.list();
  const nodes = entities.slice(0, limit);

  const edgeMap = new Map<string, Relationship>();
  const nodeMap = new Map<string, Entity>();
  nodes.forEach((n) => nodeMap.set(n.id, n));

  // A missing expansion is an incomplete graph, not evidence of no relationships.
  const results = await Promise.all(nodes.map((n) => entitiesApi.expand(n.id)));
  for (const r of results) {
    r.edges.forEach((e) => edgeMap.set(e.id, e));
    if (!caseId) r.nodes.forEach((n) => {
      if (!nodeMap.has(n.id)) nodeMap.set(n.id, n);
    });
  }

  return { nodes: Array.from(nodeMap.values()), edges: Array.from(edgeMap.values()) };
}
