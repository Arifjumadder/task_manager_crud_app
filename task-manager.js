
const express = require("express");

const app = express();
const PORT = 3000;


app.use(express.json());



let tasks = [];
let idCounter = 1;


function validateTask(task) {
  if (!task.title || typeof task.title !== "string") {
    return "Title is required and must be a string.";
  }
  if (task.status && !["To Do", "In Progress", "Completed"].includes(task.status)) {
    return "Status must be one of: To Do, In Progress, Completed.";
  }
  return null;
}

// Create Task
app.post("/tasks", (req, res) => {
  const error = validateTask(req.body);
  if (error) return res.status(400).json({ error });

  const newTask = {
    id: idCounter++,
    title: req.body.title,
    description: req.body.description || "",
    status: req.body.status || "To Do",
  };
  tasks.push(newTask);
  res.status(201).json(newTask);
});


 
app.get("/tasks", (req, res) => {
  let results = [...tasks];


  // Filter by status
  if (req.query.status) {
    results = results.filter((task) => task.status === req.query.status);
  }

  // Search by title or description
  if (req.query.search) {
    const searchTerm = req.query.search.toLowerCase();
    results = results.filter(
      (task) =>
        task.title.toLowerCase().includes(searchTerm) ||
        task.description.toLowerCase().includes(searchTerm)
    );
  }

  // Sort by title
  if (req.query.sort === "title") {
    results.sort((a, b) => a.title.localeCompare(b.title));
  }

  res.json(results);
});

// Read  Task
app.get("/tasks/:id", (req, res) => {
  const task = tasks.find((t) => t.id === parseInt(req.params.id));
  if (!task) return res.status(404).json({ error: "Task not found" });
  res.json(task);
});

//  Update Task
app.put("/tasks/:id", (req, res) => {
  const task = tasks.find((t) => t.id === parseInt(req.params.id));
  if (!task) return res.status(404).json({ error: "Task not found" });

  const error = validateTask({ ...task, ...req.body });
  if (error) return res.status(400).json({ error });

  task.title = req.body.title || task.title;
  task.description = req.body.description || task.description;
  task.status = req.body.status || task.status;

  res.json(task);
});

// Delete Task
app.delete("/tasks/:id", (req, res) => {
  const taskIndex = tasks.findIndex((t) => t.id === parseInt(req.params.id));
  if (taskIndex === -1) return res.status(404).json({ error: "Task not found" });

  const deletedTask = tasks.splice(taskIndex, 1);
  res.json(deletedTask[0]);
});


app.listen(PORT, () => {
  console.log(` Task Manager API running on http://localhost:${PORT}`);
});
