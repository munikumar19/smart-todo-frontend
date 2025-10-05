import React, { useState } from "react";
import axios from "axios";

function TaskList(props) {
  const { tasks, onDelete, onToggle } = props;
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editForm, setEditForm] = useState({ title: "", priority: "", dueDate: "" });
  const today = new Date();

  const getStatusClass = function(task) {
    if (!task.dueDate) return "";
    const due = new Date(task.dueDate);
    const diffDays = (due - today) / (1000 * 60 * 60 * 24);
    if (task.completed) return "completed";
    if (diffDays < 0) return "overdue";
    if (diffDays <= 2) return "upcoming";
    return "";
  };

  const startEdit = function(task) {
    setEditingTaskId(task._id);
    setEditForm({
      title: task.title,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.split("T")[0] : "",
    });
  };

  const cancelEdit = function() {
    setEditingTaskId(null);
    setEditForm({ title: "", priority: "", dueDate: "" });
  };

  const saveEdit = async function(id) {
    try {
      await axios.put(`http://localhost:5000/api/tasks/${id}`, editForm);
      setEditingTaskId(null);
      window.location.reload();
    } catch (err) {
      console.error(err);
    }
  };

  if (tasks.length === 0) {
    return React.createElement("p", { className: "no-tasks" }, "No tasks found!");
  }

  return React.createElement(
    "div",
    { className: "task-list" },
    tasks.map(function(task) {
      const statusClass = getStatusClass(task);

      if (editingTaskId === task._id) {
        // Edit Mode
        return React.createElement(
          "div",
          { key: task._id, className: "task-item " + statusClass },
          React.createElement(
            "div",
            { className: "edit-form" },
            React.createElement("input", {
              type: "text",
              value: editForm.title,
              onChange: function(e) {
                setEditForm(Object.assign({}, editForm, { title: e.target.value }));
              },
            }),
            React.createElement(
              "select",
              {
                value: editForm.priority,
                onChange: function(e) {
                  setEditForm(Object.assign({}, editForm, { priority: e.target.value }));
                },
              },
              React.createElement("option", { value: "Low" }, "Low"),
              React.createElement("option", { value: "Medium" }, "Medium"),
              React.createElement("option", { value: "High" }, "High")
            ),
            React.createElement("input", {
              type: "date",
              value: editForm.dueDate,
              onChange: function(e) {
                setEditForm(Object.assign({}, editForm, { dueDate: e.target.value }));
              },
            }),
            React.createElement(
              "div",
              { className: "edit-buttons" },
              React.createElement(
                "button",
                { onClick: function() { saveEdit(task._id); } },
                "💾 Save"
              ),
              React.createElement(
                "button",
                { onClick: cancelEdit },
                "❌ Cancel"
              )
            )
          )
        );
      }

      // View Mode
      return React.createElement(
        "div",
        { key: task._id, className: "task-item " + statusClass },
        React.createElement(
          "div",
          { className: "task-main" },
          React.createElement(
            "div",
            { className: "task-text" },
            React.createElement("h3", { className: task.completed ? "completed" : "" }, task.title),
            task.dueDate
              ? React.createElement("p", { className: "due-date" }, "Due: " + new Date(task.dueDate).toLocaleDateString())
              : null
          ),
          React.createElement(
            "div",
            { className: "task-actions" },
            React.createElement("span", { className: "priority-badge " + task.priority.toLowerCase() }, task.priority),
            React.createElement(
              "button",
              { onClick: function() { onToggle(task._id); }, className: task.completed ? "btn-completed" : "btn-pending" },
              task.completed ? "✅ Completed" : "✔️ Complete"
            ),
            React.createElement(
              "button",
              { onClick: function() { startEdit(task); } },
              "✏️ Edit"
            ),
            React.createElement(
              "button",
              { onClick: function() { onDelete(task._id); } },
              "🗑️ Delete"
            )
          )
        )
      );
    })
  );
}

export default TaskList;
