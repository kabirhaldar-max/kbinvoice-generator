/**
 * Canonical company GSTIN mapping and smart lookup helpers.
 * Single source of truth across InvoiceForm, Settings, AppContext, Preview, and PDF generation.
 */

export const CANONICAL_COMPANY_GSTS = {
  isn: '09AAHCI9258G1Z3',
  elite: '09AAICE4778J1Z0',
  harvard: '09BRKPH8546N1ZY',
  princeton: '09AAOCP5868J1ZI',
  pmi: '09TRFPS5497N1Z6',
  cambridge: '09KLBPS8834N1Z0',
};

const KNOWN_COMPANY_GST_SET = new Set(Object.values(CANONICAL_COMPANY_GSTS));

/**
 * Resolve canonical company key ('isn' | 'elite' | 'harvard' | 'princeton' | 'pmi' | 'cambridge' | null)
 * from either a profile object or a company name string.
 */
export const getCompanyKey = (profileOrName) => {
  if (!profileOrName) return null;

  if (typeof profileOrName === 'object') {
    const id = (profileOrName.id || '').toLowerCase();
    if (id === 'hc-isn') return 'isn';
    if (id === 'hc-elite') return 'elite';
    if (id === 'hc-harvard') return 'harvard';
    if (id === 'hc-princeton') return 'princeton';
    if (id === 'hc-pmis') return 'pmi';
    if (id === 'hc-cambridge') return 'cambridge';
  }

  const rawName = typeof profileOrName === 'string'
    ? profileOrName
    : (profileOrName.company_name || '');

  const normalized = rawName.toLowerCase().replace(/[\s\-_]/g, '');
  if (!normalized) return null;

  if (
    normalized.includes('isuccessnode') ||
    normalized.includes('isucessnode') ||
    normalized.includes('successnode') ||
    normalized.includes('sucessnode')
  ) {
    return 'isn';
  }
  if (normalized.includes('elitetoolistic') || normalized.includes('elitetool') || normalized.includes('elite')) {
    return 'elite';
  }
  if (normalized.includes('harvard') || normalized.includes('havard')) {
    return 'harvard';
  }
  if (normalized.includes('princeton') || normalized.includes('princetion')) {
    return 'princeton';
  }
  if (normalized.includes('pmiservices') || normalized.includes('pmis') || normalized.includes('pmi')) {
    return 'pmi';
  }
  if (normalized.includes('cambridge') || normalized === 'cls') {
    return 'cambridge';
  }

  return null;
};

export const isIsNodeName = (name) => getCompanyKey(name) === 'isn';

/**
 * Returns the canonical GSTIN for known companies, or falls back to the profile's stored gst_number.
 */
export const getCanonicalCompanyGst = (profileOrName) => {
  const key = getCompanyKey(profileOrName);
  if (key && CANONICAL_COMPANY_GSTS[key]) {
    return CANONICAL_COMPANY_GSTS[key];
  }
  if (profileOrName && typeof profileOrName === 'object') {
    return (profileOrName.gst_number || '').trim().toUpperCase();
  }
  return '';
};

/**
 * Returns true if the given GSTIN belongs to one of the known issuing company profiles
 * (either hardcoded canonical GSTs or any configured profile's GST).
 */
export const isKnownCompanyGst = (gst, extraProfiles = []) => {
  const normalized = (gst || '').trim().toUpperCase();
  if (!normalized) return false;
  if (KNOWN_COMPANY_GST_SET.has(normalized)) return true;

  if (Array.isArray(extraProfiles)) {
    return extraProfiles.some(
      (p) => (p?.gst_number || '').trim().toUpperCase() === normalized
    );
  }
  return false;
};
