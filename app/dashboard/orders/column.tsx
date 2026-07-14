"use client";

import { ColumnDef } from "@tanstack/react-table";
import {
  ArrowUpDown,
  ChevronDown,
  ShoppingCart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { mutate } from "swr";
import { updateOrderStatusSchema } from "@/lib/zod";

type OrderItem = {
  id: string;
  qty: number;
  price: number;
  book: { id: string; title: string };
};

type OrderRow = {
  id: string;
  customerName: string;
  status: "PENDING" | "PROCESSED" | "DELIVERED" | "CANCELLED";
  totalPrice: number;
  createdAt: string;
  user: { id: string; name: string; email: string };
  orderItems: OrderItem[];
};

const statusVariant: Record<
  OrderRow["status"],
  "warning" | "default" | "success" | "destructive"
> = {
  PENDING: "warning",
  PROCESSED: "default",
  DELIVERED: "success",
  CANCELLED: "destructive",
};

const statusLabel: Record<OrderRow["status"], string> = {
  PENDING: "Pending",
  PROCESSED: "Diproses",
  DELIVERED: "Dikirim",
  CANCELLED: "Dibatalkan",
};

const allStatuses: OrderRow["status"][] = [
  "PENDING",
  "PROCESSED",
  "DELIVERED",
  "CANCELLED",
];

async function updateStatus(orderId: string, status: OrderRow["status"]) {
  const parsed = updateOrderStatusSchema.safeParse({ orderId, status });
  if (!parsed.success) {
    toast.error("Status tidak valid.");
    return;
  }

  const res = await fetch(`/api/orders/${orderId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });

  if (!res.ok) {
    const err = await res.json();
    toast.error(err.error || "Gagal mengupdate status.");
    return;
  }

  toast.success(`Status pesanan diubah ke ${statusLabel[status]}.`);
  mutate("/api/orders?all=true");
}

export const columns: ColumnDef<OrderRow>[] = [
  {
    accessorKey: "id",
    header: "Kode",
    cell: ({ row }) => {
      const id = row.getValue("id") as string;
      return (
        <span className="font-mono text-xs text-muted-foreground">
          #{id.slice(0, 8)}
        </span>
      );
    },
  },
  {
    accessorKey: "customerName",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Pelanggan
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => (
      <div className="flex flex-col">
        <span className="font-medium">{row.getValue("customerName")}</span>
        <span className="text-xs text-muted-foreground">
          {row.original.user.email}
        </span>
      </div>
    ),
  },
  {
    accessorKey: "orderItems",
    header: "Items",
    cell: ({ row }) => {
      const items = row.getValue("orderItems") as OrderItem[];
      const totalQty = items.reduce((sum, item) => sum + item.qty, 0);
      return (
        <div className="flex items-center gap-2">
          <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          <span>{items.length} item ({totalQty} pcs)</span>
        </div>
      );
    },
  },
  {
    accessorKey: "totalPrice",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Total
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const price = row.getValue("totalPrice") as number;
      return `Rp ${price.toLocaleString("id-ID")}`;
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as OrderRow["status"];
      return (
        <Badge variant={statusVariant[status]}>{statusLabel[status]}</Badge>
      );
    },
  },
  {
    accessorKey: "createdAt",
    header: "Tanggal",
    cell: ({ row }) => {
      const date = new Date(row.getValue("createdAt") as string);
      return date.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    },
  },
  {
    id: "actions",
    header: "Aksi",
    cell: ({ row }) => {
      const order = row.original;
      return <OrderActions order={order} />;
    },
  },
];

function OrderActions({ order }: { order: OrderRow }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon-xs">
          <ChevronDown className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuLabel>Ubah Status</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {allStatuses.map((status) => (
          <DropdownMenuItem
            key={status}
            disabled={status === order.status}
            onClick={() => updateStatus(order.id, status)}
          >
            <Badge
              variant={statusVariant[status]}
              className="mr-2 pointer-events-none"
            >
              {statusLabel[status]}
            </Badge>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
