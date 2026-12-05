/**
 * Prompt/version constants and the analysis JSON schema description.
 * PROMPT_VERSION is part of the cache config signature (design.md D7/D8).
 */

export const PROMPT_VERSION = "v1";
export const SCHEMA_VERSION = 1;

export const ANALYSIS_JSON_SCHEMA = {
  type: "object",
  required: [
    "schemaVersion",
    "promptVersion",
    "domain",
    "generatedAt",
    "provider",
    "model",
    "overall",
    "dataCollected",
    "sharing",
    "retention",
    "rights",
    "findings",
    "actions",
    "sources",
    "partial",
    "insufficientEvidence",
    "truncated",
  ],
};

export function buildAnalysisPrompt({ domain, documents, allowedAnchorIds }) {
  // Skeleton for Track C; real prompt built in 4.4.
  return {
    system:
      "You are a privacy-policy analyst. Return only JSON matching the required schema. " +
      "Every finding must cite an allowed anchorId and include a quote from that anchor. " +
      "Do not give legal advice; be factual and cite evidence.",
    user: JSON.stringify({
      task: "Analyze these legal documents and return a structured privacy digest.",
      domain,
      promptVersion: PROMPT_VERSION,
      schemaVersion: SCHEMA_VERSION,
      allowedAnchorIds,
      documents: (documents || []).map((d) => ({
        docId: d.docId,
        url: d.url,
        type: d.type,
        title: d.title,
        anchors: (d.anchors || []).map((a) => ({
          anchorId: a.anchorId,
          section: a.section,
          text: a.text,
        })),
      })),
      requirements: [
        "Return JSON only.",
        "Include dataCollected, sharing, retention, rights, notable findings, and recommended actions.",
        "Rank findings high/medium/low with a severityReason.",
        "Use only allowedAnchorIds for citations.",
        "If evidence is insufficient, set insufficientEvidence true and explain in overall.",
      ],
    }),
  };
}
