import { useState } from "react";

export default function TodoList({ todos, onToggle, onTextChange, onCategoryChange, onRemove, onAdd }) {
  const [newTodo, setNewTodo] = useState("");

  function addTodo() {
    const text = newTodo.trim();
    if (!text) return;
    onAdd(text);
    setNewTodo("");
  }

  return (
    <>
      <div className="task-list" id="todoList">
        {todos.map((todo, index) => (
          <div
            className={`task${todo.done ? " done" : ""}`}
            key={`${todo.text}-${index}`}
            onClick={event => {
              if (event.target.closest("button,input,textarea,select,label")) return;
              onToggle(index, !todo.done);
            }}
          >
            <button
              type="button"
              className={`task-toggle${todo.done ? " done" : ""}`}
              aria-pressed={todo.done}
              onClick={event => {
                event.stopPropagation();
                onToggle(index, !todo.done);
              }}
            >
              {todo.done ? "x" : ""}
            </button>
            <div className="task-body">
              <label>
                <span>{todo.text}</span>
                {todo.category ? <span className="badge">{todo.category}</span> : null}
              </label>
              <div className="task-controls">
                <input
                  type="text"
                  value={todo.text}
                  onChange={event => onTextChange(index, event.target.value)}
                />
                <input
                  type="text"
                  value={todo.category || ""}
                  placeholder="Category"
                  onChange={event => onCategoryChange(index, event.target.value)}
                />
                <button className="task-remove" type="button" onClick={() => onRemove(index)}>Remove</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="task-controls" style={{ marginTop: 12 }}>
        <input
          type="text"
          value={newTodo}
          placeholder="Add a todo for this day"
          onChange={event => setNewTodo(event.target.value)}
          onKeyDown={event => {
            if (event.key === "Enter") {
              event.preventDefault();
              addTodo();
            }
          }}
        />
        <button type="button" onClick={addTodo}>Add todo</button>
      </div>
    </>
  );
}
