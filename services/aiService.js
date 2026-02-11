// import OpenAI from "openai";

// const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// export async function generateAIResponse(text) {
//     const res = await client.chat.completions.create({
//         model: "gpt-4.1-mini",
//         messages: [
//             { role: "system", content: "You are a helpful assistant." },
//             { role: "user", content: text }
//         ]
//     });

//     return res.choices[0].message.content;
// }

import { OpenRouter } from "@openrouter/sdk";

const openrouter = new OpenRouter({
    apiKey: process.env.OPENROUTER_API_KEY
});

export async function generateAIResponse(text) {

    const completion = await openrouter.chat.send({
        chatGenerationParams: {
            model: "arcee-ai/trinity-large-preview:free",
            messages: [
                {
                    role: "user",
                    content: text
                }
            ]
        }
    });

    return completion.choices[0].message.content;
}
