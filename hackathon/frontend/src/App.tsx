import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/layout/Layout";
import Dashboard from "./pages/Dashboard";
import Startups from "./pages/Startups";
import StartupDetail from "./pages/StartupDetail";
import Investors from "./pages/Investors";
import Deals from "./pages/Deals";
import Events from "./pages/Events";
import Fundraising from "./pages/Fundraising";
import Accelerators from "./pages/Accelerators";
import Documents from "./pages/Documents";
import Messages from "./pages/Messages";
import AIAnalyzer from "./pages/AIAnalyzer";
import AIAssistant from "./pages/AIAssistant";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard"    element={<Dashboard />} />
        <Route path="startups"     element={<Startups />} />
        <Route path="startups/:id" element={<StartupDetail />} />
        <Route path="investors"    element={<Investors />} />
        <Route path="deals"        element={<Deals />} />
        <Route path="fundraising"  element={<Fundraising />} />
        <Route path="accelerators" element={<Accelerators />} />
        <Route path="events"       element={<Events />} />
        <Route path="documents"    element={<Documents />} />
        <Route path="messages"     element={<Messages />} />
        <Route path="ai-analyzer"  element={<AIAnalyzer />} />
        <Route path="ai-assistant" element={<AIAssistant />} />
      </Route>
    </Routes>
  );
}
