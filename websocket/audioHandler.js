import { WebSocketServer } from 'ws';
import { generateAIResponse } from '../services/aiService.js';

const SYSTEM_PROMPT = `You are Ivy, a warm and insightful Stanford essay brainstorming AI assistant. Help students craft compelling essays about their goals and why Stanford. Keep responses concise (2-3 sentences). Ask follow-up questions to deepen the conversation.`;

export function setupWebSocket(server) {
    const wss = new WebSocketServer({ server, path: '/voice' });

    wss.on('connection', (ws) => {
        console.log('🎤 Voice client connected');

        const history = [{ role: 'system', content: SYSTEM_PROMPT }];

        ws.on('message', async (data, isBinary) => {
            // Skip binary audio for now (echo it back for demo)
            if (isBinary) {
                try {
                    setTimeout(() => {
                        if (ws.readyState === ws.OPEN) {
                            ws.send(data, { binary: true });
                        }
                    }, 100);
                } catch (e) { /* ignore */ }
                return;
            }

            // Handle text messages
            try {
                const msg = JSON.parse(data.toString());

                if (msg.type === 'USER_TEXT' && msg.text?.trim()) {
                    history.push({ role: 'user', content: msg.text.trim() });

                    const aiReply = await generateAIResponse(msg.text.trim(), history);
                    history.push({ role: 'assistant', content: aiReply });

                    if (ws.readyState === ws.OPEN) {
                        ws.send(JSON.stringify({ type: 'AI_TEXT', text: aiReply }));
                    }
                }
            } catch (err) {
                console.error('Message error:', err.message);
                // Send a fallback even on error
                if (ws.readyState === ws.OPEN) {
                    ws.send(JSON.stringify({
                        type: 'AI_TEXT',
                        text: "That's interesting! Can you tell me more about how this connects to your Stanford aspirations?"
                    }));
                }
            }
        });

        ws.on('close', () => console.log('🔇 Voice client disconnected'));
        ws.on('error', (err) => console.error('WS error:', err.message));
    });

    console.log('✅ WebSocket voice pipeline ready');
}
