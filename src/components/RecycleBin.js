import React from "react";
import { useNavigate } from "react-router-dom";

const RecycleBin = ({ recycleBin, restoreTask, permanentlyDelete, darkMode }) => {
  const navigate = useNavigate();

  return (
    <div className={`recycle-bin-page ${darkMode ? "dark" : ""}`}>
      {/* Navigation Buttons */}
      <div className="nav-buttons">
        <button onClick={() => navigate("/")} className="nav-btn">🏠 Home</button>
        <button onClick={() => navigate("/recycle-bin")} className="nav-btn">🗑️ Recycle Bin</button>
      </div>

      <h1>🗑️ Recycle Bin</h1>

      {recycleBin.length === 0 ? (
        <p>No tasks in recycle bin</p>
      ) : (
        recycleBin.map((task) => (
          <div key={task._id} className="recycle-item">
            <div className="task-text">
              <h3>{task.title}</h3>
              {task.dueDate && (
                <p className="due-date">
                  Due: {new Date(task.dueDate).toLocaleDateString()}
                </p>
              )}
            </div>
            <div className="task-actions">
              <button
                className="restore"
                onClick={() => restoreTask(task._id)}
              >
                ♻️ Restore
              </button>
              <button
                className="delete"
                onClick={() => permanentlyDelete(task._id)}
              >
                ❌ Delete Permanently
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default RecycleBin;
