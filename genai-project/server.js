import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./db.js";
import Chat from "./chatModel.js";

dotenv.config();
connectDB();



const app = express();
app.use(cors());
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

app.post("/new-chat", async (req, res) => {
  const newChat = await Chat.create({
    title: "New Chat",
    messages: [],
  });

  res.json(newChat);
});


app.post("/chat/:chatId", async (req, res) => {
  const { chatId } = req.params;
  const userMessage = req.body.message;

  const chat = await Chat.findById(chatId);

  chat.messages.push({ role: "user", content: userMessage });

  const response = await openai.chat.completions.create({
    model: "meta-llama/llama-3-8b-instruct",
    messages: chat.messages,
  });

  const aiReply = response.choices[0].message.content;

  chat.messages.push({ role: "assistant", content: aiReply });

  await chat.save();

  res.json({ reply: aiReply });
});


app.get("/chats", async (req, res) => {
  const chats = await Chat.find().sort({ createdAt: -1 });
  res.json(chats);
});




app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});