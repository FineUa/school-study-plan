"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Search } from "lucide-react";
import { DashboardLayout } from "../dashboard-layout";
import { Topbar } from "@/components/layout/Topbar";
import { Card } from "@/components/ui/Card";
import { PageSpinner } from "@/components/ui/Spinner";
import { MerchantStatusBadge, RiskBadge } from "@/components/ui/Badge";
import { listMerchants } from "@/lib/api";
import { Merchant } from "@/lib/types";

export default function MerchantsPage() {
  const [search, setSearch] = useState("");

  const { data: merchants, isLoading } = useQuery({
    queryKey: ["merchants"],
    queryFn: listMerchants,
  });

  const filtered = (merchants ?? []).filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.domain.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <Topbar
        title="Merchants"
        actions={
          <Link
            href="/merchants/new"
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors"
          >
            + Add Merchant
          </Link>
        }
      />

      <div className="p-6 space-y-4">
        {/* Search */}
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or domain…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {isLoading ? (
          <PageSpinner />
        ) : (
          <Card>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left text-xs text-gray-500 uppercase tracking-wide">
                  <th className="px-6 py-3 font-medium">Merchant</th>
                  <th className="px-6 py-3 font-medium">Domain</th>
                  <th className="px-6 py-3 font-medium">MCC</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Risk</th>
                  <th className="px-6 py-3 font-medium">Added</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-gray-400">
                      {search ? "No merchants match your search." : "No merchants yet."}
                    </td>
                  </tr>
                ) : (
                  filtered.map((m: Merchant) => (
                    <tr key={m.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-3">
                        <Link
                          href={`/merchants/${m.id}`}
                          className="font-medium text-blue-600 hover:underline"
                        >
                          {m.name}
                        </Link>
                      </td>
                      <td className="px-6 py-3 text-gray-600 font-mono text-xs">
                        {m.domain}
                      </td>
                      <td className="px-6 py-3 text-gray-600">
                        {m.mcc_claimed ?? <span className="text-gray-300">—</span>}
                        {m.mcc_detected && m.mcc_detected !== m.mcc_claimed && (
                          <span className="ml-1 text-xs text-orange-500" title="Detected MCC differs">
                            → {m.mcc_detected}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-3">
                        <MerchantStatusBadge status={m.status} />
                      </td>
                      <td className="px-6 py-3">
                        <RiskBadge level={m.risk_level} />
                      </td>
                      <td className="px-6 py-3 text-gray-400 text-xs">
                        {new Date(m.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
