import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";
// If we dont pass any api key, then it will look for ANTHROPIC_API_KEY in the environment variables
// If you want to use a different key, you can pass it as an argument to the constructor
const anthropic = new Anthropic();
async function main() {
    await anthropic.messages
        .stream({
        messages: [{ role: "user", content: "Create a simple todo app" }],
        model: "claude-opus-4-1-20250805",
        max_tokens: 1024,
    })
        .on("text", (text) => {
        console.log(text);
    });
}
main();
//# sourceMappingURL=index.js.map