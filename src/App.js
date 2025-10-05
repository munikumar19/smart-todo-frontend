import React, { useEffect, useState } from "react";
import AddTaskForm from "./components/AddtaskForm";
import TaskList from "./components/TaskList";
import axios from "axios"; 
import "./App.css";
import { BrowserRouter , Routes, Route, useNavigate } from "react-router-dom";
import RecycleBin from "./components/RecycleBin";
const API_BASE_URL = (process.env.REACT_APP_API_URL || "http://localhost:5000").replace(/\/$/, "");

function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("All");
  const [sortOption, setSortOption] = useState("None");
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("darkMode") === "true"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [recycleBin, setRecycleBin] = useState([]);
  const navigate = useNavigate();

  // Fetch tasks
  useEffect(() => {
    axios
      .get(`${API_BASE_URL}/api/tasks`)
      .then((res) => {
        setTasks(res.data.filter((task) => !task.inRecycleBin));
        setRecycleBin(res.data.filter((task) => task.inRecycleBin));
      })
      .catch((err) => console.error(err));
  }, []);

  // Apply dark mode
  useEffect(() => {
    if (darkMode) document.body.classList.add("dark");
    else document.body.classList.remove("dark");
  }, [darkMode]);

  // Add task
  const addTask = (task) => {
    axios
      .post(`${API_BASE_URL}/api/tasks`, task)
      .then((res) => setTasks([...tasks, res.data]))
      .catch((err) => console.error(err));
  };

  // Complete task
  const completeTask = (id) => {
    const task = tasks.find((t) => t._id === id);
    if (!task) return;

    axios
      .put(`${API_BASE_URL}/api/tasks/${id}`, { completed: true })
      .then(() => {
        const updatedTask = { ...task, completed: true };
        setTasks(tasks.filter((t) => t._id !== id));
        setRecycleBin([...recycleBin, updatedTask]);
      })
      .catch((err) => console.error(err));
  };

  // Delete task
  const deleteTask = (id) => {
    const task = tasks.find((t) => t._id === id);
    if (!task) return;

    axios
      .put(`${API_BASE_URL}/api/tasks/${id}`, { inRecycleBin: true })
      .then(() => {
        setTasks(tasks.filter((t) => t._id !== id));
        setRecycleBin([...recycleBin, { ...task, inRecycleBin: true }]);
      })
      .catch((err) => console.error(err));
  };

  // Restore task
  const restoreTask = (id) => {
    const task = recycleBin.find((t) => t._id === id);
    if (!task) return;

    axios
      .put(`${API_BASE_URL}/api/tasks/${id}`, { inRecycleBin: false })
      .then(() => {
        setRecycleBin(recycleBin.filter((t) => t._id !== id));
        setTasks([...tasks, { ...task, inRecycleBin: false, completed: false }]);
      })
      .catch((err) => console.error(err));
  };

  // Permanently delete
  const permanentlyDelete = (id) => {
    setRecycleBin(recycleBin.filter((t) => t._id !== id));
  };

  // Stats
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const pendingTasks = tasks.filter((t) => !t.completed).length;
  const highPriorityTasks = tasks.filter((t) => t.priority === "High").length;

  // Filter & search
  const filteredTasks = tasks
    .filter((task) => {
      if (filter === "Completed") return task.completed;
      if (filter === "Pending") return !task.completed;
      if (filter === "High Priority") return task.priority === "High";
      return true;
    })
    .filter(
      (task) =>
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (task.description &&
          task.description.toLowerCase().includes(searchQuery.toLowerCase()))
    );

  // Sort
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortOption === "Due Date") {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate) - new Date(b.dueDate);
    }
    if (sortOption === "Priority") {
      const order = { High: 1, Medium: 2, Low: 3 };
      return order[a.priority] - order[b.priority];
    }
    return 0;
  });

  return (
    <div className={`app-container ${darkMode ? "dark" : ""}`}>
      {/* Navigation Buttons */}
      <div className="nav-buttons">
        <button onClick={() => navigate("/")} className="nav-btn">
          🏠 Home
        </button>
        <button onClick={() => navigate("/recycle-bin")} className="nav-btn">
          🗑️ Recycle Bin
        </button>
        <button onClick={() => setDarkMode(!darkMode)} className="nav-btn">
          {darkMode ? "🌙 Dark Mode On" : "☀️ Dark Mode Off"}
        </button>
      </div>

      <Routes>
        <Route
          path="/"
          element={
            <>
              <h1>📝 Smart To-Do List</h1>

              {/* Stats */}
              <div className="dashboard">
                <div className="stat">
                  <h3>Total</h3>
                  <p>{totalTasks}</p>
                </div>
                <div className="stat">
                  <h3>Completed</h3>
                  <p>{completedTasks}</p>
                </div>
                <div className="stat">
                  <h3>Pending</h3>
                  <p>{pendingTasks}</p>
                </div>
                <div className="stat">
                  <h3>High Priority</h3>
                  <p>{highPriorityTasks}</p>
                </div>
              </div>

              {/* Search */}
              <div className="search-bar">
                <input
                  type="text"
                  placeholder="Search tasks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Filters */}
              <div className="filter-buttons">
                {["All", "Completed", "Pending", "High Priority"].map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={filter === f ? "active-filter" : ""}
                  >
                    {f}
                  </button>
                ))}
              </div>

              {/* Sort */}
              <div className="sort-section">
                <label>Sort by: </label>
                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                >
                  <option value="None">None</option>
                  <option value="Due Date">Due Date</option>
                  <option value="Priority">Priority</option>
                </select>
              </div>

              {/* Add Task */}
              <AddTaskForm onAdd={addTask} />

              {/* Task List */}
              <TaskList
                tasks={sortedTasks}
                onDelete={deleteTask}
                onToggle={completeTask}
              />
            </>
          }
        />
        <Route
          path="/recycle-bin"
          element={
            <RecycleBin
              recycleBin={recycleBin}
              restoreTask={restoreTask}
              permanentlyDelete={permanentlyDelete}
              darkMode={darkMode}
            />
          }
        />
      </Routes>
    </div>
  );
}

export default App;
