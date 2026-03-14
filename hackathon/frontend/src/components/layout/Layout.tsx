import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import AIWidget from "@/components/ai/AIWidget";

export default function Layout() {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-7">
        <Outlet />
      </main>
      <AIWidget />
    </div>
  );
}
