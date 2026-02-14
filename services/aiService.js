import dotenv from "dotenv";
dotenv.config();

const OPENROUTER_KEY = process.env.OPENROUTER_API_KEY;

// Fallback responses if API fails
const FALLBACK_RESPONSES = [
    "That's a wonderful perspective! Stanford's interdisciplinary approach would really complement your goals. Can you tell me more about what specific programs interest you?",
    "I love how you've connected your personal experience to your academic ambitions. Stanford's Human-Centered AI Institute could be a great fit. What impact do you hope to make?",
    "Excellent! Your passion really shines through. Let me help you structure this into a compelling 350-word essay. What moment first sparked this interest?",
    "That's a powerful story! Stanford values students who articulate both vision and actionable steps. How would you contribute to the Stanford community?",
    "You've built a strong narrative arc here. Let's refine this into your final essay structure. Shall we start drafting each section?"
];

let fallbackIndex = 0;

function getFallback() {
    const resp = FALLBACK_RESPONSES[fallbackIndex % FALLBACK_RESPONSES.length];
    fallbackIndex++;
    return resp;
}

export async function generateAIResponse(text, history = []) {
    // If no API key, return fallback immediately
    if (!OPENROUTER_KEY || OPENROUTER_KEY.length < 10) {
        console.log("⚠️  No valid OpenRouter key, using fallback response");
        return getFallback();
    }

    const messages = history.length > 0
        ? history
        : [
            {
                role: "system",
                content: "You are Ivy, a helpful Stanford essay brainstorming AI assistant. Keep responses concise (2-3 sentences) and insightful."
            },
            { role: "user", content: text }
        ];

    try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000); // 15s timeout

        const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            signal: controller.signal,
            headers: {
                "Authorization": `Bearer ${OPENROUTER_KEY}`,
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:3001",
                "X-Title": "Stanford AI Assistant"
            },
            body: JSON.stringify({
                model: "arcee-ai/trinity-large-preview:free",
                messages: messages
            })
        });

        clearTimeout(timeout);

        if (!res.ok) {
            console.error("❌ OpenRouter returned", res.status);
            return getFallback();
        }

        const data = await res.json();

        if (data?.choices?.[0]?.message?.content) {
            return data.choices[0].message.content;
        }

        console.error("❌ Unexpected response shape:", JSON.stringify(data));
        return getFallback();
    } catch (error) {
        console.error("❌ AI API error:", error.message);
        return getFallback();
    }
}
