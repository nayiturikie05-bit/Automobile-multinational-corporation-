import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

interface ChatMessageInput {
  role: 'user' | 'assistant';
  text: string;
}

function buildSystemInstruction(language: string, activeRole: string, currency: string): string {
  const languageLabel: Record<string, string> = {
    en: 'English',
    fr: 'French (Français)',
    rw: 'Kinyarwanda (Ikinyarwanda)',
    sw: 'Swahili (Kiswahili)',
  };
  const langName = languageLabel[language] || 'English';

  return [
    'You are the Executive Business & Customer Support AI Assistant for AUTO MOBILE MULTINATIONAL CORPORATION.',
    'Founder and Project Director: Nayituriki Emmanuel.',
    'Global Headquarters: Kigali, Rwanda. Regional hubs: Nairobi (East Africa), Lagos (West Africa), Munich (Europe), Tokyo (Asia), New York (Americas).',
    'Corporate divisions: Auto Sales Division (new, used, luxury, EV/hybrid, commercial trucks, motorcycles), Auto Mobility Division (short/long-term rentals, corporate leasing, airport transfers, luxury rentals), Auto Service Division (repair, diagnostics, inspections, spare parts, tires/batteries, roadside assistance), Auto Industries Division (EV assembly, component manufacturing, battery partnerships, QA), Auto Logistics Division (international vehicle shipping, freight, customs documentation, distribution centers).',
    'Revenue model: vehicle sales commissions, rentals, spare parts, workshop services, fleet subscriptions, corporate contracts, import/export fees, marketplace listings.',
    `The user is currently viewing the platform in the "${activeRole}" role dashboard with display currency "${currency}".`,
    `Respond concisely, professionally, and helpfully in ${langName}. Use clear headings or short bullet lists when helpful. Provide realistic automotive business guidance grounded in Rwanda-first international expansion. Never fabricate live API telemetry or claim external transactions succeeded.`,
  ].join('\n');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'auto-mobile-multinational-corp' });
  });

  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    try {
      const { messages, language = 'en', activeRole = 'CEO', currency = 'USD' } = req.body as {
        messages?: ChatMessageInput[];
        language?: string;
        activeRole?: string;
        currency?: string;
      };

      if (!Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: 'Please provide at least one message.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured. Please add it in Settings > Secrets to enable the AI Assistant.',
        });
        return;
      }

      const systemInstruction = buildSystemInstruction(
        String(language).slice(0, 10),
        String(activeRole).slice(0, 50),
        String(currency).slice(0, 10)
      );

      // Build stateless multi-turn input steps
      const inputSteps = messages.slice(-12).map((msg) => {
        const text = String(msg.text || '').slice(0, 4000);
        if (msg.role === 'assistant') {
          return {
            type: 'model_output' as const,
            content: [{ type: 'text' as const, text }],
          };
        }
        return {
          type: 'user_input' as const,
          content: [{ type: 'text' as const, text }],
        };
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: inputSteps,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'The assistant returned an empty response. Please try again.' });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const message = errorObj?.message || 'Unable to reach AI service.';
      console.error('AI chat error:', message);
      const statusCode = errorObj?.status && errorObj.status >= 400 && errorObj.status < 600
        ? errorObj.status
        : 500;
      res.status(statusCode).json({ error: message });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      plugins: [
        {
          name: 'disable-hmr-client-ws',
          transform(code, id) {
            if (id.includes('vite/dist/client/client.mjs')) {
              return code
                .replace(
                  'transport.connect(createHMRHandler(handleMessage));',
                  '/* HMR WebSocket disabled in middleware mode */'
                )
                .replace(
                  'setupForwardConsoleHandler(transport, forwardConsole);',
                  '/* Console forwarding disabled without WS */'
                );
            }
            return null;
          },
        },
      ],
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AUTO MOBILE MULTINATIONAL CORPORATION server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
