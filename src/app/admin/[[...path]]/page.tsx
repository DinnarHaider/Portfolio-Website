import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { principal } from "@/lib/cms/server";
import Dashboard from "@/components/admin/Dashboard";
export default async function Page({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const user = await principal();
  if (!user || user.challenge)
    redirect(
      "/admin/login" +
        (!user && (await cookies()).has("study-refresh") ? "?refresh=1" : ""),
    );
  return <Dashboard path={(await params).path || []} mfa={!!user.factor} />;
}
