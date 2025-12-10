import React from 'react';
import { AuthorityInfo } from '../types';
import { Building, Droplets, Zap, Flame, Landmark } from 'lucide-react';

interface AuthorityGuideProps {
  authorities: AuthorityInfo;
  city: string;
}

const AuthorityGuide: React.FC<AuthorityGuideProps> = ({ authorities, city }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
            <span className="w-1 h-6 bg-slate-600 rounded-full block"></span>
            Jurisdiction & Authorities
        </h3>
        <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded">
            {city} Zone
        </span>
      </div>

      <div className="space-y-4">
        {/* Development Authority */}
        <div className="flex items-center gap-4 p-3 rounded-lg border border-indigo-100 bg-indigo-50/50">
            <div className="p-2 bg-indigo-100 rounded-lg">
                <Landmark className="w-5 h-5 text-indigo-700" />
            </div>
            <div>
                <p className="text-[10px] uppercase font-bold text-indigo-400">Plan Approval</p>
                <p className="text-sm font-bold text-slate-900">{authorities.development}</p>
            </div>
        </div>

        {/* City Corp */}
        <div className="flex items-center gap-4 p-3 rounded-lg border border-slate-100 bg-slate-50">
            <div className="p-2 bg-slate-200 rounded-lg">
                <Building className="w-5 h-5 text-slate-700" />
            </div>
            <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Local Govt</p>
                <p className="text-sm font-bold text-slate-900">{authorities.cityCorp}</p>
            </div>
        </div>

        {/* Power */}
        <div className="flex items-center gap-4 p-3 rounded-lg border border-amber-100 bg-amber-50/50">
            <div className="p-2 bg-amber-100 rounded-lg">
                <Zap className="w-5 h-5 text-amber-600" />
            </div>
            <div>
                <p className="text-[10px] uppercase font-bold text-amber-400">Electricity</p>
                <p className="text-sm font-bold text-slate-900">{authorities.power}</p>
            </div>
        </div>

        {/* Water */}
        <div className="flex items-center gap-4 p-3 rounded-lg border border-blue-100 bg-blue-50/50">
            <div className="p-2 bg-blue-100 rounded-lg">
                <Droplets className="w-5 h-5 text-blue-600" />
            </div>
            <div>
                <p className="text-[10px] uppercase font-bold text-blue-400">Water & Sewer</p>
                <p className="text-sm font-bold text-slate-900">{authorities.water}</p>
            </div>
        </div>
        
        {/* Gas */}
        <div className="flex items-center gap-4 p-3 rounded-lg border border-rose-100 bg-rose-50/50 opacity-75">
            <div className="p-2 bg-rose-100 rounded-lg">
                <Flame className="w-5 h-5 text-rose-600" />
            </div>
            <div>
                <p className="text-[10px] uppercase font-bold text-rose-400">Gas Connection</p>
                <p className="text-sm font-bold text-slate-900">{authorities.gas}</p>
            </div>
        </div>

      </div>
      
      <div className="mt-auto pt-4 border-t border-slate-100">
         <p className="text-[10px] text-slate-400">
            *Ensure specific ward location for precise zonal office.
         </p>
      </div>
    </div>
  );
};

export default AuthorityGuide;