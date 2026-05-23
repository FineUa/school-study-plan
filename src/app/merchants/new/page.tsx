"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { DashboardLayout } from "../../dashboard-layout";
import { Topbar } from "@/components/layout/Topbar";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { createMerchant } from "@/lib/api";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  url: z.string().url("Must be a valid URL (include https://)"),
  mcc_claimed: z
    .string()
    .regex(/^\d{4}$/, "MCC must be exactly 4 digits")
    .optional()
    .or(z.literal("")),
});

type FormData = z.infer<typeof schema>;

export default function NewMerchantPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const { mutate, isPending, error } = useMutation({
    mutationFn: (data: FormData) =>
      createMerchant({
        name: data.name,
        url: data.url,
        mcc_claimed: data.mcc_claimed || undefined,
      }),
    onSuccess: (merchant) => {
      queryClient.invalidateQueries({ queryKey: ["merchants"] });
      router.push(`/merchants/${merchant.id}`);
    },
  });

  return (
    <DashboardLayout>
      <Topbar title="Add Merchant" />
      <div className="p-6 max-w-lg">
        <Card>
          <CardHeader>
            <h2 className="font-semibold text-gray-900">Merchant details</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              Register a new merchant website for compliance scanning.
            </p>
          </CardHeader>
          <CardBody>
            <form
              onSubmit={handleSubmit((d) => mutate(d))}
              className="space-y-5"
              noValidate
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Business name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  {...register("name")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. Rozetka Online Store"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Website URL <span className="text-red-500">*</span>
                </label>
                <input
                  type="url"
                  {...register("url")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  placeholder="https://rozetka.com.ua"
                />
                {errors.url && (
                  <p className="mt-1 text-xs text-red-600">{errors.url.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Claimed MCC{" "}
                  <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  {...register("mcc_claimed")}
                  maxLength={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  placeholder="e.g. 5411"
                />
                {errors.mcc_claimed && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.mcc_claimed.message}
                  </p>
                )}
                <p className="mt-1 text-xs text-gray-400">
                  4-digit ISO 18245 Merchant Category Code as declared by the merchant.
                </p>
              </div>

              {error && (
                <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                  Failed to create merchant. Please try again.
                </div>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isPending ? "Saving…" : "Add Merchant"}
                </button>
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="px-5 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </CardBody>
        </Card>
      </div>
    </DashboardLayout>
  );
}
