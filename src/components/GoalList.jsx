import { useState } from "react";

export default function GoalList({ goals, label, compact = false, onToggle, onTextChange, onRemove, onAdd }) {
  const [newGoal, setNewGoal] = useState("");

  function addGoal() {
    const text = newGoal.trim();
    if (!text) return;
    onAdd(text);
    setNewGoal("");
  }

  return (
    <>
      <div className={`task-list${compact ? " compact" : ""}`}>
        {goals.map((goal, index) => (
          <div className={`task${goal.done ? " done" : ""}`} key={`${label}-${index}`}>
            <input
              type="checkbox"
              checked={goal.done}
              id={`${label}-${index}`}
              onChange={event => onToggle(index, event.target.checked)}
            />
            <div className="task-body">
              <label htmlFor={`${label}-${index}`}>{label}</label>
              <div className="task-controls">
                <input
                  type="text"
                  value={goal.text}
                  onChange={event => onTextChange(index, event.target.value)}
                />
                <button className="task-remove" type="button" onClick={() => onRemove(index)}>Remove</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="task-controls goal-add-row">
        <input
          type="text"
          value={newGoal}
          placeholder={`Add a ${label.toLowerCase()}`}
          onChange={event => setNewGoal(event.target.value)}
          onKeyDown={event => {
            if (event.key === "Enter") {
              event.preventDefault();
              addGoal();
            }
          }}
        />
        <button type="button" onClick={addGoal}>Add goal</button>
      </div>
    </>
  );
}
