import { MerchantStatus, RiskLevel, ScanStatus, ComplianceStatus, NbuStatus } from "@/lib/types";

const base = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold";

// ── Merchant status ───────────────────────────────────────────────────────────

const MERCHANT_STATUS_STYLES: Record<MerchantStatus, string> = {
  PENDING: "bg-gray-100 text-gray-700",
  ACTIVE: "bg-blue-100 text-blue-700",
  UNDER_REVIEW: "bg-yellow-100 text-yellow-700",
  APPROVED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  SUSPENDED: "bg-gray-200 text-gray-500",
};

export function MerchantStatusBadge({ status }: { status: MerchantStatus }) {
  return (
    <span className={`${base} ${MERCHANT_STATUS_STYLES[status]}`}>
      {status.replace("_", " ")}
    </span>
  );
}

// ── Risk level ────────────────────────────────────────────────────────────────

const RISK_STYLES: Record<RiskLevel, string> = {
  UNKNOWN: "bg-gray-100 text-gray-600",
  LOW: "bg-green-100 text-green-700",
  MEDIUM: "bg-yellow-100 text-yellow-700",
  HIGH: "bg-orange-100 text-orange-700",
  PROHIBITED: "bg-red-100 text-red-700",
};

export function RiskBadge({ level }: { level: RiskLevel }) {
  return (
    <span className={`${base} ${RISK_STYLES[level]}`}>{level}</span>
  );
}

// ── Scan status ───────────────────────────────────────────────────────────────

const SCAN_STYLES: Record<ScanStatus, string> = {
  QUEUED: "bg-gray-100 text-gray-600",
  RUNNING: "bg-blue-100 text-blue-600",
  COMPLETED: "bg-green-100 text-green-700",
  FAILED: "bg-red-100 text-red-700",
  UNVERIFIABLE: "bg-yellow-100 text-yellow-700",
};

export function ScanStatusBadge({ status }: { status: ScanStatus }) {
  return (
    <span className={`${base} ${SCAN_STYLES[status]}`}>
      {status}
    </span>
  );
}

// ── Compliance status ─────────────────────────────────────────────────────────

const COMPLIANCE_STYLES: Record<ComplianceStatus, string> = {
  CLEAR: "bg-green-100 text-green-700",
  REVIEW: "bg-yellow-100 text-yellow-700",
  PROHIBITED: "bg-red-100 text-red-700",
};

export function ComplianceBadge({ status, label }: { status: ComplianceStatus; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-xs text-gray-500 font-medium">{label}</span>
      <span className={`${base} ${COMPLIANCE_STYLES[status]}`}>{status}</span>
    </div>
  );
}

// ── NBU status ────────────────────────────────────────────────────────────────

const NBU_STYLES: Record<NbuStatus, string> = {
  CLEAR: "bg-green-100 text-green-700",
  REVIEW: "bg-yellow-100 text-yellow-700",
  NON_COMPLIANT: "bg-red-100 text-red-700",
};

export function NbuBadge({ status }: { status: NbuStatus }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-xs text-gray-500 font-medium">NBU</span>
      <span className={`${base} ${NBU_STYLES[status]}`}>
        {status.replace("_", " ")}
      </span>
    </div>
  );
}

// ── Score bar ─────────────────────────────────────────────────────────────────

export function ScoreBar({ score }: { score: number }) {
  const color =
    score <= 20
      ? "bg-green-500"
      : score <= 75
      ? "bg-yellow-500"
      : "bg-red-500";

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-gray-100 rounded-full h-2">
        <div
          className={`h-2 rounded-full ${color}`}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className="text-xs font-mono w-6 text-right text-gray-600">{score}</span>
    </div>
  );
}
