/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Search, 
  Globe, 
  FileText, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  Plus, 
  Trash2,
  ChevronRight,
  Sparkles,
  Layers,
  Target,
  BookOpen
} from 'lucide-react';
import Markdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { analyzeCompetitors, generateSEOArticle, type CompetitorReport, type SEOArticle } from './services/geminiService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [urls, setUrls] = useState<string[]>(['', '', '']);
  const [keyword, setKeyword] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [report, setReport] = useState<CompetitorReport | null>(null);
  const [article, setArticle] = useState<SEOArticle | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAddUrl = () => {
    if (urls.length < 5) {
      setUrls([...urls, '']);
    }
  };

  const handleRemoveUrl = (index: number) => {
    const newUrls = urls.filter((_, i) => i !== index);
    setUrls(newUrls);
  };

  const handleUrlChange = (index: number, value: string) => {
    const newUrls = [...urls];
    newUrls[index] = value;
    setUrls(newUrls);
  };

  const onAnalyze = async () => {
    const validUrls = urls.filter(u => u.trim() !== '');
    if (validUrls.length < 1) {
      setError('Please provide at least one competitor URL.');
      return;
    }
    setError(null);
    setIsAnalyzing(true);
    try {
      const data = await analyzeCompetitors(validUrls);
      setReport(data);
    } catch (err) {
      console.error(err);
      setError('Failed to analyze competitors. Please check the URLs and try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const onGenerate = async () => {
    if (!keyword.trim()) {
      setError('Please provide a target keyword.');
      return;
    }
    if (!report) return;

    setError(null);
    setIsGenerating(true);
    try {
      const data = await generateSEOArticle(keyword, report);
      setArticle(data);
    } catch (err) {
      console.error(err);
      setError('Failed to generate article. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5] text-[#1a1a1a] font-sans pb-20">
      {/* Header */}
      <header className="bg-white border-b border-black/5 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-semibold text-lg tracking-tight">Semantic SEO Architect</h1>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium text-black/40 uppercase tracking-widest">
            <span>v1.0.0</span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12 space-y-12">
        {/* Step 1: Competitor Analysis */}
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center font-bold">1</div>
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Competitor Analysis</h2>
              <p className="text-black/50 text-sm">Provide 3-5 competitor URLs to extract semantic insights.</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-sm border border-black/5 space-y-6">
            <div className="space-y-4">
              {urls.map((url, index) => (
                <div key={index} className="flex gap-2">
                  <div className="relative flex-1">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
                    <input
                      type="url"
                      placeholder="https://competitor.com/article-slug"
                      value={url}
                      onChange={(e) => handleUrlChange(index, e.target.value)}
                      className="w-full pl-11 pr-4 py-3 bg-[#f9f9f9] border border-black/5 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/5 transition-all text-sm"
                    />
                  </div>
                  {urls.length > 1 && (
                    <button
                      onClick={() => handleRemoveUrl(index)}
                      className="p-3 text-black/30 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <button
                onClick={handleAddUrl}
                disabled={urls.length >= 5}
                className="flex items-center gap-2 text-sm font-medium text-black/60 hover:text-black transition-colors disabled:opacity-30"
              >
                <Plus className="w-4 h-4" />
                Add URL
              </button>

              <button
                onClick={onAnalyze}
                disabled={isAnalyzing}
                className="bg-black text-white px-8 py-3 rounded-xl font-medium hover:bg-black/80 transition-all disabled:opacity-50 flex items-center gap-2"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    Analyze Competitors
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Competitor Report Display */}
        {report && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white p-6 rounded-3xl border border-black/5 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-indigo-600">
                <Layers className="w-5 h-5" />
                <h3 className="font-semibold">Key Topics</h3>
              </div>
              <ul className="space-y-2">
                {report.keyTopics.map((topic, i) => (
                  <li key={i} className="text-sm text-black/70 flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-200 mt-1.5 shrink-0" />
                    {topic}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-black/5 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-emerald-600">
                <Target className="w-5 h-5" />
                <h3 className="font-semibold">Semantic Entities</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {report.entities.map((entity, i) => (
                  <span key={i} className="px-2 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase tracking-wider rounded-md border border-emerald-100">
                    {entity}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-black/5 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-amber-600">
                <AlertCircle className="w-5 h-5" />
                <h3 className="font-semibold">Content Gaps</h3>
              </div>
              <ul className="space-y-2">
                {report.contentGaps.map((gap, i) => (
                  <li key={i} className="text-sm text-black/70 flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-200 mt-1.5 shrink-0" />
                    {gap}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Step 2: Content Generation */}
        {report && (
          <section className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center font-bold">2</div>
              <div>
                <h2 className="text-2xl font-semibold tracking-tight">Content Generation</h2>
                <p className="text-black/50 text-sm">Enter your target keyword to generate a superior SEO article.</p>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-8 shadow-sm border border-black/5 space-y-6">
              <div className="relative">
                <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
                <input
                  type="text"
                  placeholder="e.g., Best CRM for Real Estate 2024"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  className="w-full pl-11 pr-4 py-4 bg-[#f9f9f9] border border-black/5 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/5 transition-all text-lg font-medium"
                />
              </div>

              <button
                onClick={onGenerate}
                disabled={isGenerating || !keyword}
                className="w-full bg-black text-white py-4 rounded-xl font-semibold hover:bg-black/80 transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-lg"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating Masterpiece...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Generate SEO Optimized Article
                  </>
                )}
              </button>
            </div>
          </section>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-center gap-3 text-red-600 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0" />
            {error}
          </div>
        )}

        {/* Article Result */}
        {article && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            {/* Metadata Card */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-black/5 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-black/40">SEO Title</label>
                    <p className="text-lg font-semibold leading-tight">{article.seoTitle}</p>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-black/40">Meta Description</label>
                    <p className="text-sm text-black/60 leading-relaxed">{article.metaDescription}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between gap-4">
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-widest text-black/40">URL Slug</label>
                      <p className="text-sm font-mono text-black/50">/{article.urlSlug}</p>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-widest text-black/40">Search Intent</label>
                      <p className="text-sm font-medium px-2 py-0.5 bg-black/5 rounded capitalize">{article.searchIntent}</p>
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-black/40">Target Keyword</label>
                    <p className="text-sm font-semibold">{article.targetKeyword}</p>
                  </div>
                </div>
              </div>

              <div className="h-px bg-black/5" />

              <div className="space-y-4">
                <label className="text-[10px] font-bold uppercase tracking-widest text-black/40">Entities Used</label>
                <div className="flex flex-wrap gap-2">
                  {article.entityList.map((entity, i) => (
                    <span key={i} className="px-2 py-1 bg-black/5 text-black/60 text-[10px] font-medium rounded">
                      {entity}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Article Content */}
            <div className="bg-white rounded-3xl p-12 shadow-sm border border-black/5 prose prose-slate max-w-none">
              <div className="mb-12 pb-8 border-b border-black/5">
                <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-black/30 mb-4 flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  Article Outline
                </h2>
                <div className="text-black/60 text-sm whitespace-pre-wrap leading-relaxed">
                  {article.outline}
                </div>
              </div>

              <div className="markdown-body">
                <Markdown>{article.fullArticle}</Markdown>
              </div>

              {/* FAQ Section */}
              <div className="mt-20 pt-12 border-t border-black/5">
                <h3 className="text-2xl font-bold tracking-tight mb-8">People Also Ask</h3>
                <div className="space-y-6">
                  {article.faq.map((item, i) => (
                    <div key={i} className="p-6 bg-[#f9f9f9] rounded-2xl border border-black/5">
                      <h4 className="font-bold text-lg mb-2 flex items-center gap-3">
                        <ChevronRight className="w-5 h-5 text-black/20" />
                        {item.question}
                      </h4>
                      <p className="text-black/60 leading-relaxed pl-8">{item.answer}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="max-w-5xl mx-auto px-6 py-12 border-t border-black/5 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2 opacity-30">
          <Sparkles className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-widest">Semantic SEO Architect</span>
        </div>
        <p className="text-xs text-black/30">Powered by Gemini 3.1 Pro & Topical Authority Frameworks</p>
      </footer>
    </div>
  );
}
