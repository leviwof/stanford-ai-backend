import OpenAI from "openai";
import dotenv from "dotenv";
dotenv.config();


const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function speechToText(audioBuffer) {
    const response = await client.audio.transcriptions.create({
        file: new File([audioBuffer], "speech.wav"),
        model: "gpt-4o-mini-transcribe"
    });

    return response.text;
}
