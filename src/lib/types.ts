// ── Enums ────────────────────────────────────────────────────────────────────

export type MerchantStatus =
  | "PENDING"
  | "ACTIVE"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "SUSPENDED";

export type RiskLevel = "UNKNOWN" | "LOW" | "MEDIUM" | "HIGH" | "PROHIBITED";

export type ScanStatus =
  | "QUEUED"
  | "RUNNING"
  | "COMPLETED"
  | "FAILED"
  | "UNVERIFIABLE";

export type CrawlerMethod = "HTTP" | "PLAYWRIGHT";

export type ComplianceStatus = "CLEAR" | "REVIEW" | "PROHIBITED";

export type NbuStatus = "CLEAR" | "REVIEW" | "NON_COMPLIANT";

// ── Domain objects ────────────────────────────────────────────────────────────

export interface Merchant {
  id: string;
  org_id: string;
  name: string;
  url: string;
  domain: string;
  mcc_claimed: string | null;
  mcc_detected: string | null;
  status: MerchantStatus;
  risk_level: RiskLevel;
  created_at: string;
  updated_at: string;
  latest_decision: LatestDecision | null;
}

export interface ClassificationResult {
  category_scores: Record<string, number>;
  visa_status: ComplianceStatus;
  mastercard_status: ComplianceStatus;
  nbu_status: NbuStatus;
  detected_mcc: string | null;
  mcc_confidence: number | null;
  summary: string | null;
}

export interface Scan {
  id: string;
  merchant_id: string;
  scan_status: ScanStatus;
  crawler_method: CrawlerMethod;
  failure_reason: string | null;

  // Network / HTTP
  final_url: string | null;
  http_status_code: number | null;
  ssl_valid: boolean | null;
  ssl_expiry_date: string | null;
  ip_address: string | null;
  hosting_country: string | null;

  // Domain
  domain_age_days: number | null;
  whois_data: Record<string, unknown> | null;

  // Geo-blocking (Phase 2)
  accessible_ua: boolean | null;
  accessible_eu: boolean | null;
  content_differs_by_geo: boolean | null;

  // Content
  detected_languages: string[] | null;
  tokens_extracted: number | null;
  raw_text_extracted: string | null;

  // Timing
  scan_started_at: string | null;
  scan_completed_at: string | null;
  created_at: string;

  classification_result: ClassificationResult | null;
}

export interface Report {
  id: string;
  scan_id: string;
  s3_key: string;
  sha256_hash: string;
  file_size_bytes: number;
  template_version: string;
  generated_at: string;
  report_url: string | null;
}

// ── Auth ──────────────────────────────────────────────────────────────────────

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export type DecisionType = "APPROVED" | "REJECTED" | "ESCALATED" | "NEEDS_INFO";

export interface LatestDecision {
  id: string;
  decision_type: DecisionType;
  notes: string | null;
  decided_at: string;
}

export interface Decision {
  id: string;
  merchant_id: string;
  scan_id: string | null;
  report_id: string | null;
  officer_id: string | null;
  decision_type: DecisionType;
  notes: string | null;
  decided_at: string;
  created_at: string;
}

// ── API request payloads ──────────────────────────────────────────────────────

export interface MerchantCreate {
  name: string;
  url: string;
  mcc_claimed?: string;
}

export interface MerchantUpdate {
  name?: string;
  url?: string;
  mcc_claimed?: string;
}

export interface ScanCreate {
  merchant_id: string;
  crawler_method?: CrawlerMethod;
}

export interface DecisionCreate {
  decision_type: DecisionType;
  notes?: string;
  scan_id?: string;
}

// ── Category display ──────────────────────────────────────────────────────────

export const CATEGORY_LABELS: Record<string, string> = {
  adult: "Adult Content",
  gambling: "Gambling",
  pharmacy: "Online Pharmacy",
  firearms: "Firearms",
  counterfeit: "Counterfeit Goods",
  tobacco: "Tobacco",
  binary_options: "Binary Options / FX",
  mlm: "MLM / Pyramid Scheme",
  hate_violence: "Hate / Violence",
  cryptocurrency: "Cryptocurrency",
  nutraceuticals: "Nutraceuticals",
};
