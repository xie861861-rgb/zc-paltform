
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MOCK_ASSETS, DISTRICTS, ASSET_TYPES } from '../constants';
import { Asset } from '../types';

const AssetMatching: React.FC = () => {
  const [filterDistrict, setFilterDistrict] = useState('全部');
  const [filterType, setFilterType] = useState('全部');
  const navigate = useNavigate();

  const filteredAssets = MOCK_ASSETS.filter(a => {
    return (filterDistrict === '全部' || a.district === filterDistrict) &&
           (filterType === '全部' || a.type === filterType);
  });

  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-12">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">高融资空间资产匹配 (Value Matching)</h1>
            <p className="text-slate-600">基于您的资质与融资需求，自动筛选深圳区域高性价比标的。</p>
          </div>
          <div className="flex flex-wrap gap-4">
             <select 
              className="px-4 py-2 bg-white rounded-lg border border-slate-200 text-sm font-bold text-slate-700 shadow-sm focus:ring-2 focus:ring-blue-500 outline-none"
              value={filterDistrict}
              onChange={(e) => setFilterDistrict(e.target.value)}
             >
                <option value="全部">所有区域</option>
                {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
             </select>
             <select 
              className="px-4 py-2 bg-white rounded-lg border border-slate-200 text-sm font-bold text-slate-700 shadow-sm focus:ring-2 focus:ring-blue-500 outline-none"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
             >
                <option value="全部">所有类型</option>
                {ASSET_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
             </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Smart Subscription Card - Integrated into the grid */}
          <div className="bg-blue-600 rounded-[2rem] p-8 text-white flex flex-col justify-between shadow-xl shadow-blue-200 order-first lg:order-none">
             <div>
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-2xl mb-6 shadow-inner">🔔</div>
                <h3 className="text-xl font-black mb-4 leading-tight">未发现心仪资产？<br/>开启智能推送</h3>
                <p className="text-sm text-blue-100 leading-relaxed font-medium">
                  我们的 AI 每天扫描超过 500+ 个物权交易项，订阅后我们将根据您的行业评分，在第一时间为您锁定最高杠杆率资产。
                </p>
             </div>
             <button className="mt-8 bg-white text-blue-600 py-4 rounded-2xl font-black text-sm hover:bg-blue-50 transition-colors shadow-lg">
               订阅行业定向资产周报
             </button>
          </div>

          {filteredAssets.map((asset) => (
            <div key={asset.id} className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-slate-100 flex flex-col group">
              <div className="relative h-48 overflow-hidden">
                <img 
                  src={`https://picsum.photos/seed/${asset.id}/400/300`} 
                  alt={asset.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4 bg-blue-600 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg">
                  {asset.type}
                </div>
                <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur px-3 py-1.5 rounded-xl text-[10px] font-black text-blue-600 shadow-xl border border-white/20">
                  净融资空间: {asset.netFinancingSpace}M
                </div>
              </div>
              <div className="p-6 flex-grow flex flex-col">
                <h3 className="text-lg font-bold text-slate-900 mb-2 line-clamp-1">{asset.title}</h3>
                <p className="text-xs text-slate-500 mb-4 flex items-center gap-1 font-medium">
                  <span>📍</span> {asset.location}
                </p>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="text-[10px] text-slate-400 uppercase font-black mb-1">底价</div>
                    <div className="text-base font-black text-slate-900">¥{asset.startingPrice}万</div>
                  </div>
                  <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100">
                    <div className="text-[10px] text-blue-400 uppercase font-black mb-1">评估价</div>
                    <div className="text-base font-black text-blue-600">¥{asset.appraisalPrice}万</div>
                  </div>
                </div>
                <div className="space-y-3 mb-6 flex-grow">
                  <div className="text-xs bg-slate-50 p-4 rounded-2xl border border-slate-100 italic text-slate-600 font-medium leading-relaxed">
                    "{asset.advantage}"
                  </div>
                </div>
                <button 
                  onClick={() => navigate(`/report/${asset.id}`)}
                  className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-sm hover:bg-blue-600 transition-all shadow-md active:scale-95"
                >
                  生成决策报告
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredAssets.length === 0 && (
          <div className="text-center py-24 bg-white rounded-3xl border-2 border-dashed border-slate-200 mt-12">
            <div className="text-4xl mb-4 opacity-30">🔍</div>
            <p className="text-slate-400 font-bold">暂无符合条件的标的，请尝试调整筛选条件。</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssetMatching;
