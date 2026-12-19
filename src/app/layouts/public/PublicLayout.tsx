import { Outlet } from "react-router";
import { PublicFooter } from "@/app/components/layout/PublicFooter";
import { PublicNav } from "@/app/components/layout/PublicNav";

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicNav />
      <main className="flex-1">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
}
