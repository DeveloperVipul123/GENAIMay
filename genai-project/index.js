import OpenAI from "openai";
import dotenv from "dotenv";
import readline from "readline";

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// ✅ Store conversation
let messages = [
  {
    role: "system",
    content: "You are a funny AI that explains with jokes.",
  },
];

async function chat() {
  rl.question("You: ", async (input) => {
    if (input.toLowerCase() === "exit") {
      rl.close();
      return;
    }

    // Add user message
    messages.push({ role: "user", content: input });

    const response = await openai.chat.completions.create({
      model: "meta-llama/llama-3-8b-instruct",
      messages: messages,
    });

    const reply = response.choices[0].message.content;

    // Add AI reply to memory
    messages.push({ role: "assistant", content: reply });

    console.log("AI:", reply);

    chat(); // continue conversation
  });
}

chat();