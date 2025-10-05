import React from "react";

function TaskItem({ task, onDelete, onToggle }) {
  return (
    <div className={`task-item ${task.completed ? "completed" : ""}`}>
      <div>
        <h3>{task.title}</h3>
        <p>Priority: {task.priority}</p>
        <p>Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No deadline"}</p>
      </div>
      <div className="task-buttons">
        <button onClick={() => onToggle(task._id)} className="done-btn">
          {task.completed ? "↩️ Undo" : "✅ Done"}
        </button>
        <button onClick={() => onDelete(task._id)} className="delete-btn">
          🗑 Delete
        </button>
      </div>
    </div>
  );
}

export default TaskItem;
