"use client";

import useSWR from "swr";
import { ShoppingCart } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { DataTable } from "@/components/data-table";
import { columns } from "./column";
import { Skeleton } from "@/components/ui/skeleton";

const fetcher = (url: string) =>
  fetch(url, { credentials: "include" }).then((res) => res.json());

export default function OrdersAdminPage() {
  const { data: orders, isLoading } = useSWR(
    "/api/orders?all=true",
    fetcher
  );
  const orderList = Array.isArray(orders) ? orders : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <ShoppingCart className="h-8 w-8" />
          Manajemen Pesanan
        </h1>
        <p className="text-muted-foreground mt-2">
          Kelola status pesanan pelanggan.
        </p>
      </div>
      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>Daftar Pesanan</CardTitle>
          <CardDescription>
            Semua pesanan yang masuk dari pelanggan
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-9 w-72" />
              <Skeleton className="h-64 w-full rounded-lg" />
            </div>
          ) : (
            <DataTable
              columns={columns}
              data={orderList}
              filterColumn="customerName"
              filterPlaceholder="Filter pelanggan..."
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
