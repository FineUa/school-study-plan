"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { ExternalLink, ScanLine, Trash2, ArrowLeft, CheckCircle, XCircle, AlertTriangle, HelpCircle } from "lucide-react";
import { DashboardLayout } from "../../dashboard-layout";
import { Topbar } from "@/components/layout/Topbar";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { PageSpinner, Spinner } from "@/components/ui/Spinner";
import { MerchantStatusBadge, RiskBadge, ScanStatusBadge } from "@/components/ui/Badge";
import { getMerchant, createScan, deleteMerchant, listMerchantScans, createDecision, listDecisions } from "@/lib/api";
import { DecisionType, Scan, Decision } from "@/lib/types";

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between py-2.5 border-b border-gray-50 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm text-gray-900 font-medium text-right max-w-xs truncate">
        {value ?? <span className="text-gray-300">—</span>}
      </span>
    </div>
  );
}

const DECISION_CONFIG: Record<DecisionType, { label: string; icon: React.ElementType; color: string; bg: string }> = {
  APPROVED:   { label: "Approve",    icon: CheckCircle,    color: "text-green-700",  bg: "bg-green-50 border-green-200 hover:bg-green-100" },
  REJECTED:   { label: "Reject",     icon: XCircle,        color: "text-red-700",    bg: "bg-red-50 border-red-200 hover:bg-red-100" },
  ESCALATED:  { label: "Escalate",   icon: AlertTriangle,  color: "text-orange-700", bg: "bg-orange-50 border-orange-200 hover:bg-orange-100" },
  NEEDS_INFO: { label: "Needs Info", icon: HelpCircle,     color: "text-blue-700",   bg: "bg-blue-50 border-blue-200 hover:bg-blue-100" },
};

const DECISION_STATUS_COLORS: Record<DecisionType, string> = {
  APPROVED:   "bg-green-100 text-green-700",
  REJECTED:   "bg-red-100 text-red-700",
  ESCALATED:  "bg-orange-100 text-orange-700",
  NEEDS_INFO: "bg-blue-100 text-blue-700",
};

export default function MerchantDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [decisionType, setDecisionType] = useState<DecisionType | null>(null);
  const [notes, setNotes] = useState("");
  const [selectedScanId, setSelectedScanId] = useState<string | null>(null);

  const { data: merchant, isLoading } = useQuery({
    queryKey: ["merchant", id],
    queryFn: () => getMerchant(id),
  });

  const { data: scans = [] } = useQuery({
    queryKey: ["merchant-scans", id],
    queryFn: () => listMerchantScans(id),
    enabled: !!merchant,
  });

  const { data: decisions = [] } = useQuery({
    queryKey: ["merchant-decisions", id],
    queryFn: () => listDecisions(id),
    enabled: !!merchant,
  });

  const scanMutation = useMutation({
    mutationFn: () => createScan({ merchant_id: id }),
    onSuccess: (scan) => {
      queryClient.invalidateQueries({ queryKey: ["merchant-scans", id] });
      router.push(`/scans/${scan.id}`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteMerchant(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["merchants"] });
      router.push("/merchants");
    },
  });

  const decisionMutation = useMutation({
    mutationFn: (type: DecisionType) =>
      createDecision(id, {
        decision_type: type,
        notes: notes.trim() || undefined,
        scan_id: selectedScanId || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["merchant", id] });
      queryClient.invalidateQueries({ queryKey: ["merchant-decisions", id] });
      queryClient.invalidateQueries({ queryKey: ["merchants"] });
      setDecisionType(null);
      setNotes("");
    },
  });

  if (isLoading) {
    return <DashboardLayout><PageSpinner /></DashboardLayout>;
  }

  if (!merchant) {
    return <DashboardLayout><CardBody><p className="text-gray-500">Merchant not found.</p></CardBody></DashboardLayout>;
  }

  return (
    <DashboardLayout>
      <Topbar
        title={merchant.name}
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => scanMutation.mutate()}
              disabled={scanMutation.isPending}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {scanMutation.isPending ? <Spinner size="sm" /> : <ScanLine className="h-4 w-4" />}
              Run Scan
            </button>
            <button
              onClick={() => setConfirmDelete(true)}
              className="flex items-center gap-1.5 px-3 py-2 border border-red-300 text-red-600 text-sm font-medium rounded-md hover:bg-red-50 transition-colors"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        }
      />

      <div className="p-6 space-y-5">
        <Link href="/merchants" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to merchants
        </Link>

        {/* Delete confirmation */}
        {confirmDelete && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-5 py-4 flex items-center justify-between">
            <p className="text-sm text-red-700">
              Suspend <strong>{merchant.name}</strong>? Status will be set to SUSPENDED.
            </p>
            <div className="flex gap-2">
              <button onClick={() => deleteMutation.mutate()} disabled={deleteMutation.isPending}
                className="px-3 py-1.5 bg-red-600 text-white text-sm rounded-md hover:bg-red-700 disabled:opacity-50">
                {deleteMutation.isPending ? "Suspending…" : "Confirm"}
              </button>
              <button onClick={() => setConfirmDelete(false)}
                className="px-3 py-1.5 border border-gray-300 text-gray-600 text-sm rounded-md hover:bg-gray-50">
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Merchant info */}
          <div className="lg:col-span-2 space-y-5">
            <Card>
              <CardHeader><h2 className="font-semibold text-gray-900">Merchant Information</h2></CardHeader>
              <CardBody>
                <InfoRow label="Name" value={merchant.name} />
                <InfoRow label="Website" value={
                  <a href={merchant.url} target="_blank" rel="noopener noreferrer"
                    className="text-blue-600 hover:underline inline-flex items-center gap-1">
                    {merchant.url}<ExternalLink className="h-3 w-3" />
                  </a>
                } />
                <InfoRow label="Domain" value={<span className="font-mono">{merchant.domain}</span>} />
                <InfoRow label="Claimed MCC" value={merchant.mcc_claimed} />
                <InfoRow label="Detected MCC" value={
                  merchant.mcc_detected ? (
                    <span className={merchant.mcc_detected !== merchant.mcc_claimed ? "text-orange-600" : undefined}>
                      {merchant.mcc_detected}
                      {merchant.mcc_detected !== merchant.mcc_claimed && <span className="ml-1 text-xs">(mismatch)</span>}
                    </span>
                  ) : null
                } />
                <InfoRow label="Added" value={new Date(merchant.created_at).toLocaleString()} />
              </CardBody>
            </Card>

            {/* ── Decision Panel ─────────────────────────────────────────── */}
            {(merchant.status === "UNDER_REVIEW" || merchant.status === "PENDING") && (
              <Card>
                <CardHeader>
                  <h2 className="font-semibold text-gray-900">Record Decision</h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Review the scan results and record your compliance verdict.
                  </p>
                </CardHeader>
                <CardBody className="space-y-4">
                  {/* Decision buttons */}
                  <div className="grid grid-cols-2 gap-2">
                    {(Object.entries(DECISION_CONFIG) as [DecisionType, typeof DECISION_CONFIG[DecisionType]][]).map(([type, cfg]) => {
                      const Icon = cfg.icon;
                      const selected = decisionType === type;
                      return (
                        <button
                          key={type}
                          onClick={() => setDecisionType(selected ? null : type)}
                          className={`flex items-center gap-2 px-4 py-3 rounded-lg border text-sm font-medium transition-colors ${cfg.bg} ${cfg.color} ${selected ? "ring-2 ring-offset-1 ring-current" : ""}`}
                        >
                          <Icon className="h-4 w-4" />
                          {cfg.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Notes + scan selector */}
                  {decisionType && (
                    <div className="space-y-3 pt-1">
                      {scans.length > 0 && (
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">
                            Based on scan (optional)
                          </label>
                          <select
                            value={selectedScanId ?? ""}
                            onChange={(e) => setSelectedScanId(e.target.value || null)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">— select scan —</option>
                            {scans.filter(s => s.scan_status === "COMPLETED").map((s) => (
                              <option key={s.id} value={s.id}>
                                {new Date(s.created_at).toLocaleString()} — {s.scan_status}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Notes (optional)
                        </label>
                        <textarea
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          rows={3}
                          placeholder="Add compliance notes, references to regulations, or reasons for this decision…"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        />
                      </div>
                      <button
                        onClick={() => decisionMutation.mutate(decisionType)}
                        disabled={decisionMutation.isPending}
                        className={`w-full py-2.5 px-4 rounded-md text-sm font-semibold transition-colors disabled:opacity-50 ${DECISION_CONFIG[decisionType].bg} ${DECISION_CONFIG[decisionType].color} border`}
                      >
                        {decisionMutation.isPending
                          ? "Saving…"
                          : `Confirm: ${DECISION_CONFIG[decisionType].label}`}
                      </button>
                    </div>
                  )}
                </CardBody>
              </Card>
            )}

            {/* ── Scan History ───────────────────────────────────────────── */}
            <Card>
              <CardHeader className="flex items-center justify-between">
                <h2 className="font-semibold text-gray-900">Scan History</h2>
                <span className="text-xs text-gray-400">{scans.length} scan{scans.length !== 1 ? "s" : ""}</span>
              </CardHeader>
              {scans.length === 0 ? (
                <CardBody>
                  <p className="text-sm text-gray-400 text-center py-4">
                    No scans yet. Click <strong>Run Scan</strong> to start.
                  </p>
                </CardBody>
              ) : (
                <div className="divide-y divide-gray-50">
                  {scans.map((s: Scan) => (
                    <Link key={s.id} href={`/scans/${s.id}`}
                      className="flex items-center justify-between px-6 py-3 hover:bg-gray-50 transition-colors">
                      <div>
                        <div className="text-sm font-mono text-gray-500 text-xs">{s.id.slice(0, 8)}…</div>
                        <div className="text-xs text-gray-400">{new Date(s.created_at).toLocaleString()}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        {s.http_status_code && (
                          <span className={`text-xs font-mono ${s.http_status_code < 400 ? "text-green-600" : "text-red-600"}`}>
                            HTTP {s.http_status_code}
                          </span>
                        )}
                        <ScanStatusBadge status={s.scan_status} />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </Card>

            {/* ── Decision History ───────────────────────────────────────── */}
            {decisions.length > 0 && (
              <Card>
                <CardHeader>
                  <h2 className="font-semibold text-gray-900">Decision History</h2>
                </CardHeader>
                <div className="divide-y divide-gray-50">
                  {decisions.map((d: Decision) => (
                    <div key={d.id} className="px-6 py-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${DECISION_STATUS_COLORS[d.decision_type]}`}>
                          {d.decision_type}
                        </span>
                        <span className="text-xs text-gray-400">
                          {new Date(d.decided_at).toLocaleString()}
                        </span>
                      </div>
                      {d.notes && (
                        <p className="text-sm text-gray-600 mt-1">{d.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* Status sidebar */}
          <div className="space-y-5">
            <Card>
              <CardHeader><h2 className="font-semibold text-gray-900">Compliance State</h2></CardHeader>
              <CardBody className="space-y-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1.5">Status</p>
                  <MerchantStatusBadge status={merchant.status} />
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1.5">Risk Level</p>
                  <RiskBadge level={merchant.risk_level} />
                </div>
                {merchant.latest_decision && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1.5">Latest Decision</p>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${DECISION_STATUS_COLORS[merchant.latest_decision.decision_type]}`}>
                      {merchant.latest_decision.decision_type}
                    </span>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(merchant.latest_decision.decided_at).toLocaleString()}
                    </p>
                  </div>
                )}
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
