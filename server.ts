import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { getAIProvider } from './server/aiProvider';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function sanitizeText(value: unknown, maxLen = 1500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

interface FormattedAIError {
  status: number;
  code: 'AUTH_ERROR' | 'RATE_LIMIT' | 'SERVICE_UNAVAILABLE' | 'UPSTREAM_ERROR';
  retryAfterSeconds?: number;
  message: string;
}

function extractStatusCode(err: unknown): number | undefined {
  if (err && typeof err === 'object') {
    const maybeStatus =
      (err as { status?: unknown; statusCode?: unknown; code?: unknown }).status ||
      (err as { status?: unknown; statusCode?: unknown; code?: unknown }).statusCode;
    if (typeof maybeStatus === 'number') return maybeStatus;
    const maybeCode = (err as { status?: unknown; statusCode?: unknown; code?: unknown }).code;
    if (typeof maybeCode === 'number') return maybeCode;
  }
  return undefined;
}

function formatAIError(err: unknown): FormattedAIError {
  const raw = err instanceof Error ? err.message : String(err ?? 'Unknown error');
  const directStatus = extractStatusCode(err);

  let code = directStatus || 500;
  let msg = raw;

  try {
    const parsed = JSON.parse(raw);
    code = Number(parsed?.error?.code || parsed?.status) || code;
    msg = parsed?.error?.message || raw;
  } catch {
    // Non-JSON error string; fall through to pattern checks
  }

  if (
    code === 401 ||
    /\b401\b|authentication|unauthorized|api_key|invalid api key|ACCESS_TOKEN_TYPE_UNSUPPORTED|UNAUTHENTICATED/i.test(`${code} ${raw} ${msg}`)
  ) {
    return {
      status: 401,
      code: 'AUTH_ERROR',
      message:
        'Google Gemini API authentication failed (HTTP 401: Invalid API Key). Please select or update your API key in Settings > Secrets.',
    };
  }

  if (
    code === 429 ||
    /\b429\b|RESOURCE_EXHAUSTED|rate[\s_-]*limit|quota|overloaded/i.test(`${code} ${raw} ${msg}`)
  ) {
    return {
      status: 429,
      code: 'RATE_LIMIT',
      retryAfterSeconds: 15,
      message:
        'Google Gemini API rate limit or quota exceeded (HTTP 429). Wait briefly before retrying, or search TIMECRAFT’s local historical archive offline.',
    };
  }

  if (
    code === 503 ||
    /\b503\b|UNAVAILABLE|high demand|service unavailable/i.test(`${code} ${raw} ${msg}`)
  ) {
    return {
      status: 503,
      code: 'SERVICE_UNAVAILABLE',
      retryAfterSeconds: 8,
      message:
        'Google Gemini is temporarily experiencing high demand (HTTP 503). Please wait a moment before retrying, or use the local historical archive.',
    };
  }

  return {
    status: code >= 400 && code < 600 ? code : 500,
    code: 'UPSTREAM_ERROR',
    message: msg,
  };
}

async function callWithRetry<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const directStatus = extractStatusCode(err);
      const raw = err instanceof Error ? err.message : String(err ?? '');
      const transient =
        directStatus === 429 ||
        directStatus === 503 ||
        /\b(503|429)\b|UNAVAILABLE|RESOURCE_EXHAUSTED|overloaded/i.test(raw);
      if (!transient || attempt === maxAttempts) {
        throw err;
      }
      const jitterMs = Math.floor(Math.random() * 250);
      const delayMs = 1000 * Math.pow(2, attempt - 1) + jitterMs;
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', provider: getAIProvider().name });
  });


  // Grounded AI Historical Guide endpoint (via Anthropic Claude provider abstraction)
  app.post('/api/guide', async (req, res) => {
    try {
      const message = sanitizeText(req.body?.message, 1200);
      if (!message) {
        res.status(400).json({ error: 'A question or prompt is required.' });
        return;
      }

      const activeLocation = req.body?.activeLocation;
      const activeEra = sanitizeText(req.body?.activeEra, 80);
      const selectedMonument = req.body?.selectedMonument;
      const history = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];

      const contextLines: string[] = [
        'You are the TIMECRAFT Historical Guide, a careful scholar of South Indian and Sangam-through-Nayak archaeology, epigraphy, and temple architecture.',
        'STRICT GROUNDING RULES:',
        '1. Answer concisely in 2–3 clear paragraphs grounded in the supplied site records and established ASI / Tamil Nadu State Archaeology / UNESCO scholarship.',
        '2. Explicitly state when a detail, date, or structural layout is estimated or unknown rather than physically attested.',
        '3. Never invent dates, inscriptions, primary quotations, or bibliographic references.',
      ];

      if (activeLocation && typeof activeLocation.name === 'string') {
        const monumentList = Array.isArray(activeLocation.monuments)
          ? activeLocation.monuments
              .slice(0, 6)
              .map(
                (m: { name?: unknown; evidence?: unknown; description?: unknown }) =>
                  `- ${sanitizeText(m.name, 90)} [${sanitizeText(m.evidence, 24)}]: ${sanitizeText(m.description, 220)}`
              )
              .join('\n')
          : '';
        contextLines.push(
          `Active Heritage Site: ${sanitizeText(activeLocation.name, 100)} (${sanitizeText(activeLocation.region, 120)}, ${sanitizeText(activeLocation.periodLabel, 120)}).\nOverview: ${sanitizeText(activeLocation.overview, 600)}\nArchitecture: ${sanitizeText(activeLocation.architecture, 400)}${monumentList ? `\nRecorded Monuments:\n${monumentList}` : ''}`
        );
      }

      if (activeEra) {
        contextLines.push(`Active Era Focus: ${activeEra}`);
      }

      if (selectedMonument && typeof selectedMonument.name === 'string') {
        contextLines.push(
          `Focused Monument: ${sanitizeText(selectedMonument.name, 120)} (Evidence: ${sanitizeText(selectedMonument.evidence, 30)}). Basis: ${sanitizeText(selectedMonument.sourceNote, 200)}. Summary: ${sanitizeText(selectedMonument.description, 400)}.`
        );
      }

      const conversationText = history
        .map((entry: { role?: unknown; content?: unknown }) => {
          const roleLabel = entry?.role === 'user' ? 'Explorer' : 'Guide';
          return `${roleLabel}: ${sanitizeText(entry?.content, 800)}`;
        })
        .filter(Boolean)
        .join('\n');

      const prompt = conversationText
        ? `Previous conversation:\n${conversationText}\n\nExplorer's new question: ${message}`
        : `Explorer's question: ${message}`;

      const provider = getAIProvider();
      const parsed = await callWithRetry(() =>
        provider.generateStructured<{ reply: string; evidenceLevel: string }>({
          systemInstruction: contextLines.join('\n\n'),
          prompt,
          schemaName: 'historical_guide_response',
          schemaDescription: 'Grounded historical guide response with reply and evidence level',
          jsonSchema: {
            type: 'object',
            properties: {
              reply: {
                type: 'string',
                description: 'Concise, grounded 2-3 paragraph historical response.',
              },
              evidenceLevel: {
                type: 'string',
                description: 'Must be one of: documented, estimated, speculative, mixed',
              },
            },
            required: ['reply', 'evidenceLevel'],
          },
        })
      );

      const reply = sanitizeText(parsed?.reply, 4000);
      if (!reply) {
        res.status(502).json({ error: 'Empty response received from AI model.' });
        return;
      }

      res.json({
        reply,
        evidenceLevel: sanitizeText(parsed?.evidenceLevel, 24) || 'mixed',
      });
    } catch (err: unknown) {
      const formatted = formatAIError(err);
      console.error('[/api/guide] error:', formatted.status, formatted.message);
      if (formatted.retryAfterSeconds) {
        res.setHeader('Retry-After', String(formatted.retryAfterSeconds));
      }
      res.status(formatted.status).json({
        error: formatted.message,
        code: formatted.code,
        retryAfterSeconds: formatted.retryAfterSeconds,
      });
    }
  });

  // Multi-Agent Scholarly Analysis Endpoint (Orchestrator, History, Research, Verification, Exploration)
  app.post('/api/agent', async (req, res) => {
    try {
      const role = req.body?.role;
      if (!['orchestrator', 'history', 'research', 'verification', 'exploration'].includes(role)) {
        res.status(400).json({ error: 'Invalid agent role specified.' });
        return;
      }

      const landmark = req.body?.landmark;
      const eraLabel = sanitizeText(
        typeof req.body?.era === 'string' ? req.body.era : req.body?.era?.name,
        80
      );
      const activeLocation = req.body?.activeLocation;
      const customQuery = sanitizeText(req.body?.customQuery, 800);
      const previousOutputs = sanitizeText(
        typeof req.body?.previousOutputs === 'string'
          ? req.body.previousOutputs
          : JSON.stringify(req.body?.previousOutputs ?? ''),
        2400
      );

      const locationId = sanitizeText(activeLocation?.id, 60) || 'poompuhar';
      const locationInfo =
        activeLocation && typeof activeLocation.name === 'string'
          ? `Location: ${sanitizeText(activeLocation.name, 100)} (${sanitizeText(activeLocation.region, 100)}). Span: ${sanitizeText(activeLocation.periodLabel, 120)}. Overview: ${sanitizeText(activeLocation.overview, 500)}`
          : 'Location: Poompuhar (Kaveripoompattinam).';

      const monumentNames = Array.isArray(activeLocation?.monuments)
        ? activeLocation.monuments
            .map((m: { name?: unknown }) => sanitizeText(m?.name, 100))
            .filter(Boolean)
            .join('; ')
        : '';

      const landmarkInfo =
        landmark && typeof landmark.name === 'string'
          ? `Target Monument: ${sanitizeText(landmark.name, 120)} (Evidence: ${sanitizeText(landmark.evidence, 30)}). Basis: ${sanitizeText(landmark.sourceNote, 180)}. Notes: ${sanitizeText(landmark.description, 400)}.`
          : `Target: Overall ${sanitizeText(activeLocation?.name, 80) || 'heritage'} complex.${monumentNames ? ` Documented features: ${monumentNames}.` : ''}`;

      const eraInfo = eraLabel ? `Timeline Era Focus: ${eraLabel}` : 'Timeline Era Focus: Primary period.';
      const focusPrompt = customQuery ? `Specific Scholarly Focus: ${customQuery}` : '';
      const priorContext =
        previousOutputs && previousOutputs !== '""' && previousOutputs !== '{}'
          ? `Upstream Agent Findings:\n${previousOutputs}`
          : '';

      const basePrompt = [locationInfo, landmarkInfo, eraInfo, focusPrompt, priorContext]
        .filter(Boolean)
        .join('\n\n');
      const provider = getAIProvider();

      if (role === 'orchestrator') {
        const parsed = await callWithRetry(() =>
          provider.generateStructured<any>({
            systemInstruction:
              'You are the TIMECRAFT AI Orchestrator. Analyze the user research request and active heritage site context, formulate a clear research objective, and delegate 2 to 4 tailored tasks strictly among the currently active specialist agents using agentRole values ONLY from: "research" (Historical Research Agent), "verification" (Evidence Verification Agent), "history" (Timeline Research Agent), or "exploration" (Site Exploration Agent). If the request involves architectural styles or final report compilation, note that dedicated Architecture Analysis and Report Generation modules are queued in the platform roadmap while assigning immediate groundwork to the active agents.',
            prompt: basePrompt,
            schemaName: 'orchestrator_plan',
            schemaDescription: 'Orchestrator plan output with research objective and delegated tasks',
            jsonSchema: {
              type: 'object',
              properties: {
                researchObjective: { type: 'string' },
                scopeSummary: { type: 'string' },
                delegatedTasks: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      agentRole: {
                        type: 'string',
                        description: 'Must be one of: research, verification, history, exploration',
                      },
                      agentLabel: { type: 'string' },
                      taskFocus: { type: 'string' },
                      rationale: { type: 'string' },
                    },
                    required: ['agentRole', 'agentLabel', 'taskFocus', 'rationale'],
                  },
                },
                plannedCapabilitiesNote: { type: 'string' },
              },
              required: ['researchObjective', 'scopeSummary', 'delegatedTasks', 'plannedCapabilitiesNote'],
            },
          })
        );
        res.json({ role: 'orchestrator', data: parsed });
        return;
      }

      if (role === 'history') {
        const parsed = await callWithRetry(() =>
          provider.generateStructured<any>({
            systemInstruction:
              'You are the TIMECRAFT History Agent. Synthesize verified dynastic transitions, regional continuity, and chronological anchors for the requested South Indian heritage site. Label any uncertain ranges explicitly as estimated.',
            prompt: basePrompt,
            schemaName: 'history_agent_output',
            schemaDescription: 'History agent output with chronological anchors',
            jsonSchema: {
              type: 'object',
              properties: {
                headline: { type: 'string' },
                historicalContext: { type: 'string' },
                chronologicalAnchors: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      period: { type: 'string' },
                      detail: { type: 'string' },
                      evidence: {
                        type: 'string',
                        description: 'Must be one of: documented, estimated, speculative',
                      },
                    },
                    required: ['period', 'detail', 'evidence'],
                  },
                },
                continuityNote: { type: 'string' },
              },
              required: ['headline', 'historicalContext', 'chronologicalAnchors', 'continuityNote'],
            },
          })
        );
        res.json({ role: 'history', data: parsed });
        return;
      }

      if (role === 'research') {
        const parsed = await callWithRetry(() =>
          provider.generateStructured<any>({
            systemInstruction:
              'You are the TIMECRAFT Research Agent specializing in Tamil epigraphy, Sangam-through-Vijayanagara historiography, and ASI / State Archaeology reports. Never invent nonexistent citations or inscriptions.',
            prompt: basePrompt,
            schemaName: 'research_agent_output',
            schemaDescription: 'Research agent output with primary sources and key artifacts',
            jsonSchema: {
              type: 'object',
              properties: {
                headline: { type: 'string' },
                historicalSummary: { type: 'string' },
                primarySources: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      source: { type: 'string' },
                      citation: { type: 'string' },
                      relevance: { type: 'string' },
                    },
                    required: ['source', 'citation', 'relevance'],
                  },
                },
                keyArtifacts: {
                  type: 'array',
                  items: { type: 'string' },
                },
              },
              required: ['headline', 'historicalSummary', 'primarySources', 'keyArtifacts'],
            },
          })
        );
        res.json({ role: 'research', data: parsed });
        return;
      }

      if (role === 'verification') {
        const parsed = await callWithRetry(() =>
          provider.generateStructured<any>({
            systemInstruction:
              'You are the TIMECRAFT Verification Agent. Critically audit archaeological and historical claims for the site, separating documented physical remains from literary inference or architectural estimation.',
            prompt: basePrompt,
            schemaName: 'verification_agent_output',
            schemaDescription: 'Verification agent output with verdict and confidence score',
            jsonSchema: {
              type: 'object',
              properties: {
                verdict: {
                  type: 'string',
                  description: 'Must be one of: Attested, Partially Attested, Hypothetical Reconstruction',
                },
                confidenceScore: {
                  type: 'integer',
                  description: 'Integer 0 to 100 representing archaeological certainty',
                },
                verifiedFacts: {
                  type: 'array',
                  items: { type: 'string' },
                },
                speculativeElements: {
                  type: 'array',
                  items: { type: 'string' },
                },
                methodologyNote: { type: 'string' },
              },
              required: ['verdict', 'confidenceScore', 'verifiedFacts', 'speculativeElements', 'methodologyNote'],
            },
          })
        );
        res.json({ role: 'verification', data: parsed });
        return;
      }

      // Exploration agent
      const parsed = await callWithRetry(() =>
        provider.generateStructured<any>({
          systemInstruction:
            `You are the TIMECRAFT Exploration Agent. Craft a concise grounded walking itinerary across up to 3 real monuments at the site, using locationId="${locationId}".`,
          prompt: basePrompt,
          schemaName: 'exploration_agent_output',
          schemaDescription: 'Exploration agent output with guided stops',
          jsonSchema: {
            type: 'object',
            properties: {
              narrativeTitle: { type: 'string' },
              itineraryIntro: { type: 'string' },
              guidedStops: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    monumentName: { type: 'string' },
                    locationId: { type: 'string' },
                    observationPrompt: { type: 'string' },
                  },
                  required: ['monumentName', 'locationId', 'observationPrompt'],
                },
              },
              suggestedFollowUpQuestion: { type: 'string' },
            },
            required: ['narrativeTitle', 'itineraryIntro', 'guidedStops', 'suggestedFollowUpQuestion'],
          },
        })
      );
      res.json({ role: 'exploration', data: parsed });
    } catch (err: unknown) {
      const formatted = formatAIError(err);
      console.error('[/api/agent] error:', formatted.status, formatted.message);
      if (formatted.retryAfterSeconds) {
        res.setHeader('Retry-After', String(formatted.retryAfterSeconds));
      }
      res.status(formatted.status).json({
        error: formatted.message,
        code: formatted.code,
        retryAfterSeconds: formatted.retryAfterSeconds,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TIMECRAFT server running at http://0.0.0.0:${PORT} (Provider: ${getAIProvider().name})`);
  });
}

startServer();
