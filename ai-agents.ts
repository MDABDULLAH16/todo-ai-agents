import OpenAI from "openai";
import dotenv from "dotenv";
import { Goal, Task } from "./storage";
dotenv.config();

const openai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

// async function main() {
//   const completion = await openai.chat.completions.create({
//     model: "nex-agi/nex-n2-pro:free",
//     messages: [{ role: "user", content: "what is Agentic ai" }],
//   });

//   // console.log(completion.choices[0].message);
// }
// main();
export const analyzeGoal = async (goal: string, day: number) => {
  const prompt = `User wants to ${goal} within ${day} days.
create a structured learning/execution plan with:
1. main milestones for each week.
2. success matrices
3. potential challenges
4. motivational approch

Return as JSON with this structure:
{
"title": "goal title",
"description": "brief description of the goal",
"duration": "total duration in days",
  "milestones": ["milestone1", "milestone2", "milestone3"],
  "dailyTasks": [{"day": 1, "title": "...", "description": "..."}],
  "successMetrics": ["metric 1", "metric 2", "metric 3"],
  "challenges": ["challenge 1"],
  "motivationalApproach": "...."
}`;
  const completion = await openai.chat.completions.create({
    model: "nvidia/nemotron-3-ultra-550b-a55b:free",
    messages: [
      {
        role: "system",
        content:
          "you are an expert in personal productivity coach and learning specialist. create actionable,structured plans.",
      },
      { role: "user", content: prompt },
    ],
    temperature: 0.7,
  });

  console.log(completion.choices[0].message.content);
  const content = completion.choices[0].message.content;
  const matchJson = content?.match(/\{[\s\S]*\}/);
  return matchJson ? JSON.parse(matchJson[0]) : null;
};
export const evaluateProgress = async (
  goal: any,
  completedTasks: number,
  totalTasks: number,
  day: number,
) => {
  const completedTask = (completedTasks / totalTasks * 100).toFixed(2);
  const expectedRate = ((day / goal.duration) * 100).toFixed(2);
  console.log('comple',completedTask,'expect',expectedRate,'day and goalday',day,goal.day);
  
  const prompt = `The user has a goal: ${goal.title} with a deadline of ${goal.day} days.
Currently, they have completed ${completedTasks} out of ${totalTasks} tasks, which is ${completedTask}% of the total tasks. 
Given that they are on day ${day} of their plan, the expected completion rate should be around ${expectedRate}%.  
Please evaluate the user's progress and provide feedback on whether they are on track, ahead, or behind schedule. Also, suggest any adjustments they might need to make to stay on track. Return your evaluation as a JSON object with the following structure:
{
  "status": "on track" | "ahead" | "behind",
  "feedback": "Your feedback here",
  "suggestions": ["suggestion 1", "suggestion 2"]
}`;
 try {
   const completion = await openai.chat.completions.create({
     model: "google/gemma-4-31b-it:free",
     messages: [
       {
         role: "system",
         content:
           "you are an expert in personal productivity coach and learning specialist. create actionable,structured plans.",
       },
       { role: "user", content: prompt },
     ],
     temperature: 0.7,
   });
   const content = completion.choices[0].message.content;
   const matchJson = content?.match(/\{[\s\S]*\}/);
   return matchJson ? JSON.parse(matchJson[0]) : null;
 } catch (error: any) {
  console.error(error.message|| "failed to evaluate progress");
  
 }
 
};
