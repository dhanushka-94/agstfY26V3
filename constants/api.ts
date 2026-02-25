// API configuration and helpers for Agri Staff mobile app.
// NOTE: Base URL taken from official API documentation.
// Example: https://api.agristaff.doa.gov.lk/api/contacts.php
export const API_BASE_URL = 'https://api.agristaff.doa.gov.lk/api';

// Security token from the API documentation.
export const API_TOKEN = '6DHanushKABaNdARa802';

export interface NamedReference {
  id: number | null;
  display_id: number | null;
  name: string | null;
}

export interface MobileInfo {
  mobileNo1?: string | null;
  mobileNo2?: string | null;
  whatsAppNo?: string | null;
}

export interface OfficeInfo {
  officeNo1?: string | null;
  officeNo2?: string | null;
}

export interface FaxInfo {
  faxNo1?: string | null;
  faxNo2?: string | null;
}

export interface EmailInfo {
  personalEmail?: string | null;
  officialEmail?: string | null;
}

// Shape returned directly by the API (`contact_info` etc.).
interface RawContact {
  id: number;
  fullName: string;
  title: NamedReference | null;
  designation: NamedReference | null;
  department: NamedReference | null;
  institute: NamedReference | null;
  regional_station: NamedReference | null;
  regional_sub_station?: string | null;
  unit: NamedReference | null;
  contact_type: NamedReference | null;
  contact_status: NamedReference | null;
  contact_info?: {
    mobile?: {
      primary?: string | null;
      secondary?: string | null;
      whatsapp?: string | null;
    };
    office?: {
      primary?: string | null;
      secondary?: string | null;
    };
    fax?: {
      primary?: string | null;
      secondary?: string | null;
    };
    email?: {
      personal?: string | null;
      official?: string | null;
    };
  };
  address?: string | null;
  description?: string | null;
  created_at?: string | null;
}

export interface Contact {
  id: number;
  fullName: string;
  title?: NamedReference | null;
  designation?: NamedReference | null;
  department?: NamedReference | null;
  institute?: NamedReference | null;
  regional_station?: NamedReference | null;
  regional_sub_station?: string | null;
  unit?: NamedReference | null;
  mobile?: MobileInfo | null;
  office?: OfficeInfo | null;
  fax?: FaxInfo | null;
  email?: EmailInfo | null;
  address?: string | null;
  description?: string | null;
  contactType?: NamedReference | null;
  contactStatus?: NamedReference | null;
  created_at?: string | null;
}

export interface ContactsResponse {
  status: 'success' | 'error';
  data: RawContact[];
  meta?: {
    total?: number;
    page?: number;
    per_page?: number;
    total_pages?: number;
  };
}

export interface FetchContactsOptions {
  page?: number;
  perPage?: number;
  search?: string;
  signal?: AbortSignal;
}

export interface FetchContactsResult {
  contacts: Contact[];
  meta?: ContactsResponse['meta'];
}

const DEFAULT_PER_PAGE = 50;

function mapRawContact(raw: RawContact): Contact {
  const mobile = raw.contact_info?.mobile;
  const office = raw.contact_info?.office;
  const fax = raw.contact_info?.fax;
  const email = raw.contact_info?.email;

  return {
    id: raw.id,
    fullName: raw.fullName,
    title: raw.title,
    designation: raw.designation,
    department: raw.department,
    institute: raw.institute,
    regional_station: raw.regional_station,
    regional_sub_station: raw.regional_sub_station ?? null,
    unit: raw.unit,
    mobile: mobile
      ? {
          mobileNo1: mobile.primary ?? null,
          mobileNo2: mobile.secondary ?? null,
          whatsAppNo: mobile.whatsapp ?? null,
        }
      : null,
    office: office
      ? {
          officeNo1: office.primary ?? null,
          officeNo2: office.secondary ?? null,
        }
      : null,
    fax: fax
      ? {
          faxNo1: fax.primary ?? null,
          faxNo2: fax.secondary ?? null,
        }
      : null,
    email: email
      ? {
          personalEmail: email.personal ?? null,
          officialEmail: email.official ?? null,
        }
      : null,
    address: raw.address ?? null,
    description: raw.description ?? null,
    contactType: raw.contact_type,
    contactStatus: raw.contact_status,
    created_at: raw.created_at ?? null,
  };
}

export async function fetchContacts(options: FetchContactsOptions = {}): Promise<FetchContactsResult> {
  const { page = 1, perPage = DEFAULT_PER_PAGE, search, signal } = options;

  if (!API_BASE_URL) {
    throw new Error('API_BASE_URL is not configured. Please update constants/api.ts');
  }

  const params = new URLSearchParams({
    token: API_TOKEN,
    page: String(page),
    per_page: String(perPage),
    // Order by contact ID so list follows ID sequence.
    sort_by: 'id',
    sort_order: 'ASC',
  });

  if (search && search.trim().length > 0) {
    params.append('search', search.trim());
  }

  const url = `${API_BASE_URL.replace(/\/+$/, '')}/contacts.php?${params.toString()}`;

  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Network error (${response.status}) while fetching contacts`);
  }

  const json = (await response.json()) as ContactsResponse;

  if (json.status !== 'success') {
    throw new Error('API returned an error status while fetching contacts');
  }

  const rawContacts = json.data ?? [];
  const contacts = rawContacts.map(mapRawContact);

  return {
    contacts,
    meta: json.meta,
  };
}

// --- Versions API (for app version / snapshot info) ---

interface VersionSnapshot {
  id: number;
  version_name: string;
  version_description?: string;
  created_at?: string;
}

interface VersionsResponse {
  status: 'success' | 'error';
  data: VersionSnapshot[];
}

export async function fetchLatestVersionLabel(): Promise<string | null> {
  const params = new URLSearchParams({
    token: API_TOKEN,
    page: '1',
    limit: '1',
  });

  const url = `${API_BASE_URL.replace(/\/+$/, '')}/versions.php?${params.toString()}`;
  const response = await fetch(url);
  if (!response.ok) {
    return null;
  }
  const json = (await response.json()) as VersionsResponse;
  if (json.status !== 'success' || !Array.isArray(json.data) || json.data.length === 0) {
    return null;
  }
  const latest = json.data[0];
  return latest.version_name || null;
}

