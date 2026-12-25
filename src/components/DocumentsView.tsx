import { Check, FileScan, Flag, Loader2, Search, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import type { DocumentStatus, DocumentType, ProcessedDocument } from '../types';
import {
  filterDocuments,
  summarizeDocuments,
  validateDocumentInput,
} from '../utils/operations';

interface DocumentsViewProps {
  documents: ProcessedDocument[];
  isProcessing: boolean;
  onProcessDocument: (payload: {
    fileName: string;
    documentType: 'Auto-detect' | DocumentType;
    content: string;
  }) => Promise<ProcessedDocument | null>;
  onUpdateStatus: (id: string, status: DocumentStatus) => void;
}

const DOC_TYPES: Array<'All' | DocumentType> = [
  'All',
  'Invoice',
  'Contract',
  'Receipt',
  'Purchase Order',
];

const SAMPLE_EXCERPT = `Meridian Cloud Services
Invoice INV-2027-412
Date: Jan 06, 2027
Total Amount Due: $2,180.00
Contact: billing@meridiancloud.example
Subtotal $2,000.00 + Tax (9.0%) $180.00 for managed database hosting.`;

export function DocumentsView({
  documents,
  isProcessing,
  onProcessDocument,
  onUpdateStatus,
}: DocumentsViewProps) {
  const [typeFilter, setTypeFilter] = useState<'All' | DocumentType>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(documents[0]?.id ?? '');

  const [fileName, setFileName] = useState('');
  const [docType, setDocType] = useState<'Auto-detect' | DocumentType>('Auto-detect');
  const [content, setContent] = useState('');
  const [formError, setFormError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const summary = summarizeDocuments(documents);
  const filtered = filterDocuments(documents, typeFilter, searchQuery);
  const selectedDoc =
    filtered.find((d) => d.id === selectedId) ??
    documents.find((d) => d.id === selectedId) ??
    filtered[0] ??
    null;

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setFormError('');

    const isTextReadable =
      file.type.startsWith('text/') ||
      /\.(txt|csv|md|json|log)$/i.test(file.name);

    if (isTextReadable) {
      const reader = new FileReader();
      reader.onload = () => {
        setContent(typeof reader.result === 'string' ? reader.result : '');
      };
      reader.readAsText(file);
    } else {
      setContent(
        `Uploaded file: ${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB). Type: ${
          file.type || 'document'
        }. Paste extracted text or adjust details below before running extraction.`
      );
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const check = validateDocumentInput(fileName, content);
    if (!check.valid) {
      setFormError(check.error ?? 'Check your document input.');
      return;
    }
    setFormError('');
    const created = await onProcessDocument({
      fileName: fileName.trim(),
      documentType: docType,
      content: content.trim(),
    });
    if (created) {
      setSelectedId(created.id);
      setFileName('');
      setContent('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-white tracking-tight">AI Document Processing Automation</h2>
        <p className="text-sm text-[#94A3B8]">
          Extract fields from invoices, contracts, receipts, and purchase orders, then route them securely to QuickBooks or HubSpot.
        </p>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-1">
          <p className="text-xs text-slate-400">Total Processed</p>
          <p className="font-mono text-2xl font-bold text-white tabular-nums">{summary.totalCount}</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-1">
          <p className="text-xs text-slate-400">Needs Review</p>
          <p className="font-mono text-2xl font-bold text-indigo-400 tabular-nums">{summary.reviewCount}</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-1">
          <p className="text-xs text-slate-400">Flagged</p>
          <p className="font-mono text-2xl font-bold text-amber-400 tabular-nums">{summary.flaggedCount}</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-1">
          <p className="text-xs text-slate-400">Synced</p>
          <p className="font-mono text-2xl font-bold text-emerald-400 tabular-nums">{summary.syncedCount}</p>
        </div>
      </div>

      {/* Upload & Paste Form */}
      <form onSubmit={handleSubmit} className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-bold text-lg text-white flex items-center space-x-2">
            <FileScan className="w-5 h-5 text-indigo-400" />
            <span>Process a Document</span>
          </h3>
          <div className="flex items-center gap-3 text-xs">
            <button
              type="button"
              onClick={() => {
                setFileName('meridian-cloud-inv412.txt');
                setContent(SAMPLE_EXCERPT);
                setDocType('Auto-detect');
                setFormError('');
              }}
              className="text-indigo-400 hover:text-indigo-300 underline underline-offset-4"
            >
              Load sample invoice
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.csv,.md,.json,.pdf,.png,.jpg,.jpeg"
              onChange={handleFileChange}
              aria-label="Choose document file"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0 transition-colors"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Choose file</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2 space-y-1.5">
            <label htmlFor="doc-file-name" className="block text-xs font-medium text-slate-400">
              File Name
            </label>
            <input
              id="doc-file-name"
              type="text"
              value={fileName}
              onChange={(e) => {
                setFileName(e.target.value);
                if (formError) setFormError('');
              }}
              placeholder="e.g. vendor-invoice-jan.pdf"
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="doc-type" className="block text-xs font-medium text-slate-400">
              Document Type
            </label>
            <select
              id="doc-type"
              value={docType}
              onChange={(e) => setDocType(e.target.value as 'Auto-detect' | DocumentType)}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
            >
              <option value="Auto-detect">Auto-detect</option>
              <option value="Invoice">Invoice</option>
              <option value="Contract">Contract</option>
              <option value="Receipt">Receipt</option>
              <option value="Purchase Order">Purchase Order</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="doc-content" className="block text-xs font-medium text-slate-400">
            Document Text / Excerpt
          </label>
          <textarea
            id="doc-content"
            rows={5}
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              if (formError) setFormError('');
            }}
            placeholder="Paste text from an invoice, contract, PO, or receipt — or choose a file above."
            className="w-full resize-none rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none font-mono text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-rose-400" role="alert">
            {formError}
          </p>
          <button
            type="submit"
            disabled={isProcessing}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Extracting fields via Gemini AI...</span>
              </>
            ) : (
              <>
                <FileScan className="h-4 w-4" />
                <span>Extract & Route Document</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Queue & Extraction Inspector */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Filter documents by type"
            className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-900 border border-slate-800 p-1"
          >
            {DOC_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setTypeFilter(type)}
                aria-pressed={typeFilter === type}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  typeFilter === type
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <label htmlFor="doc-search" className="sr-only">
              Search processed documents
            </label>
            <input
              id="doc-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search queue..."
              className="w-full rounded-xl border border-slate-800 bg-slate-900 py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5 items-start">
          {/* Document Table */}
          <div className="lg:col-span-3 bg-slate-900/60 border border-slate-800 rounded-3xl overflow-hidden">
            {filtered.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-400">
                No documents match this filter.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[500px] text-left text-sm">
                  <thead className="border-b border-slate-800 text-xs font-medium text-slate-400 bg-slate-950/60">
                    <tr>
                      <th className="px-5 py-3">Document</th>
                      <th className="px-5 py-3">Type</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {filtered.map((doc) => {
                      const active = selectedDoc?.id === doc.id;
                      return (
                        <tr
                          key={doc.id}
                          className={`cursor-pointer transition-colors ${
                            active ? 'bg-indigo-600/10' : 'hover:bg-slate-800/40'
                          }`}
                          onClick={() => setSelectedId(doc.id)}
                        >
                          <td className="px-5 py-4">
                            <p className="font-medium text-white">{doc.party}</p>
                            <p className="font-mono text-xs text-slate-400">{doc.fileName}</p>
                          </td>
                          <td className="px-5 py-4 text-xs text-slate-300 whitespace-nowrap">
                            {doc.documentType}
                          </td>
                          <td className="px-5 py-4 text-xs whitespace-nowrap">
                            <span
                              className={`px-2.5 py-1 rounded-full border text-[11px] font-medium ${
                                doc.status === 'Synced'
                                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                  : doc.status === 'Flagged'
                                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                  : 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20'
                              }`}
                            >
                              {doc.status}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-right font-mono text-xs font-semibold text-white tabular-nums whitespace-nowrap">
                            {doc.totalAmount}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Inspector Panel */}
          <aside className="lg:col-span-2 bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-6">
            {selectedDoc ? (
              <>
                <div className="space-y-1.5 border-b border-slate-800 pb-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-indigo-400">{selectedDoc.referenceNumber}</span>
                    <span className="text-slate-500 font-mono">{selectedDoc.processedAt}</span>
                  </div>
                  <h3 className="text-lg font-bold text-white">{selectedDoc.party}</h3>
                  <p className="text-xs leading-relaxed text-slate-400">{selectedDoc.summary}</p>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-semibold text-slate-500 tracking-wider">Extracted Fields:</span>
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2 text-xs">
                    {selectedDoc.extractedFields.map((field, idx) => (
                      <div key={idx} className="flex justify-between gap-4">
                        <span className="text-slate-400">{field.label}</span>
                        <span className="font-mono font-medium text-white tabular-nums text-right">{field.value}</span>
                      </div>
                    ))}
                    <div className="flex justify-between gap-4 pt-2 border-t border-slate-900">
                      <span className="text-slate-400">Destination</span>
                      <span className="font-medium text-indigo-400 text-right">{selectedDoc.destination}</span>
                    </div>
                  </div>
                </div>

                {selectedDoc.validationNotes.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase font-semibold text-slate-500 tracking-wider">Validation Checks:</span>
                    <div className="bg-amber-950/20 border border-amber-500/20 rounded-2xl p-4 space-y-1 text-xs text-amber-200">
                      {selectedDoc.validationNotes.map((note, idx) => (
                        <p key={idx}>— {note}</p>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 pt-2">
                  {selectedDoc.status !== 'Synced' && (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(selectedDoc.id, 'Synced')}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 px-4 rounded-xl text-xs font-medium flex items-center justify-center space-x-2 shadow-lg shadow-emerald-600/20 transition-all"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve & Sync</span>
                    </button>
                  )}
                  {selectedDoc.status !== 'Flagged' && (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(selectedDoc.id, 'Flagged')}
                      className="flex-1 bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 py-2.5 px-4 rounded-xl text-xs font-medium flex items-center justify-center space-x-2 transition-all"
                    >
                      <Flag className="w-3.5 h-3.5" />
                      <span>Flag Issue</span>
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-center space-y-3 text-slate-500">
                <FileScan className="w-10 h-10 stroke-1" />
                <p className="text-sm">Select a document from the queue to inspect AI extractions.</p>
              </div>
            )}
          </aside>
        </div>
      </section>
    </div>
  );
}
