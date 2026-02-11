import { WebSocketServer } from 'ws';
import { speechToText } from '../audio/speechToText.js';
import { generateAIResponse } from '../services/aiService.js';

export function setupWebSocket(server) {
    const wss = new WebSocketServer({ server, path: '/voice' });

    wss.on('connection', (ws) => {
        console.log('🎤 Voice client connected');
        console.log("VOICE SOCKET CONNECTED");

        let isProcessing = false;

        ws.on('message', async (data, isBinary) => {
            console.log("MESSAGE RECEIVED:", isBinary ? "BINARY" : data.toString());


            // ---------- TEXT MESSAGE (chat input) ----------
            if (!isBinary) {
                try {
                    const msg = JSON.parse(data.toString());

                    if (msg.type === "USER_TEXT") {

                        // echo user message
                        ws.send(JSON.stringify({
                            type: "USER_TEXT",
                            text: msg.text
                        }));

                        // generate AI response
                        const aiReply = await generateAIResponse(msg.text);
                        console.log("AI REPLY:", aiReply);

                        ws.send(JSON.stringify({
                            type: "AI_TEXT",
                            text: aiReply
                        }));
                    }

                } catch (err) {
                    console.error("Text processing error:", err);
                }

                return;
            }

            // ---------- AUDIO MESSAGE (voice) ----------
            if (isBinary && !isProcessing) {
                isProcessing = true;

                try {
                    // speech → text
                    const text = await speechToText(data);

                    ws.send(JSON.stringify({
                        type: "USER_TEXT",
                        text
                    }));

                    // AI reasoning
                    const aiReply = await generateAIResponse(text);

                    console.log("AI REPLY:", aiReply);
                    ws.send(JSON.stringify({
                        type: "AI_TEXT",
                        text: aiReply
                    }));

                } catch (err) {
                    console.error("Voice processing error:", err);
                }

                isProcessing = false;
            }
        });

        ws.on('close', () => console.log('🔇 Voice client disconnected'));
    });

    console.log('✅ WebSocket voice pipeline ready');
}
