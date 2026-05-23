"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  ArrowLeft,
  Globe,
  ShieldCheck,
  Calendar,
  Server,
  FileText,
  MapPin,
} from "lucide-react";
import { DashboardLayout } from "../../dashboard-layout";
import { Topbar } from "@/components/layout/Topbar";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { PageSpinner } from "@/components/ui/Spinner";
import {
  ScanStatusBadge,
  ComplianceBadge,
  NbuBadge,
  ScoreBar,
} from "@/components/ui/Badge";
import { getScan } from "@/lib/api";
import { CATEGORY_LABELS } from "@/lib/types";

const POLL_INTERVAL = 3000;

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between py-2.5 border-b border-gray-50 last:border-0">
      <span className="text-sm text-gray-500 shrink-0 mr-4">{label}</span>
      <span className="text-sm text-gray-900 font-medium text-right break-all">
        {value ?? <span className="text-gray-300">—</span>}
      </span>
    </div>
  );
}

function BoolRow({ label, value }: { label: string; value: boolean | null | undefined }) {
  if (value === null || value === undefined) return <InfoRow label={label} value={null} />;
  return (
    <InfoRow
      label={label}
      value={
        <span className={value ? "text-green-600" : "text-red-600"}>
          {value ? "Yes" : "No"}
        </span>
      }
    />
  );
}

export default function ScanDetailPage() {
  const { id } = useParams<{ id: string }>();

  const { data: scan, isLoading } = useQuery({
    queryKey: ["scan", id],
    queryFn: () => getScan(id),
    refetchInterval: (query) => {
      const status = query.state.data?.scan_status;
      if (status === "QUEUED" || status === "RUNNING") return POLL_INTERVAL;
      return false;
    },
  });

  if (isLoading) {
    return (
      <DashboardLayout>
        <PageSpinner />
      </DashboardLayout>
    );
  }

  if (!scan) {
    return (
      <DashboardLayout>
        <CardBody>
          <p className="text-gray-500">Scan not found.</p>
        </CardBody>
      </DashboardLayout>
    );
  }

  const cr = scan.classification_result;
  const isActive = scan.scan_status === "QUEUED" || scan.scan_status === "RUNNING";

  return (
    <DashboardLayout>
      <Topbar title="Scan Result" />
      <div className="p-6 space-y-5">
        <Link
          href={`/merchants/${scan.merchant_id}`}
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to merchant
        </Link>

        {/* Status banner */}
        <Card>
          <CardBody className="flex flex-wrap items-center gap-4">
            <ScanStatusBadge status={scan.scan_status} />
            {isActive && (
              <span className="text-sm text-gray-500 animate-pulse">
                Scan in progress — auto-refreshing…
              </span>
            )}
            {scan.scan_status === "FAILED" && scan.failure_reason && (
              <span className="text-sm text-red-600">{scan.failure_reason}</span>
            )}
            {scan.scan_status === "UNVERIFIABLE" && (
              <span className="text-sm text-yellow-700">
                Site could not be crawled — manual review required.
                {scan.failure_reason && ` Reason: ${scan.failure_reason}`}
              </span>
            )}
            <span className="ml-auto text-xs text-gray-400 font-mono">{scan.id}</span>
          </CardBody>
        </Card>

        {/* ── Compliance Verdict ─────────────────────────────────────────── */}
        {cr && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-blue-600" />
                <h2 className="font-semibold text-gray-900">Compliance Verdict</h2>
              </div>
            </CardHeader>
            <CardBody>
              {/* Three scheme badges */}
              <div className="flex flex-wrap gap-6 justify-around py-2 mb-6 bg-gray-50 rounded-lg px-4">
                <ComplianceBadge status={cr.visa_status} label="VISA §5.8.1" />
                <ComplianceBadge status={cr.mastercard_status} label="Mastercard BRAM" />
                <NbuBadge status={cr.nbu_status} />
              </div>

              {/* MCC analysis */}
              <div className="bg-gray-50 rounded-lg px-4 py-3 mb-6">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                  MCC Analysis
                </p>
                <div className="flex gap-8">
                  <div>
                    <span className="text-xs text-gray-400">Detected MCC</span>
                    <div className="font-mono font-semibold text-gray-900 mt-0.5">
                      {cr.detected_mcc ?? <span className="text-gray-300 font-sans font-normal">not detected</span>}
                    </div>
                  </div>
                  <div>
                    <span className="text-xs text-gray-400">Confidence</span>
                    <div className="font-semibold text-gray-900 mt-0.5">
                      {cr.mcc_confidence != null ? `${cr.mcc_confidence}%` : <span className="text-gray-300">—</span>}
                    </div>
                  </div>
                </div>
              </div>

              {/* Category scores */}
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">
                Risk Category Scores
              </p>
              <div className="space-y-2">
                {Object.entries(cr.category_scores)
                  .sort(([, a], [, b]) => b - a)
                  .map(([key, score]) => (
                    <div key={key} className="grid grid-cols-[180px_1fr] items-center gap-3">
                      <span className="text-sm text-gray-600 truncate">
                        {CATEGORY_LABELS[key] ?? key}
                      </span>
                      <ScoreBar score={score} />
                    </div>
                  ))}
              </div>
              <p className="text-xs text-gray-400 mt-2">
                Score bands: 0–20 CLEAR · 21–75 REVIEW · 76–100 PROHIBITED
              </p>

              {/* AI summary */}
              {cr.summary && (
                <div className="mt-5 bg-blue-50 border border-blue-100 rounded-lg px-4 py-3">
                  <p className="text-xs font-medium text-blue-600 uppercase tracking-wide mb-1">
                    AI Summary
                  </p>
                  <p className="text-sm text-gray-700 leading-relaxed">{cr.summary}</p>
                </div>
              )}
            </CardBody>
          </Card>
        )}

        {/* ── Network & SSL ──────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-gray-400" />
                <h2 className="font-semibold text-gray-900">Network &amp; SSL</h2>
              </div>
            </CardHeader>
            <CardBody>
              <InfoRow
                label="Final URL"
                value={
                  scan.final_url ? (
                    <a
                      href={scan.final_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline font-mono text-xs"
                    >
                      {scan.final_url}
                    </a>
                  ) : null
                }
              />
              <InfoRow
                label="HTTP Status"
                value={
                  scan.http_status_code != null ? (
                    <span className={
                      scan.http_status_code < 300 ? "text-green-600" :
                      scan.http_status_code < 400 ? "text-yellow-600" : "text-red-600"
                    }>
                      {scan.http_status_code}
                    </span>
                  ) : null
                }
              />
              <BoolRow label="SSL Valid" value={scan.ssl_valid} />
              <InfoRow
                label="SSL Expiry"
                value={scan.ssl_expiry_date ? new Date(scan.ssl_expiry_date).toLocaleDateString() : null}
              />
              <InfoRow label="IP Address" value={
                scan.ip_address ? <span className="font-mono text-xs">{scan.ip_address}</span> : null
              } />
              <InfoRow label="Hosting Country" value={scan.hosting_country} />
              <InfoRow label="Crawler Method" value={scan.crawler_method} />
            </CardBody>
          </Card>

          {/* ── Domain & Content ─────────────────────────────────────────── */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Server className="h-4 w-4 text-gray-400" />
                <h2 className="font-semibold text-gray-900">Domain &amp; Content</h2>
              </div>
            </CardHeader>
            <CardBody>
              <InfoRow
                label="Domain Age"
                value={
                  scan.domain_age_days != null ? (
                    <span className={scan.domain_age_days < 90 ? "text-red-600" : scan.domain_age_days < 365 ? "text-yellow-600" : undefined}>
                      {scan.domain_age_days} days
                      {scan.domain_age_days < 90 && " ⚠ Very new"}
                      {scan.domain_age_days >= 90 && scan.domain_age_days < 365 && " ⚠ Under 1 year"}
                    </span>
                  ) : null
                }
              />
              <InfoRow
                label="Detected Languages"
                value={scan.detected_languages?.join(", ") ?? null}
              />
              <InfoRow
                label="Tokens Extracted"
                value={
                  scan.tokens_extracted != null ? (
                    <span className={scan.tokens_extracted < 50 ? "text-red-600" : undefined}>
                      {scan.tokens_extracted}
                      {scan.tokens_extracted < 50 && " ⚠ Very little content"}
                    </span>
                  ) : null
                }
              />
            </CardBody>
          </Card>
        </div>

        {/* ── Geo-blocking (Phase 2) ──────────────────────────────────────── */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-gray-400" />
              <h2 className="font-semibold text-gray-900">Geo-Blocking Detection</h2>
              <span className="ml-2 text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">Phase 2</span>
            </div>
          </CardHeader>
          <CardBody>
            <BoolRow label="Accessible from Ukraine (UA proxy)" value={scan.accessible_ua} />
            <BoolRow label="Accessible from EU (EU proxy)" value={scan.accessible_eu} />
            <BoolRow label="Content differs by geography" value={scan.content_differs_by_geo} />
          </CardBody>
        </Card>

        {/* ── WHOIS Data ─────────────────────────────────────────────────── */}
        {scan.whois_data && Object.keys(scan.whois_data).length > 0 && (
          <Card>
            <CardHeader>
              <h2 className="font-semibold text-gray-900">WHOIS Data</h2>
            </CardHeader>
            <CardBody>
              {Object.entries(scan.whois_data)
                .filter(([, v]) => v !== null && v !== undefined && v !== "")
                .map(([key, value]) => (
                  <InfoRow
                    key={key}
                    label={key.replace(/_/g, " ")}
                    value={
                      <span className="font-mono text-xs break-all">
                        {Array.isArray(value)
                          ? value.join(", ")
                          : String(value)}
                      </span>
                    }
                  />
                ))}
            </CardBody>
          </Card>
        )}

        {/* ── Extracted Text ─────────────────────────────────────────────── */}
        {scan.raw_text_extracted && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-gray-400" />
                <h2 className="font-semibold text-gray-900">Extracted Page Content</h2>
                <span className="ml-auto text-xs text-gray-400">
                  sent to classifier
                </span>
              </div>
            </CardHeader>
            <CardBody>
              <pre className="text-xs text-gray-600 whitespace-pre-wrap font-mono bg-gray-50 rounded-lg p-4 max-h-64 overflow-y-auto leading-relaxed">
                {scan.raw_text_extracted}
              </pre>
            </CardBody>
          </Card>
        )}

        {/* ── Timeline ───────────────────────────────────────────────────── */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-400" />
              <h2 className="font-semibold text-gray-900">Timeline</h2>
            </div>
          </CardHeader>
          <CardBody>
            <InfoRow label="Queued" value={new Date(scan.created_at).toLocaleString()} />
            <InfoRow
              label="Started"
              value={scan.scan_started_at ? new Date(scan.scan_started_at).toLocaleString() : null}
            />
            <InfoRow
              label="Completed"
              value={scan.scan_completed_at ? new Date(scan.scan_completed_at).toLocaleString() : null}
            />
            {scan.scan_started_at && scan.scan_completed_at && (
              <InfoRow
                label="Duration"
                value={`${Math.round(
                  (new Date(scan.scan_completed_at).getTime() -
                    new Date(scan.scan_started_at).getTime()) / 1000
                )} seconds`}
              />
            )}
          </CardBody>
        </Card>
      </div>
    </DashboardLayout>
  );
}
