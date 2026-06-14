import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

// --- Interfaces ---
export interface Goal {
  id?: string;
  title: string;
  status?: "active" | "completed" | string;
  plan?: any; // Allow flexibility for the plan property
  createdAt?: string;
  [key: string]: any; // Allow flexibility for other properties
}

export interface Task {
  id?: string;
  goalId: string;
  day: number | string;
  title: string;
  description?: string;
  completed?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Progress {
  goalId: string;
  totalTasks?: number;
  completedTasks?: number;
  timestamp?: string;
  progressPercentage?: number;
  [key: string]: any;
}

// --- Configuration & Initialization ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, "data");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const FILES = {
  goals: path.join(DATA_DIR, "goals.json"),
  tasks: path.join(DATA_DIR, "tasks.json"),
  progress: path.join(DATA_DIR, "progress.json"),
};

Object.values(FILES).forEach((file) => {
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify([], null, 2));
  }
});

// --- Storage Module ---
const storage = {
  // --- Goals Operations ---
  saveGoal(goal: Goal): Goal {
    const goals = storage.getAllGoals();
    const updatedGoal: Goal = {
      ...goal,
      id: goal.id || Date.now().toString(),
      createdAt: goal.createdAt || new Date().toISOString(),
      status: goal.status || "active",
    };

    const index = goals.findIndex((g) => g.id === updatedGoal.id);
    if (index >= 0) {
      goals[index] = updatedGoal;
    } else {
      goals.push(updatedGoal);
    }

    fs.writeFileSync(FILES.goals, JSON.stringify(goals, null, 2));
    return updatedGoal;
  },

  getAllGoals(): Goal[] {
    try {
      return JSON.parse(fs.readFileSync(FILES.goals, "utf8"));
    } catch {
      return [];
    }
  },

  getGoal(goalId: string): Goal | undefined {
    const goals = storage.getAllGoals();
    return goals.find((g) => g.id === goalId);
  },

  deleteGoal(goalId: string): void {
    let goals = storage.getAllGoals();
    goals = goals.filter((g) => g.id !== goalId);
    fs.writeFileSync(FILES.goals, JSON.stringify(goals, null, 2));
  },

  // --- Tasks Operations ---
  saveTasks(goalId: string, tasks: Task[]): Task[] {
    const allTasks = storage.getAllTasks();
    const filtered = allTasks.filter((t) => t.goalId !== goalId);

    const withIds: Task[] = tasks.map((task, idx) => ({
      id: task.id || `${goalId}`,
      goalId,
      day: task.day,
      title: task.title,
      description: task.description,
      completed: task.completed || false,
      createdAt: task.createdAt || new Date().toISOString(),
    }));

    fs.writeFileSync(
      FILES.tasks,
      JSON.stringify([...filtered, ...withIds], null, 2),
    );
    return withIds;
  },

  getAllTasks(): Task[] {
    try {
      return JSON.parse(fs.readFileSync(FILES.tasks, "utf8"));
    } catch {
      return [];
    }
  },

  getTasksByGoal(goalId: string): Task[] {
    const tasks = storage.getAllTasks();
    return tasks.filter((t) => t.goalId === goalId);
  },

  updateTask(taskId: string, updates: Partial<Task>): Task | null {
    const tasks = storage.getAllTasks();
    const index = tasks.findIndex((t) => t.id === taskId);

    if (index >= 0) {
      tasks[index] = {
        ...tasks[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      fs.writeFileSync(FILES.tasks, JSON.stringify(tasks, null, 2));
      return tasks[index];
    }
    return null;
  },

  // --- Progress Operations ---
  saveProgress(goalId: string, progress: Progress): Progress {
    const allProgress = storage.getAllProgress();
    const updatedProgress: Progress = {
      ...progress,
      id: progress.id || `${goalId}`,
      goalId,
      timestamp: progress.timestamp || new Date().toISOString(),
    };

    const index = allProgress.findIndex((p) => p.id === updatedProgress.id);
    if (index >= 0) {
      allProgress[index] = updatedProgress;
    } else {
      allProgress.push(updatedProgress);
    }

    fs.writeFileSync(FILES.progress, JSON.stringify(allProgress, null, 2));
    return updatedProgress;
  },

  getAllProgress(): Progress[] {
    try {
      return JSON.parse(fs.readFileSync(FILES.progress, "utf8"));
    } catch {
      return [];
    }
  },

  getProgressByGoal(goalId: string): Progress[] {
    const progress = storage.getAllProgress();
    return progress.filter((p) => p.goalId === goalId);
  },
};

export default storage;
