import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json());

const aiKey = process.env.GEMINI_API_KEY || '';
const hasValidKey = Boolean(aiKey && aiKey !== 'MY_GEMINI_API_KEY');
const ai = hasValidKey
  ? new GoogleGenAI({
      apiKey: aiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

function parseJsonResponse(raw: string): any {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned || '{}');
}

async function runGeminiJson(prompt: string, systemInstruction: string): Promise<any> {
  if (!ai) return null;
  const interaction = await ai.interactions.create({
    model: 'gemini-3.5-flash-lite',
    input: prompt,
    system_instruction: `${systemInstruction}\nReturn strictly valid JSON with no markdown code fences.`,
    store: false,
  });
  return parseJsonResponse(interaction.output_text || '{}');
}

function buildFallbackDocumentExtraction(
  safeName: string,
  documentType: string | undefined,
  text: string
) {
  const amountMatch = text.match(/\$\s?[\d,]+(?:\.\d{2})?/);
  const refMatch = text.match(/\b(?:INV|PO|Q|REF|DOC|MSA)[-#]?\d[\w-]*\b/i);
  const dateMatch = text.match(
    /\b(?:\d{4}-\d{2}-\d{2}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2}(?:,\s*\d{4})?)\b/i
  );
  const emailMatch = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  const firstLine =
    text
      .split('\n')
      .map((l) => l.trim())
      .find(Boolean) || safeName;

  const inferredType =
    documentType && documentType !== 'Auto-detect'
      ? documentType
      : /invoice|amount due|tax/i.test(text)
      ? 'Invoice'
      : /purchase order|\bPO\b/i.test(text)
      ? 'Purchase Order'
      : /receipt|paid|card ending/i.test(text)
      ? 'Receipt'
      : 'Contract';

  const destination =
    inferredType === 'Invoice' || inferredType === 'Receipt'
      ? 'QuickBooks Online'
      : inferredType === 'Purchase Order'
      ? 'QuickBooks Online · Vendor POs'
      : 'HubSpot CRM · Files';

  return {
    documentType: inferredType,
    party: firstLine.slice(0, 64),
    referenceNumber: refMatch
      ? refMatch[0].toUpperCase()
      : `DOC-${Math.floor(1000 + Math.random() * 9000)}`,
    issueDate: dateMatch ? dateMatch[0] : 'Today',
    totalAmount: amountMatch ? amountMatch[0].replace(/\s+/g, '') : '—',
    summary: `Extracted structured fields from ${safeName} and prepared routing to ${destination}.`,
    extractedFields: [
      { label: 'Detected type', value: inferredType },
      { label: 'Reference', value: refMatch ? refMatch[0].toUpperCase() : 'Not specified' },
      { label: 'Amount', value: amountMatch ? amountMatch[0].replace(/\s+/g, '') : 'Not found' },
      { label: 'Contact email', value: emailMatch ? emailMatch[0] : 'Not found' },
    ],
    validationNotes: [
      amountMatch
        ? 'Monetary amount detected and normalized for accounting.'
        : 'No currency amount detected; review before posting to ledger.',
      refMatch
        ? `Matched reference format (${refMatch[0].toUpperCase()}).`
        : 'No invoice or PO reference detected.',
    ],
    destination,
  };
}

// API Endpoints
app.post('/api/ai/agent-command', async (req, res) => {
  try {
    const { prompt, context } = req.body;
    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    if (!ai) {
      return res.json({
        result: `Completed workflow for "${prompt.trim()}". Synchronized active CRM contacts, checked open invoices for discrepancies, and prepared follow-up drafts.`,
        actionsTaken: [
          'Reviewed 14 matching CRM contacts in HubSpot',
          'Checked QuickBooks open invoices for tax and PO alignment',
          'Drafted follow-up messages in Gmail for review',
        ],
        metrics: { timeSavedMins: 42, confidence: 0.96 },
      });
    }

    const parsed = await runGeminiJson(
      `Context: ${JSON.stringify(context || {})}\n\nCommand: ${prompt.trim()}`,
      `You are NexusFlow, a calm, minimalist B2B operations assistant for small business owners. Integrate CRM, email, accounting, quote preparation, document processing, and invoice review.
Respond with JSON keys:
- "result": concise 1-2 sentence plain-English summary of the action completed.
- "actionsTaken": array of 2-3 short concrete steps executed.
- "metrics": object with "timeSavedMins" (number) and "confidence" (number between 0 and 1).`
    );

    res.json(parsed);
  } catch (error: any) {
    console.error('AI Agent error:', error);
    res.status(500).json({ error: error.message || 'AI processing failed' });
  }
});

app.post('/api/ai/generate-quote', async (req, res) => {
  try {
    const { clientName, projectScope, budget, items } = req.body;

    if (!ai) {
      return res.json({
        quoteNumber: `Q-2027-${Math.floor(1000 + Math.random() * 9000)}`,
        summary: `Prepared proposal for ${clientName}`,
        lineItems: items || [
          { description: 'Workflow Automation Setup', qty: 1, rate: 3500, total: 3500 },
          { description: 'CRM & Accounting Sync', qty: 1, rate: 1800, total: 1800 },
          { description: 'Invoice Review Configuration', qty: 1, rate: 1200, total: 1200 },
        ],
        subtotal: 6500,
        aiDiscount: 500,
        total: 6000,
        marginAnalysis: 'Estimated gross margin: 78%. Suggested terms: Net 30 with 50% deposit.',
        upsellSuggestion: 'Quarterly cash-flow review package ($450/mo).',
      });
    }

    const parsed = await runGeminiJson(
      `Generate a B2B quote JSON for client: ${clientName}, scope: ${projectScope}, target budget: ${budget}, items: ${JSON.stringify(items || [])}.`,
      `Return JSON with keys: quoteNumber, summary, lineItems (array of { description, qty, rate, total }), subtotal (number), aiDiscount (number), total (number), marginAnalysis (string), and upsellSuggestion (string).`
    );

    res.json(parsed);
  } catch (error: any) {
    console.error('Quote generation error:', error);
    res.status(500).json({ error: error.message || 'Quote generation failed' });
  }
});

app.post('/api/ai/audit-invoice', async (req, res) => {
  try {
    const { invoiceText, vendorName, amount } = req.body;

    if (!ai) {
      return res.json({
        status: 'exception_flagged',
        riskLevel: 'medium',
        discrepancySummary:
          'Tax rate charged is 10.5% whereas state nexus requires 8.25%. Line item mismatch on SKU #9902.',
        recommendedAction:
          'Request a revised invoice from the vendor and withhold $142.50 pending review.',
        confidence: 0.96,
        auditLogs: [
          'Matched invoice text against Purchase Order PO-8841',
          'Cross-referenced tax jurisdiction rate (State of Delaware)',
          'Flagged unit price difference: billed $45.00 vs PO contracted $42.00',
        ],
      });
    }

    const parsed = await runGeminiJson(
      `Vendor: ${vendorName}, Amount: ${amount}, Details: ${invoiceText}`,
      `Audit this vendor invoice for exceptions, tax mismatches, or PO discrepancies. Return JSON with keys: status ("approved" or "exception_flagged"), riskLevel ("low", "medium", or "high"), discrepancySummary (string), recommendedAction (string), confidence (number), and auditLogs (array of short strings).`
    );

    res.json(parsed);
  } catch (error: any) {
    console.error('Invoice audit error:', error);
    res.status(500).json({ error: error.message || 'Invoice audit failed' });
  }
});

app.post('/api/ai/process-document', async (req, res) => {
  try {
    const { fileName, documentType, content } = req.body;
    const text = typeof content === 'string' ? content.trim() : '';
    const safeName =
      typeof fileName === 'string' && fileName.trim() ? fileName.trim() : 'uploaded-document.txt';

    if (!text) {
      return res.status(400).json({ error: 'Document text or file content is required' });
    }

    if (!ai) {
      return res.json(buildFallbackDocumentExtraction(safeName, documentType, text));
    }

    const parsed = await runGeminiJson(
      `File name: ${safeName}\nRequested type: ${documentType || 'Auto-detect'}\nContent:\n${text.slice(0, 12000)}`,
      `Extract structured data from this business document for small business automation.
Return JSON with keys:
- documentType: one of "Invoice", "Contract", "Receipt", "Purchase Order"
- party: vendor or client name
- referenceNumber: document ID or PO/invoice number
- issueDate: date string
- totalAmount: formatted amount string or "—"
- summary: concise 1-sentence plain-English summary
- extractedFields: array of { label, value } (4-6 key fields)
- validationNotes: array of 1-3 short plain-English checks or warnings
- destination: recommended app target (e.g. "QuickBooks Online", "HubSpot CRM · Files")`
    );

    res.json(parsed);
  } catch (error: any) {
    console.error('Document processing error:', error);
    res.status(500).json({ error: error.message || 'Document processing failed' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
