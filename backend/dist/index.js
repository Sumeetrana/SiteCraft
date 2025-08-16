"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const sdk_1 = __importDefault(require("@anthropic-ai/sdk"));
const express_1 = __importDefault(require("express"));
const systemPrompt_1 = require("./systemPrompt");
const react_1 = require("./defaults/react");
const node_1 = require("./defaults/node");
// If we dont pass any api key, then it will look for ANTHROPIC_API_KEY in the environment variables
// If you want to use a different key, you can pass it as an argument to the constructor
const anthropic = new sdk_1.default();
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.post("/template", async (require, res) => {
    const prompt = require.body.prompt;
    const response = await anthropic.messages.create({
        messages: [{ role: "user", content: prompt }],
        model: "claude-opus-4-1-20250805",
        max_tokens: 1024,
        system: `Return either node or react based on what do you think this project should be. 
      Only return a single word, either "node" or "react". Do not return anything extra.`,
    });
    const answer = response.content[0].text; // react or node
    if (answer !== "node" && answer != "react") {
        return res.status(400).json({ error: "Invalid response from AI" });
    }
    if (answer == "react") {
        return res.json({
            prompts: [systemPrompt_1.BASE_PROMPT, react_1.baseReactTemplateFiles],
        });
    }
    return res.json({
        prompts: [systemPrompt_1.BASE_PROMPT, node_1.baseNodeTemplateFiles],
    });
});
app.listen(3001);
