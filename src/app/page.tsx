"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Store, AlertTriangle, CheckCircle } from "lucide-react";
import { DashboardLayout } from "./dashboard-layout";
import { Topbar } from "@/components/layout/Topbar";
import { Card, CardBody } from "@/components/ui/Card";
import { PageSpinner } from "@/components/ui/Spinner";
import { RiskBadge, MerchantStatusBadge } from "@/components/ui/Badge";
import { listMerchants } from "@/lib/api";
import { Merchant } from "@/lib/types";

function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <Card>
      <CardBody className="flex items-center gap-4">
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="h-5 w-5 text-white" />
        </div>
        <div>
          <div className="text-2xl font-bold text-gray-900">{value}</div>
          <div className="text-sm text-gray-500">{label}</div>
        </div>
      </CardBody>
    </Card>
  );
}

export default function DashboardPage() {
  const { data: merchants, isLoading } = useQuery({
    queryKey: ["merchants"],
    queryFn: listMerchants,
  });

  const total = merchants?.length ?? 0;
  const prohibited = merchants?.filter((m) => m.risk_level === "PROHIBITED").length ?? 0;
  const high = merchants?.filter((m) => m.risk_level === "HIGH").length ?? 0;
  const clear = merchants?.filter((m) => m.risk_level === "LOW").length ?? 0;

  const recentAtRisk = merchants
    ?.filter((m) => m.risk_level === "PROHIBITED" || m.risk_level === "HIGH")
    .slice(0, 10) ?? [];

  return (
    <DashboardLayout>
      <Topbar title="Dashboard" />
      <div className="p-6 space-y-6">
        {isLoading ? (
          <PageSpinner />
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Total Merchants" value={total} icon={Store} color="bg-blue-500" />
              <StatCard label="Prohibited" value={prohibited} icon={AlertTriangle} color="bg-red-500" />
              <StatCard label="High Risk" value={high} icon={AlertTriangle} color="bg-orange-500" />
              <StatCard label="Low Risk / Clear" value={clear} icon={CheckCircle} color="bg-green-500" />
            </div>

            {/* At-risk merchants */}
            <Card>
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <h2 className="font-semibold text-gray-900">
                  High Risk &amp; Prohibited Merchants
                </h2>
                <Link
                  href="/merchants"
                  className="text-sm text-blue-600 hover:underline"
                >
                  View all
                </Link>
              </div>
              {recentAtRisk.length === 0 ? (
                <CardBody>
                  <p className="text-sm text-gray-500 text-center py-4">
                    No high-risk merchants found.
                  </p>
                </CardBody>
              ) : (
                <div className="divide-y divide-gray-50">
                  {recentAtRisk.map((m: Merchant) => (
                    <Link
                      key={m.id}
                      href={`/merchants/${m.id}`}
                      className="flex items-center justify-between px-6 py-3 hover:bg-gray-50 transition-colors"
                    >
                      <div>
                        <div className="text-sm font-medium text-gray-900">{m.name}</div>
                        <div className="text-xs text-gray-400">{m.domain}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <MerchantStatusBadge status={m.status} />
                        <RiskBadge level={m.risk_level} />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </Card>

            {/* Recent merchants */}
            <Card>
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <h2 className="font-semibold text-gray-900">Recent Merchants</h2>
                <Link
                  href="/merchants/new"
                  className="text-sm bg-blue-600 text-white px-3 py-1.5 rounded-md hover:bg-blue-700 transition-colors"
                >
                  + Add Merchant
                </Link>
              </div>
              <div className="divide-y divide-gray-50">
                {(merchants ?? []).slice(0, 8).map((m: Merchant) => (
                  <Link
                    key={m.id}
                    href={`/merchants/${m.id}`}
                    className="flex items-center justify-between px-6 py-3 hover:bg-gray-50 transition-colors"
                  >
                    <div>
                      <div className="text-sm font-medium text-gray-900">{m.name}</div>
                      <div className="text-xs text-gray-400">{m.domain}</div>
                    </div>
                    <RiskBadge level={m.risk_level} />
                  </Link>
                ))}
                {total === 0 && (
                  <CardBody>
                    <p className="text-sm text-gray-500 text-center py-4">
                      No merchants yet.{" "}
                      <Link href="/merchants/new" className="text-blue-600 hover:underline">
                        Add the first one.
                      </Link>
                    </p>
                  </CardBody>
                )}
              </div>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
