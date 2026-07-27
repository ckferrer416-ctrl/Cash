import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";

// This layout wraps every page under the (app) route group. Because it's
// an async Server Component, the auth check runs on the server before any
// of these pages render - there is no client-side flash of protected
// content. Next.js 16 moved away from doing this kind of check in
// middleware/proxy.ts (see the CVE-2025-29927 middleware-auth-bypass
// writeups) - request-level auth now belongs here or in each Route Handler.
export default async function AppLayout({ children }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="flex min-h-screen bg-paper">
      <Sidebar isAdmin={user.level === 1} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar name={user.name} position={user.position} office={user.office} />
        <main className="flex-1 overflow-x-hidden p-6">{children}</main>
      </div>
    </div>
  );
}
