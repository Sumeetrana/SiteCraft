import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";
// If we dont pass any api key, then it will look for ANTHROPIC_API_KEY in the environment variables
// If you want to use a different key, you can pass it as an argument to the constructor
const anthropic = new Anthropic();
async function main() {
    const msg = await anthropic.messages.create({
        model: "claude-opus-4-1-20250805",
        max_tokens: 1024,
        temperature: 1,
        messages: [
            { role: "user", content: "Write the code for a TODO application" },
        ],
    });
    console.log(msg);
}
main();
//# sourceMappingURL=index.js.map