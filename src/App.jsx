import { Navigate, Route, Routes } from "react-router-dom";
import { PlannerProvider } from "./state/PlannerContext.jsx";
import Home from "./pages/Home.jsx";
import YearView from "./pages/YearView.jsx";
import MonthView from "./pages/MonthView.jsx";
import DayView from "./pages/DayView.jsx";

export default function App() {
  return (
    <PlannerProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/year/:year" element={<YearView />} />
        <Route path="/month/:year/:month" element={<MonthView />} />
        <Route path="/day/:year/:month/:day" element={<DayView />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </PlannerProvider>
  );
}
