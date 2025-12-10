import React from 'react';
import { Building2, Ruler, BookOpen, Printer, ArrowLeft } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  showReport?: boolean;
  onBack?: () => void;
  onPrint?: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, showReport, onBack, onPrint }) => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="bg-blue-600 p-2 rounded-lg cursor-pointer" onClick={onBack}>
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">Nirnoy</h1>
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Consultant AI</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
                <div className="hidden md:flex items-center space-x-6 mr-2">
                    <span className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600 cursor-pointer">
                        <BookOpen className="w-4 h-4" /> BNBC 2020
                    </span>
                    <span className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600 cursor-pointer">
                        <Ruler className="w-4 h-4" /> Calculations
                    </span>
                </div>
                
                {showReport ? (
                    <div className="flex items-center gap-2">
                        <button 
                            onClick={onBack}
                            className="flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-slate-900 px-4 py-2 rounded-lg transition-colors"
                        >
                            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
                        </button>
                        <button 
                            onClick={onPrint}
                            className="flex items-center gap-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition-colors shadow-sm active:scale-95"
                        >
                            <Printer className="w-4 h-4" /> 
                            Print Now
                        </button>
                    </div>
                ) : (
                    <button 
                        onClick={onPrint} // This now triggers print of dashboard if report not open, or could be used to open report
                        className="flex items-center gap-2 text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 px-4 py-2 rounded-lg transition-colors shadow-sm active:scale-95 opacity-50 cursor-not-allowed hidden md:flex"
                        title="Open Report First"
                    >
                        <Printer className="w-4 h-4" /> 
                        <span className="hidden sm:inline">Print Dashboard</span>
                    </button>
                )}
            </div>
          </div>
        </div>
      </nav>
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full print:p-0 print:m-0 print:w-full print:max-w-none">
        {children}
      </main>

      <footer className="bg-slate-900 text-slate-400 py-12 mt-12 print:hidden">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="mb-2">Adhering to Bangladesh National Building Code (BNBC) & Imarat Nirman Bidhimala</p>
          <p className="text-sm">© {new Date().getFullYear()} Nirnoy Construction Consultants. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;