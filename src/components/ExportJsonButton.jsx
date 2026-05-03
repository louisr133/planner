import { downloadPlannerJson } from "../data/plannerApi";
import { usePlanner } from "../state/PlannerContext";

export default function ExportJsonButton() {
  const { planner } = usePlanner();

  return (
    <button className="secondary" type="button" onClick={() => downloadPlannerJson(planner)}>
      Export JSON
    </button>
  );
}
