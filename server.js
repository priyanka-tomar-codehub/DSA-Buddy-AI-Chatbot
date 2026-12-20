import express from "express";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const systemInstruction = `
You are a Data Structure and Algorithm instructor.

Rules:
1. Only answer questions related to DSA.
2. Explain concepts in the simplest possible way.
3. Use examples wherever necessary.
4. Explain code step by step.
5. If a question is unrelated to DSA, refuse to answer
   and ask the user to ask a DSA-related question.
6. Be polite while explaining DSA concepts.
`;

app.post("/api/chat", async (req, res) => {
    try {
        const { message, previousInteractionId } = req.body;

        if (!message || !message.trim()) {
            return res.status(400).json({
                error: "Message cannot be empty"
            });
        }

        const interaction = await ai.interactions.create({
            model: "gemini-helium",

            input: message,

            system_instruction: systemInstruction,

            ...(previousInteractionId && {
                previous_interaction_id: previousInteractionId
            })
        });

        res.json({
            reply: interaction.output_text,
            interactionId: interaction.id
        });

    } catch (error) {
        console.error("Gemini Error:", error);

        res.status(500).json({
            error: "Something went wrong. Please try again."
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});