import React, { useState } from 'react';
import { ProjectParams, CalculationResult } from '../types';
import { generateDesignConsultation } from '../services/geminiService';
import { Bot, Sparkles, Loader2, AlertTriangle, FileText, Lightbulb } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface AiConsultantProps {
  params: ProjectParams;
  metrics: CalculationResult;
}

const AiConsultant: React.FC<AiConsultantProps> = ({ params, metrics }) => {
  const [advice, setAdvice] = useState<string | null>(null);
  const [loadingAdvice, setLoadingAdvice] = useState(false);

  const handleConsult = async () => {
    setLoadingAdvice(true);
    const result = await generateDesignConsultation(params, metrics);
    setAdvice(result);
    setLoadingAdvice(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-indigo-100 p-8 mt-8 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full -translate-y-1/2 translate-x-1/2 opacity-50 pointer-events-none"></div>

      <div className="relative z-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
                    <Bot className="w-7 h-7 text-white" />
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Chief Architect AI</h2>
                    <p className="text-slate-500 text-sm">Strategic Brief • Tax Planning • Value Engineering</p>
                </div>
            </div>
            
             <button 
                onClick={handleConsult}
                disabled={loadingAdvice}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold py-2.5 px-6 rounded-lg transition-all shadow-md"
            >
                {loadingAdvice ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                {advice ? 'Update Strategy' : 'Generate Strategy'}
            </button>
        </div>

        {/* Initial Empty State */}
        {!advice && !loadingAdvice && (
             <div className="p-8 bg-slate-50 rounded-xl border border-dashed border-slate-300 flex flex-col items-center text-center">
                <Lightbulb className="w-10 h-10 text-indigo-300 mb-3" />
                <h3 className="text-lg font-medium text-slate-900 mb-2">Unlock Hidden Value</h3>
                <p className="text-slate-500 max-w-lg">
                    Our AI Consultant analyzes your specific plot ({params.landAreaKatha} katha in {params.areaZone}) to find tax saving opportunities, optimal unit mixes, and construction cost hacks.
                </p>
             </div>
        )}

        {/* Text Advice Section */}
        {advice && (
          <div className="prose prose-slate prose-indigo max-w-none animate-in fade-in slide-in-from-bottom-2 duration-700">
             <div className="bg-indigo-50 border-l-4 border-indigo-500 p-4 mb-6 rounded-r-lg flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-indigo-800 m-0">
                    <strong>Note:</strong> This strategic brief adheres to BNBC 2020 guidelines but does not replace official architectural drawings required for RAJUK/CDA approval.
                </p>
             </div>
             <ReactMarkdown 
                components={{
                    h1: ({node, ...props}) => <h1 className="text-2xl font-bold text-slate-900 mt-6 mb-4" {...props} />,
                    h2: ({node, ...props}) => <h2 className="text-xl font-bold text-slate-800 mt-8 mb-4 border-b pb-2 flex items-center gap-2" {...props} />,
                    h3: ({node, ...props}) => <h3 className="text-lg font-bold text-indigo-700 mt-6 mb-2" {...props} />,
                    ul: ({node, ...props}) => <ul className="list-disc list-inside space-y-2 text-slate-700 mb-4 bg-slate-50 p-4 rounded-lg border border-slate-100" {...props} />,
                    li: ({node, ...props}) => <li className="ml-4" {...props} />,
                    p: ({node, ...props}) => <p className="text-slate-700 leading-relaxed mb-4" {...props} />,
                    strong: ({node, ...props}) => <strong className="font-bold text-indigo-900" {...props} />
                }}
             >
                 {advice}
             </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
};

export default AiConsultant;