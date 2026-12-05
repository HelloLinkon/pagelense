/**
 * Shared data contracts for the terms-privacy-analyzer change.
 * Plain JSDoc typedefs + runtime validators + mock factories.
 * These shapes mirror design.md D3 and are the parallelism boundary.
 */

export const DOCUMENT_TYPES = /** @type {const} */ (["terms", "privacy", "cookies", "other"]);
export const DISCOVERY_SOURCES = /** @type {const} */ (["page-link", "url-heuristic", "manual"]);
export const EXTRACTION_STATUSES = /** @type {const} */ (["extracted", "partial", "failed"]);
export const FINDING_CATEGORIES = /** @type {const} */ ([
  "data-collected",
  "sharing-sale",
  "retention",
  "rights",
  "other",
]);
export const SEVERITIES = /** @type {const} */ (["high", "medium", "low"]);
export const ACTION_KINDS = /** @type {const} */ ([
  "in-site-setting",
  "contact-site",
  "legal-right",
  "avoid-service",
]);
export const RUN_STAGES = /** @type {const} */ ([
  "idle",
  "discovering",
  "extracting",
  "analyzing",
  "complete",
  "cancelled",
  "error",
]);
export const RUN_STATUSES = /** @type {const} */ (["idle", "running", "done", "error", "cancelled"]);

/** @typedef {"terms"|"privacy"|"cookies"|"other"} DocumentType */
/** @typedef {{url:string,type:DocumentType,confidence:number,source:"page-link"|"url-heuristic"|"manual",title?:string}} DocumentCandidate */
/** @typedef {{anchorId:string,section:string,start:number,end:number,text:string}} ExtractionAnchor */
/** @typedef {{docId:string,url:string,type:DocumentType,status:"extracted"|"partial"|"failed",title?:string,text:string,anchors:ExtractionAnchor[],truncated:boolean,pageCount:number,error?:string}} ExtractedDocument */
/** @typedef {{docId:string,anchorId:string,quote:string}} Citation */
/** @typedef {{id:string,category:"data-collected"|"sharing-sale"|"retention"|"rights"|"other",title:string,summary:string,severity:"high"|"medium"|"low",severityReason:string,citation:Citation,uncertain?:boolean}} Finding */
/** @typedef {{id:string,title:string,detail:string,kind:"in-site-setting"|"contact-site"|"legal-right"|"avoid-service",relatedFindingIds:string[]}} RecommendedAction */
/** @typedef {{schemaVersion:number,promptVersion:string,domain:string,generatedAt:string,provider:string,model:string,overall:string,dataCollected:{category:string,examples:string[],citation?:Citation}[],sharing:Finding[],retention:Finding[],rights:{name:string,available:boolean,citation?:Citation}[],findings:Finding[],actions:RecommendedAction[],sources:{docId:string,url:string,type:string,title?:string}[],partial:boolean,insufficientEvidence:boolean,truncated:boolean}} AnalysisResult */
/** @typedef {{runId:string,tabId?:number,domain:string,stage:"idle"|"discovering"|"extracting"|"analyzing"|"complete"|"cancelled"|"error",status:"idle"|"running"|"done"|"error"|"cancelled",progress:{documentsTotal?:number,documentsDone?:number,message?:string},result?:AnalysisResult,error?:{code:string,message:string,recoverable:boolean,stage?:string},updatedAt:string}} AnalysisState */
/** @typedef {{key:string,result:AnalysisResult,createdAt:string,expiresAt:string,configSignature:string}} CacheEntry */

function isObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}
function isString(value) {
  return typeof value === "string";
}
function isBoolean(value) {
  return typeof value === "boolean";
}
function isNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function isIsoString(value) {
  return isNonEmptyString(value) && !Number.isNaN(Date.parse(value));
}
function inEnum(value, allowed) {
  return allowed.includes(value);
}
function fail(errors, path, message) {
  errors.push(`${path}: ${message}`);
}

export function validateDocumentCandidate(value, path = "DocumentCandidate") {
  const errors = [];
  if (!isObject(value)) {
    fail(errors, path, "must be an object");
    return { ok: false, errors };
  }
  if (!isNonEmptyString(value.url)) fail(errors, `${path}.url`, "must be a non-empty string");
  if (!inEnum(value.type, DOCUMENT_TYPES)) fail(errors, `${path}.type`, `must be one of ${DOCUMENT_TYPES.join(", ")}`);
  if (!isNumber(value.confidence) || value.confidence < 0 || value.confidence > 1) {
    fail(errors, `${path}.confidence`, "must be a number between 0 and 1");
  }
  if (!inEnum(value.source, DISCOVERY_SOURCES)) {
    fail(errors, `${path}.source`, `must be one of ${DISCOVERY_SOURCES.join(", ")}`);
  }
  if (value.title !== undefined && !isString(value.title)) fail(errors, `${path}.title`, "must be a string when present");
  return { ok: errors.length === 0, errors };
}

export function validateExtractionAnchor(value, path = "ExtractionAnchor") {
  const errors = [];
  if (!isObject(value)) {
    fail(errors, path, "must be an object");
    return { ok: false, errors };
  }
  if (!isNonEmptyString(value.anchorId)) fail(errors, `${path}.anchorId`, "must be a non-empty string");
  if (!isString(value.section)) fail(errors, `${path}.section`, "must be a string");
  if (!isNumber(value.start) || value.start < 0) fail(errors, `${path}.start`, "must be a non-negative number");
  if (!isNumber(value.end) || value.end < value.start) fail(errors, `${path}.end`, "must be >= start");
  if (!isNonEmptyString(value.text)) fail(errors, `${path}.text`, "must be a non-empty string");
  return { ok: errors.length === 0, errors };
}

export function validateExtractedDocument(value, path = "ExtractedDocument") {
  const errors = [];
  if (!isObject(value)) {
    fail(errors, path, "must be an object");
    return { ok: false, errors };
  }
  if (!isNonEmptyString(value.docId)) fail(errors, `${path}.docId`, "must be a non-empty string");
  if (!isNonEmptyString(value.url)) fail(errors, `${path}.url`, "must be a non-empty string");
  if (!inEnum(value.type, DOCUMENT_TYPES)) fail(errors, `${path}.type`, "invalid type");
  if (!inEnum(value.status, EXTRACTION_STATUSES)) fail(errors, `${path}.status`, "invalid status");
  if (!isString(value.text)) fail(errors, `${path}.text`, "must be a string");
  if (!Array.isArray(value.anchors)) {
    fail(errors, `${path}.anchors`, "must be an array");
  } else {
    value.anchors.forEach((a, i) => {
      const r = validateExtractionAnchor(a, `${path}.anchors[${i}]`);
      errors.push(...r.errors);
    });
  }
  if (!isBoolean(value.truncated)) fail(errors, `${path}.truncated`, "must be boolean");
  if (!isNumber(value.pageCount) || value.pageCount < 0) fail(errors, `${path}.pageCount`, "must be a non-negative number");
  if (value.error !== undefined && !isString(value.error)) fail(errors, `${path}.error`, "must be string when present");
  return { ok: errors.length === 0, errors };
}

export function validateCitation(value, path = "Citation") {
  const errors = [];
  if (!isObject(value)) {
    fail(errors, path, "must be an object");
    return { ok: false, errors };
  }
  if (!isNonEmptyString(value.docId)) fail(errors, `${path}.docId`, "must be a non-empty string");
  if (!isNonEmptyString(value.anchorId)) fail(errors, `${path}.anchorId`, "must be a non-empty string");
  if (!isNonEmptyString(value.quote)) fail(errors, `${path}.quote`, "must be a non-empty string");
  return { ok: errors.length === 0, errors };
}

export function validateFinding(value, path = "Finding") {
  const errors = [];
  if (!isObject(value)) {
    fail(errors, path, "must be an object");
    return { ok: false, errors };
  }
  if (!isNonEmptyString(value.id)) fail(errors, `${path}.id`, "must be a non-empty string");
  if (!inEnum(value.category, FINDING_CATEGORIES)) fail(errors, `${path}.category`, "invalid category");
  if (!isNonEmptyString(value.title)) fail(errors, `${path}.title`, "must be a non-empty string");
  if (!isNonEmptyString(value.summary)) fail(errors, `${path}.summary`, "must be a non-empty string");
  if (!inEnum(value.severity, SEVERITIES)) fail(errors, `${path}.severity`, "invalid severity");
  if (!isNonEmptyString(value.severityReason)) fail(errors, `${path}.severityReason`, "must be a non-empty string");
  const c = validateCitation(value.citation, `${path}.citation`);
  errors.push(...c.errors);
  if (value.uncertain !== undefined && !isBoolean(value.uncertain)) fail(errors, `${path}.uncertain`, "must be boolean");
  return { ok: errors.length === 0, errors };
}

export function validateRecommendedAction(value, path = "RecommendedAction") {
  const errors = [];
  if (!isObject(value)) {
    fail(errors, path, "must be an object");
    return { ok: false, errors };
  }
  if (!isNonEmptyString(value.id)) fail(errors, `${path}.id`, "must be a non-empty string");
  if (!isNonEmptyString(value.title)) fail(errors, `${path}.title`, "must be a non-empty string");
  if (!isNonEmptyString(value.detail)) fail(errors, `${path}.detail`, "must be a non-empty string");
  if (!inEnum(value.kind, ACTION_KINDS)) fail(errors, `${path}.kind`, "invalid kind");
  if (!Array.isArray(value.relatedFindingIds) || !value.relatedFindingIds.every(isNonEmptyString)) {
    fail(errors, `${path}.relatedFindingIds`, "must be an array of non-empty strings");
  }
  return { ok: errors.length === 0, errors };
}

export function validateAnalysisResult(value, path = "AnalysisResult") {
  const errors = [];
  if (!isObject(value)) {
    fail(errors, path, "must be an object");
    return { ok: false, errors };
  }
  if (!isNumber(value.schemaVersion) || value.schemaVersion < 1) fail(errors, `${path}.schemaVersion`, "must be >= 1");
  if (!isNonEmptyString(value.promptVersion)) fail(errors, `${path}.promptVersion`, "must be a non-empty string");
  if (!isNonEmptyString(value.domain)) fail(errors, `${path}.domain`, "must be a non-empty string");
  if (!isIsoString(value.generatedAt)) fail(errors, `${path}.generatedAt`, "must be an ISO date string");
  if (!isNonEmptyString(value.provider)) fail(errors, `${path}.provider`, "must be a non-empty string");
  if (!isNonEmptyString(value.model)) fail(errors, `${path}.model`, "must be a non-empty string");
  if (!isNonEmptyString(value.overall)) fail(errors, `${path}.overall`, "must be a non-empty string");
  if (!Array.isArray(value.dataCollected)) fail(errors, `${path}.dataCollected`, "must be an array");
  else value.dataCollected.forEach((d, i) => {
    const p = `${path}.dataCollected[${i}]`;
    if (!isObject(d)) { fail(errors, p, "must be object"); return; }
    if (!isNonEmptyString(d.category)) fail(errors, `${p}.category`, "must be non-empty string");
    if (!Array.isArray(d.examples) || !d.examples.every(isString)) fail(errors, `${p}.examples`, "must be string array");
    if (d.citation !== undefined) errors.push(...validateCitation(d.citation, `${p}.citation`).errors);
  });
  for (const key of ["sharing", "retention", "findings"]) {
    if (!Array.isArray(value[key])) fail(errors, `${path}.${key}`, "must be an array");
    else value[key].forEach((f, i) => errors.push(...validateFinding(f, `${path}.${key}[${i}]`).errors));
  }
  if (!Array.isArray(value.rights)) fail(errors, `${path}.rights`, "must be an array");
  else value.rights.forEach((r, i) => {
    const p = `${path}.rights[${i}]`;
    if (!isObject(r)) { fail(errors, p, "must be object"); return; }
    if (!isNonEmptyString(r.name)) fail(errors, `${p}.name`, "must be non-empty string");
    if (!isBoolean(r.available)) fail(errors, `${p}.available`, "must be boolean");
    if (r.citation !== undefined) errors.push(...validateCitation(r.citation, `${p}.citation`).errors);
  });
  if (!Array.isArray(value.actions)) fail(errors, `${path}.actions`, "must be an array");
  else value.actions.forEach((a, i) => errors.push(...validateRecommendedAction(a, `${path}.actions[${i}]`).errors));
  if (!Array.isArray(value.sources)) fail(errors, `${path}.sources`, "must be an array");
  else value.sources.forEach((s, i) => {
    const p = `${path}.sources[${i}]`;
    if (!isObject(s)) { fail(errors, p, "must be object"); return; }
    if (!isNonEmptyString(s.docId)) fail(errors, `${p}.docId`, "must be non-empty string");
    if (!isNonEmptyString(s.url)) fail(errors, `${p}.url`, "must be non-empty string");
    if (!isNonEmptyString(s.type)) fail(errors, `${p}.type`, "must be non-empty string");
  });
  for (const key of ["partial", "insufficientEvidence", "truncated"]) {
    if (!isBoolean(value[key])) fail(errors, `${path}.${key}`, "must be boolean");
  }
  return { ok: errors.length === 0, errors };
}

export function validateAnalysisState(value, path = "AnalysisState") {
  const errors = [];
  if (!isObject(value)) { fail(errors, path, "must be an object"); return { ok: false, errors }; }
  if (!isNonEmptyString(value.runId)) fail(errors, `${path}.runId`, "must be a non-empty string");
  if (value.tabId !== undefined && (!isNumber(value.tabId) || value.tabId < 0)) fail(errors, `${path}.tabId`, "must be a non-negative number");
  if (!isNonEmptyString(value.domain)) fail(errors, `${path}.domain`, "must be a non-empty string");
  if (!inEnum(value.stage, RUN_STAGES)) fail(errors, `${path}.stage`, "invalid stage");
  if (!inEnum(value.status, RUN_STATUSES)) fail(errors, `${path}.status`, "invalid status");
  if (!isObject(value.progress)) fail(errors, `${path}.progress`, "must be an object");
  if (value.result !== undefined) errors.push(...validateAnalysisResult(value.result, `${path}.result`).errors);
  if (value.error !== undefined) {
    const e = value.error;
    if (!isObject(e)) fail(errors, `${path}.error`, "must be object");
    else {
      if (!isNonEmptyString(e.code)) fail(errors, `${path}.error.code`, "must be non-empty string");
      if (!isNonEmptyString(e.message)) fail(errors, `${path}.error.message`, "must be non-empty string");
      if (!isBoolean(e.recoverable)) fail(errors, `${path}.error.recoverable`, "must be boolean");
    }
  }
  if (!isIsoString(value.updatedAt)) fail(errors, `${path}.updatedAt`, "must be ISO date string");
  return { ok: errors.length === 0, errors };
}

export function validateCacheEntry(value, path = "CacheEntry") {
  const errors = [];
  if (!isObject(value)) { fail(errors, path, "must be an object"); return { ok: false, errors }; }
  if (!isNonEmptyString(value.key)) fail(errors, `${path}.key`, "must be a non-empty string");
  errors.push(...validateAnalysisResult(value.result, `${path}.result`).errors);
  if (!isIsoString(value.createdAt)) fail(errors, `${path}.createdAt`, "must be ISO date string");
  if (!isIsoString(value.expiresAt)) fail(errors, `${path}.expiresAt`, "must be ISO date string");
  if (!isNonEmptyString(value.configSignature)) fail(errors, `${path}.configSignature`, "must be a non-empty string");
  return { ok: errors.length === 0, errors };
}

export function assertValid(validator, value, label) {
  const result = validator(value, label);
  if (!result.ok) {
    const err = new Error(`Invalid ${label}: ${result.errors.join("; ")}`);
    err.errors = result.errors;
    throw err;
  }
  return value;
}

// ---- Mock factories for tests / fixtures ----

export function makeDocumentCandidate(overrides = {}) {
  return {
    url: "https://example.com/privacy",
    type: "privacy",
    confidence: 0.95,
    source: "page-link",
    title: "Privacy Policy",
    ...overrides,
  };
}

export function makeExtractionAnchor(overrides = {}) {
  return {
    anchorId: "doc-1:s0",
    section: "Data We Collect",
    start: 0,
    end: 42,
    text: "We collect information you provide to us.",
    ...overrides,
  };
}

export function makeExtractedDocument(overrides = {}) {
  return {
    docId: "doc-1",
    url: "https://example.com/privacy",
    type: "privacy",
    status: "extracted",
    title: "Privacy Policy",
    text: "Data We Collect\nWe collect information you provide to us.",
    anchors: [makeExtractionAnchor()],
    truncated: false,
    pageCount: 1,
    ...overrides,
  };
}

export function makeCitation(overrides = {}) {
  return { docId: "doc-1", anchorId: "doc-1:s0", quote: "We collect information you provide to us.", ...overrides };
}

export function makeFinding(overrides = {}) {
  return {
    id: "finding-1",
    category: "data-collected",
    title: "Collects account data",
    summary: "The policy states the service collects information you provide.",
    severity: "medium",
    severityReason: "Collects personal data but describes purpose.",
    citation: makeCitation(),
    uncertain: false,
    ...overrides,
  };
}

export function makeRecommendedAction(overrides = {}) {
  return {
    id: "action-1",
    title: "Review account settings",
    detail: "Check privacy settings in your account to limit sharing.",
    kind: "in-site-setting",
    relatedFindingIds: ["finding-1"],
    ...overrides,
  };
}

export function makeAnalysisResult(overrides = {}) {
  return {
    schemaVersion: 1,
    promptVersion: "v1",
    domain: "example.com",
    generatedAt: "2026-01-01T00:00:00.000Z",
    provider: "openai",
    model: "gpt-4o-mini",
    overall: "The service collects personal data and shares it for advertising.",
    dataCollected: [{ category: "Contact info", examples: ["email"], citation: makeCitation() }],
    sharing: [],
    retention: [],
    rights: [{ name: "Data deletion", available: true, citation: makeCitation() }],
    findings: [makeFinding()],
    actions: [makeRecommendedAction()],
    sources: [{ docId: "doc-1", url: "https://example.com/privacy", type: "privacy", title: "Privacy Policy" }],
    partial: false,
    insufficientEvidence: false,
    truncated: false,
    ...overrides,
  };
}

export function makeAnalysisState(overrides = {}) {
  return {
    runId: "run-1",
    tabId: 1,
    domain: "example.com",
    stage: "idle",
    status: "idle",
    progress: {},
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

export function makeCacheEntry(overrides = {}) {
  return {
    key: "example.com",
    result: makeAnalysisResult(),
    createdAt: "2026-01-01T00:00:00.000Z",
    expiresAt: "2026-01-08T00:00:00.000Z",
    configSignature: "openai|gpt-4o-mini|v1",
    ...overrides,
  };
}
