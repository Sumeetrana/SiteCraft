import "dotenv/config";

import Anthropic from "@anthropic-ai/sdk";
import express from "express";
import { TextBlock } from "@anthropic-ai/sdk/resources";
import { BASE_PROMPT } from "./systemPrompt";
import { baseReactTemplateFiles } from "./defaults/react";
import { baseNodeTemplateFiles } from "./defaults/node";
import { getSystemPrompt } from "./systemPrompt/index.js";

// If we dont pass any api key, then it will look for ANTHROPIC_API_KEY in the environment variables
// If you want to use a different key, you can pass it as an argument to the constructor
const anthropic = new Anthropic();

const app = express();

app.use(express.json());

app.post("/template", async (require, res) => {
  const prompt = require.body.prompt;
  const response = await anthropic.messages.create({
    messages: [{ role: "user", content: prompt }],
    model: "claude-opus-4-1-20250805",
    max_tokens: 1024,
    system: `Return either node or react based on what do you think this project should be. 
      Only return a single word, either "node" or "react". Do not return anything extra.`,
  });

  const answer = (response.content[0] as TextBlock).text; // react or node

  if (answer !== "node" && answer != "react") {
    return res.status(400).json({ error: "Invalid response from AI" });
  }

  if (answer == "react") {
    return res.json({
      prompts: [
        BASE_PROMPT,
        `
          Here is an artifact that contains all files of the project visible to you. 
          \nConsider the contents of ALL files in the project.\n\n${JSON.stringify(
            baseReactTemplateFiles
          )}\n\n
          Here is a list of files that exist on the file system but are not being shown to you:\n\n -.gitignore\n - package-lock.json\,
        `,
      ],
      uiPrompts: [baseReactTemplateFiles],
    });
  }

  if (answer === "node") {
    return res.json({
      prompts: [
        BASE_PROMPT,
        `Here is an artifact that contains all files of the project visible to you. 
        \nConsider the contents of ALL files in the project.\n\n${JSON.stringify(
          baseNodeTemplateFiles
        )}\n\n
        Here is a list of files that exist on the file system but are not being shown to you:\n\n -.gitignore\n - package-lock.json\``,
      ],
      uiPrompts: [baseNodeTemplateFiles],
    });
  }
});

app.post("/chat", async (req, res) => {
  const messages = req.body.messages;
  await anthropic.messages
    .stream({
      messages,
      model: "claude-opus-4-1-20250805",
      max_tokens: 8000,
      system: getSystemPrompt(),
    })
    .on("text", (text) => {
      console.log(text);
    });
});

app.listen(3001);
