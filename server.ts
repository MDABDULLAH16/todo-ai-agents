import dotenv from "dotenv";
import express, { Request, Response } from "express";
import cors from "cors";
import { analyzeGoal, evaluateProgress } from "./ai-agents";
import storage from "./storage";
import { title } from "process";
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

app.get("/", (req: Request, res: Response) => {
  res.send("Hello, welcome to AI Task Agent!");
});

// ============ SERVER START ============
app.post("/api/goals", async (req: Request, res: Response) => {
  try {
    const { goal, day } = req.body;
    if (!goal || !day) {
      res.status(404).json({
        message: "goal or day not found",
      });
    }
    const result = await analyzeGoal(goal, day);
    const savedGoal = storage.saveGoal({
      id: new Date().getTime().toString(),
      title: goal,
      status: "active",
      plan: result,
    });
    const task = storage.saveTasks(savedGoal.id!, result.dailyTasks);
    storage.saveProgress(savedGoal.id as string, {
      goalId: savedGoal.id!,
      timestamp: new Date().toISOString(),
      totalTasks: task.length,
      completedTasks: task.filter((t) => t.completed).length,
      progressPercentage:
        task.length > 0
          ? (task.filter((t) => t.completed).length / task.length) * 100
          : 0,
    });
    res.status(200).json({
      message: "success",
      data: { result, goal: savedGoal },
    });
  } catch (error) {
    console.error("failed to post goals", error);
    res.status(500).json({
      message: "failed to post goals",
    });
  }
});
app.post("/api/goals/:goalId/evaluate", async (req: Request, res: Response) => {
  try {
    //goal,progress, tasks,day;
    const goalId = req.params.goalId;
      const goal = storage.getGoal(goalId as string);
    //   console.log('goald by id',goal);
    if (!goal) {
      return res.status(404).json({
        message: "goal not found",
      });
      };
      const tasks = storage.getTasksByGoal(goalId as string);
      const completedTasks = tasks.filter((t) => t.completed).length;
      const createdDay = Math.ceil(
        (new Date().getTime() - new Date(goal.createdAt!).getTime()) /
          (1000 * 60 * 60 * 24)
      );
    

      const evaluation = await evaluateProgress(goal, completedTasks, tasks.length, createdDay);
      console.log('evaluate',evaluation);
      
      res.status(200).json({
        message: "success",
        data: evaluation,
      });
  } catch (error) {
    res.status(500).json({
      error,
      message: "failed to evaluate goal",
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 AI Task Agent running on http://localhost:${PORT}`);
});
