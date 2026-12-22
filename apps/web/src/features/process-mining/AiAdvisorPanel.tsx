import React, { useState } from 'react';

export interface ProcessSummary {
  totalCases: number;
  bottleneckActivity?: string;
  avgCycleTimeHours?: number;
  extraNotes?: string;
}

interface AiAdvisorPanelProps {
  summary: ProcessSummary;
}

export const AiAdvisorPanel: React.FC<AiAdvisorPanelProps> = ({ summary }) => {
  const [apiKey, setApiKey] = useState('');
  const [question, setQuestion] = useState('Why is this bottleneck occurring and what 3 concrete actions should we take to reduce cycle time?');
  const [response, setResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!apiKey.trim()) {
      setError('Please enter your Gemini API key (stored only in browser memory).');
      return;
    }
    setLoading(true);
    setError(null);
    setResponse(null);

    const anonymizedContext = JSON.stringify(summary, null, 2);
    const prompt = [
      'You are a senior Enterprise Operations & Process Mining Advisor.',
      'Analyze the following ANONYMIZED, AGGREGATED process summary (zero PII / zero row-level data):',
      anonymizedContext,
      '',
      'User Question: ' + question,
      '',
      'Provide a concise, executive-ready answer with bullet points: root cause hypotheses, immediate operational fixes, and expected impact.'
    ].join('\n');

    try {
      const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' + encodeURIComponent(apiKey.trim());
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData?.error?.message || ('API error: ' + res.status));
      }

      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response received.';
      setResponse(text);
    } catch (err: any) {
      setError(err?.message || 'Failed to connect to Gemini API.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            AI Operations Advisor (BYOK - Gemini)
          </h3>
          <p className="text-xs text-slate-500">
            Privacy-first: Only anonymized aggregate metrics are sent. Your API key stays in browser memory.
          </p>
        </div>
        <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 border border-emerald-200">
          Zero-PII Egress
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-2 mb-3">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Gemini API Key (from Google AI Studio)
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="AIza..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Ask the Operations Advisor
          </label>
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      <button
        onClick={handleAnalyze}
        disabled={loading}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        {loading ? 'Analyzing...' : 'Analyze Bottleneck with Gemini'}
      </button>

      {error && (
        <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {response && (
        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
          {response}
        </div>
      )}
    </div>
  );
};