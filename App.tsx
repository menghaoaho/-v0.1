
import React, { useState, useCallback, useMemo } from 'react';
import { parseInputLine, calculateQuotation } from './logic';
import { QuotationResult, ComboType } from './types';
import { 
  ClipboardCopy, 
  FileText, 
  Trash2, 
  CheckCircle, 
  AlertCircle, 
  HelpCircle, 
  BookOpen, 
  Layers, 
  Warehouse, 
  Sparkles, 
  ArrowRight,
  Info,
  Hash
} from 'lucide-react';

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [results, setResults] = useState<QuotationResult[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const processInput = useCallback(() => {
    const lines = inputText.split('\n');
    const newResults = lines
      .map(line => parseInputLine(line))
      .filter((input): input is NonNullable<typeof input> => input !== null)
      .map(input => calculateQuotation(input));
    
    setResults(newResults);
  }, [inputText]);

  const clearAll = () => {
    setInputText('');
    setResults([]);
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const copyAllResults = () => {
    const allText = results.map(r => r.outputString).join('\n');
    navigator.clipboard.writeText(allText);
  };

  const stats = useMemo(() => {
    return {
      total: results.length,
      valid: results.filter(r => r.isValid).length,
      invalid: results.filter(r => !r.isValid).length,
    };
  }, [results]);

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Header */}
      <header className="bg-[#1e293b] text-white py-6 px-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-500 rounded-2xl shadow-lg shadow-indigo-500/20">
              <BookOpen className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
                图书报价助手 
                <span className="bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded text-xs font-bold uppercase tracking-widest border border-indigo-500/30">
                  Pro Edition
                </span>
              </h1>
              <p className="text-slate-400 text-sm mt-0.5">自动化识别、判定与精确加价引擎</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={clearAll}
              className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-xl transition-all text-sm font-semibold border border-slate-600/50"
            >
              <Trash2 className="w-4 h-4" />
              清空
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto mt-8 px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Input Area */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white rounded-[2rem] shadow-sm border border-slate-200 p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-slate-100 rounded-lg">
                  <FileText className="w-4 h-4 text-slate-600" />
                </div>
                <h2 className="font-bold text-slate-800">数据源粘贴</h2>
              </div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">支持批量行</span>
            </div>
            <textarea
              className="w-full h-80 p-5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 resize-none font-mono text-xs leading-relaxed outline-none transition-all placeholder:text-slate-300"
              placeholder={`格式：款式编码 商品编码 商品名称 定价 成本价\n\n示例：\nT-DF-DZ-661 BP-0014 家有住校生+法律启蒙 247.6 17.3`}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
            <button
              onClick={processInput}
              disabled={!inputText.trim()}
              className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold py-4 px-6 rounded-2xl shadow-lg shadow-indigo-600/20 transform active:scale-[0.98] transition-all flex items-center justify-center gap-3 group"
            >
              <Sparkles className="w-5 h-5 group-hover:animate-pulse" />
              生成报价单
            </button>
          </section>

          {/* Logic Summary Cards */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-col gap-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase">本仓判定</span>
              <span className="text-sm font-semibold text-slate-700">字母-短数字 (X-001)</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-col gap-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase">定制判定</span>
              <span className="text-sm font-semibold text-slate-700">编码包含 "DZ"</span>
            </div>
          </div>
        </div>

        {/* Results Area */}
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-white rounded-[2rem] shadow-sm border border-slate-200 min-h-[600px] flex flex-col overflow-hidden">
            <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-4">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-indigo-500" />
                  处理结果
                </h3>
                {stats.total > 0 && (
                  <div className="flex gap-2">
                    <div className="px-2 py-0.5 bg-indigo-600 text-white text-[10px] font-bold rounded-full">
                      {stats.total} 条
                    </div>
                  </div>
                )}
              </div>
              {results.length > 0 && (
                <button 
                  onClick={copyAllResults}
                  className="bg-white text-indigo-600 hover:bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-sm"
                >
                  <ClipboardCopy className="w-3.5 h-3.5" />
                  全部复制
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto max-h-[800px] p-6 space-y-4">
              {results.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center py-20">
                  <div className="p-6 bg-slate-50 rounded-full mb-4">
                    <Info className="w-12 h-12 text-slate-200" />
                  </div>
                  <p className="text-slate-400 text-sm font-medium">暂无数据，请在左侧输入信息</p>
                </div>
              ) : (
                results.map((res, idx) => (
                  <div 
                    key={res.id} 
                    className={`relative p-6 rounded-3xl border transition-all ${
                      res.isValid 
                        ? 'bg-white border-slate-100 hover:border-indigo-200 shadow-sm hover:shadow-md' 
                        : 'bg-red-50 border-red-100'
                    }`}
                  >
                    {/* Header: Tags */}
                    <div className="flex flex-wrap items-center gap-2 mb-4">
                      <span className={`px-2.5 py-1 text-[10px] font-black rounded-lg border ${
                        res.isCustom ? 'bg-amber-50 text-amber-600 border-amber-200' : 'bg-slate-50 text-slate-500 border-slate-200'
                      }`}>
                        {res.isCustom ? '定制' : '常规'}
                      </span>
                      <span className={`px-2.5 py-1 text-[10px] font-black rounded-lg border flex items-center gap-1 ${
                        res.warehouse === '本仓' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-sky-50 text-sky-600 border-sky-200'
                      }`}>
                        <Warehouse className="w-3 h-3" />
                        {res.warehouse}
                      </span>
                      <span className="px-2.5 py-1 bg-indigo-50 text-indigo-600 border border-indigo-200 text-[10px] font-black rounded-lg">
                        {res.combo}
                      </span>
                      <span className="px-2.5 py-1 bg-slate-800 text-white text-[10px] font-black rounded-lg ml-auto">
                        {res.quantity} 款
                      </span>
                    </div>

                    {/* Step-by-Step Breakdown */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5 p-4 bg-slate-50/50 rounded-2xl border border-slate-100">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          <Hash className="w-3 h-3" /> 数量识别
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {res.bookTitles.map((title, tIdx) => (
                            <span key={tIdx} className="bg-white px-2 py-0.5 rounded border border-slate-200 text-[11px] text-slate-600">
                              {title}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          <Layers className="w-3 h-3" /> 报价计算
                        </div>
                        <div className="flex items-center gap-2 font-mono text-sm text-slate-700">
                          <span>{res.input.costPrice}</span>
                          <span className="text-slate-300 font-sans text-xs">+</span>
                          <span className="text-indigo-600 font-bold">{res.markup}</span>
                          <ArrowRight className="w-3 h-3 text-slate-300" />
                          <span className="bg-indigo-600 text-white px-2 py-0.5 rounded-md text-xs font-bold">{res.finalPrice}</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Final Output Row */}
                    <div className="flex items-end justify-between gap-4">
                      <div className="flex-1">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">标准输出</div>
                        <div className={`p-4 rounded-xl font-medium leading-relaxed break-all transition-all ${
                          res.isValid ? 'bg-slate-900 text-slate-100' : 'bg-red-100 text-red-700'
                        }`}>
                          {res.outputString}
                        </div>
                      </div>
                      <button 
                        onClick={() => copyToClipboard(res.outputString, idx)}
                        className={`mb-1 p-3 rounded-xl transition-all shadow-lg ${
                          copiedIndex === idx 
                            ? 'bg-emerald-500 text-white shadow-emerald-500/20' 
                            : 'bg-white text-slate-400 hover:text-indigo-600 border border-slate-200'
                        }`}
                        title="复制结果"
                      >
                        {copiedIndex === idx ? <CheckCircle className="w-5 h-5" /> : <ClipboardCopy className="w-5 h-5" />}
                      </button>
                    </div>

                    {res.error && (
                      <div className="mt-4 flex items-center gap-2 text-red-600 text-xs font-bold">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {res.error}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </main>

      <footer className="max-w-6xl mx-auto mt-12 px-6">
        <div className="bg-white rounded-3xl p-8 border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-6">
           <div className="flex items-center gap-4">
              <div className="p-3 bg-slate-100 rounded-2xl">
                <Info className="w-6 h-6 text-slate-400" />
              </div>
              <div>
                <h4 className="font-bold text-slate-800">业务规则参考</h4>
                <p className="text-slate-500 text-sm">加价逻辑已针对当前图书批发标准优化</p>
              </div>
           </div>
           <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 bg-slate-50 text-slate-500 text-xs font-bold rounded-lg border border-slate-100">纯外仓: +0.5/0.5/0.8</span>
              <span className="px-3 py-1 bg-slate-50 text-slate-500 text-xs font-bold rounded-lg border border-slate-100">纯本仓: +2.5/3.0/4.0</span>
              <span className="px-3 py-1 bg-slate-50 text-slate-500 text-xs font-bold rounded-lg border border-slate-100">定制外: +1.5</span>
              <span className="px-3 py-1 bg-slate-50 text-slate-500 text-xs font-bold rounded-lg border border-slate-100">定制本: +3.5/4.0</span>
           </div>
        </div>
        <p className="text-center text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-8">
          &copy; 2024 图书报价助手 - 企业级报价引擎
        </p>
      </footer>
    </div>
  );
};

export default App;
