"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/utils";
import { EmptyState } from "@/components/ui/empty-state";
import type { ActivityLog } from "@/lib/types";
export default function ActivityPage() {
  const supabase = createClient();
  const [items, setItems] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(100);
      setItems((data as ActivityLog[]) ?? []); setLoading(false);
    })();
  }, [supabase]);
  if (loading) return <div className="space-y-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-64" /></div>;
  return (
    <div className="space-y-5">
      <div><h1 className="font-display text-2xl font-bold">Activity History</h1><p className="text-sm text-slate-500">Audit log of important changes</p></div>
      <Card><CardContent className="pt-5">
        {items.length===0 ? <EmptyState title="No activity yet" hint="Important changes will be audited here." /> :
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {items.map(a=>(
            <li key={a.id} className="py-3 text-sm">
              <span className="font-medium capitalize">{a.action}</span> <span className="text-slate-500">{a.entity_type}</span>
              <span className="text-slate-400"> • {a.user_email ?? "system"}</span>
              <div className="text-xs text-slate-400">{formatDate(a.created_at)}</div>
            </li>))}
        </ul>}
      </CardContent></Card>
    </div>
  );
}
