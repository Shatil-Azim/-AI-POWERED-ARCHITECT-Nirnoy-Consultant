import React, { useState } from 'react';
import { FinancialSpecs } from '../types';
import { TrendingUp, Banknote, AlertCircle, HelpCircle, Landmark, PieChart } from 'lucide-react';

interface FinancialAnalyzerProps {
  financial: FinancialSpecs;
}

const FinancialAnalyzer: React.FC<FinancialAnalyzerProps> = ({ financial }) => {
  const [showLoan, setShowLoan] = useState(false);
  const [interestRate, setInterestRate] = useState(9); // 9% default
  const [loanTenure, setLoanTenure] = useState(15); // 15 years

  const formatCurrency = (amount: number) => {
    if (amount > 10000000) {
        return `৳${(amount / 10000000).toFixed(2)} Cr`;
    }
    return `৳${(amount / 100000).toFixed(2)} Lac`;
  };

  const formatMoney = (amount: number) => {
      return new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);
  };

  const isProfitable = financial.estimatedProfit > 0;

  // Ratios for Visual Bar
  const landRatio = (financial.estimatedLandValue / financial.totalProjectCost) * 100;
  const buildRatio = 100 - landRatio;

  // Loan Logic (70% of Construction Cost)
  const loanAmount = financial.estimatedConstructionCost * 0.70;
  const monthlyRate = interestRate / 12 / 100;
  const months = loanTenure * 12;
  const emi = (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-full flex flex-col">
       <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
            <span className="w-1 h-6 bg-emerald-500 rounded-full block"></span>
            Financial Projection
        </h3>
        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded uppercase tracking-wider">
            Feasibility
        </span>
      </div>

      {financial.isDefaultLandPrice && (
        <div className="mb-4 flex items-start gap-2 bg-yellow-50 p-2 rounded-lg border border-yellow-200 print:border-slate-300 print:bg-white">
          <AlertCircle className="w-3 h-3 text-yellow-600 mt-0.5 flex-shrink-0" />
          <p className="text-[10px] text-yellow-800 leading-tight print:text-black">
             Using market avg land price ({financial.landPriceUsed} Lac/k). Edit inputs for precision.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
          {/* Main Profit Card */}
          <div className="bg-slate-900 rounded-xl p-5 text-white relative overflow-hidden print:bg-white print:text-black print:border-2 print:border-slate-300 print:shadow-none">
             <div className="absolute right-0 top-0 p-6 opacity-5 print:opacity-0">
                 <TrendingUp className="w-32 h-32" />
             </div>
             <div className="relative z-10">
                 <p className="text-slate-400 text-xs font-medium uppercase mb-1 print:text-slate-600">Net Profit Estimate</p>
                 <h2 className={`text-3xl font-bold ${isProfitable ? 'text-emerald-400 print:text-emerald-700' : 'text-red-400 print:text-red-700'}`}>
                     {formatCurrency(financial.estimatedProfit)}
                 </h2>
                 <div className="mt-3 pt-3 border-t border-slate-700 print:border-slate-200 flex justify-between items-center">
                      <span className="text-xs text-slate-400 print:text-slate-700">ROI</span>
                      <span className={`text-sm font-bold px-2 py-0.5 rounded ${isProfitable ? 'bg-emerald-900 text-emerald-400 border border-emerald-700 print:bg-emerald-100 print:text-emerald-800 print:border-emerald-200' : 'bg-red-900 text-red-300'}`}>
                        {financial.roiPercent.toFixed(1)}%
                      </span>
                 </div>
             </div>
          </div>

          {/* Investment Breakdown */}
          <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
             <div className="flex justify-between items-end mb-2">
                 <h4 className="text-xs font-bold text-slate-700 uppercase flex items-center gap-1">
                     <PieChart className="w-3 h-3" /> Cost Structure
                 </h4>
                 <span className="text-xs font-bold text-slate-900">{formatCurrency(financial.totalProjectCost)}</span>
             </div>
             
             {/* Visual Bar */}
             <div className="flex h-2 rounded-full overflow-hidden mb-2">
                 <div className="bg-slate-400" style={{ width: `${landRatio}%` }}></div>
                 <div className="bg-orange-400" style={{ width: `${buildRatio}%` }}></div>
             </div>

             <div className="flex justify-between text-[10px] font-medium text-slate-500">
                 <div className="flex items-center gap-1">
                     <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                     Land ({Math.round(landRatio)}%)
                 </div>
                 <div className="flex items-center gap-1">
                     <span className="w-2 h-2 rounded-full bg-orange-400"></span>
                     Construction ({Math.round(buildRatio)}%)
                 </div>
             </div>
          </div>
          
          <div className="bg-slate-50 rounded-lg p-3 border border-slate-200 flex justify-between items-center">
              <div>
                 <p className="text-[10px] uppercase font-bold text-slate-400">Potential Revenue</p>
                 <p className="text-sm font-bold text-slate-900">{formatCurrency(financial.totalProjectedRevenue)}</p>
              </div>
              <div className="text-right">
                 <p className="text-[10px] uppercase font-bold text-slate-400">Sale Rate</p>
                 <p className="text-sm font-bold text-slate-900">~{financial.estimatedSaleValuePerSft}/sft</p>
              </div>
          </div>

          {/* Loan Section */}
          <div className="mt-1 print:hidden">
             <button 
                onClick={() => setShowLoan(!showLoan)}
                className="w-full flex items-center justify-center gap-2 text-xs font-bold text-slate-500 hover:text-blue-600 bg-white hover:bg-blue-50 py-2 rounded border border-slate-200 hover:border-blue-200 transition-all shadow-sm"
             >
                <Landmark className="w-3 h-3" /> 
                {showLoan ? 'Hide Loan Estimator' : 'Construction Loan EMI'}
             </button>
             
             {showLoan && (
                 <div className="mt-3 bg-blue-50/50 rounded-lg p-3 border border-blue-100 animate-in fade-in slide-in-from-top-2">
                    <div className="flex justify-between items-center mb-2 border-b border-blue-100 pb-2">
                        <span className="text-xs font-bold text-blue-800">Loan (70% Const.)</span>
                        <span className="text-xs font-bold text-slate-900">{formatCurrency(loanAmount)}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mb-3">
                        <div>
                            <label className="text-[10px] text-slate-500 block mb-1">Interest (%)</label>
                            <input 
                                type="number" 
                                value={interestRate}
                                onChange={(e) => setInterestRate(Number(e.target.value))}
                                className="w-full text-xs p-1 rounded border border-slate-300 focus:border-blue-500 outline-none" 
                            />
                        </div>
                        <div>
                            <label className="text-[10px] text-slate-500 block mb-1">Years</label>
                            <input 
                                type="number" 
                                value={loanTenure}
                                onChange={(e) => setLoanTenure(Number(e.target.value))}
                                className="w-full text-xs p-1 rounded border border-slate-300 focus:border-blue-500 outline-none" 
                            />
                        </div>
                    </div>
                    <div className="bg-white p-2 rounded border border-blue-200 flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-500 uppercase">Monthly EMI</span>
                        <span className="text-sm font-bold text-blue-700">{formatMoney(emi)}</span>
                    </div>
                 </div>
             )}
          </div>
      </div>
    </div>
  );
};

export default FinancialAnalyzer;