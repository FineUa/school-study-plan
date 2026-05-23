"use client";

import { DashboardLayout } from "../dashboard-layout";
import { Topbar } from "@/components/layout/Topbar";
import { Card, CardBody } from "@/components/ui/Card";

export default function ScansPage() {
  return (
    <DashboardLayout>
      <Topbar title="Recent Scans" />
      <div className="p-6">
        <Card>
          <CardBody>
            <p className="text-sm text-gray-500 text-center py-6">
              Navigate to a merchant and click <strong>Run Scan</strong> to submit a scan.
              Each scan result has its own detail page.
            </p>
          </CardBody>
        </Card>
      </div>
    </DashboardLayout>
  );
}
