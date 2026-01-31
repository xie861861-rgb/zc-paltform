
import React, { useEffect, useState } from 'react';
import { getMarketInsights } from '../services/gemini';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';

const DataInsights: React.FC = () => {
  const [insightText, setInsightText] = useState('正在加载 AI 市场洞察...');
  
  useEffect(() => {
    getMarketInsights().then(setInsightText);
  }, []);

  const districtData = [
    { name: '南山区', value: 450, color: '#3b82f6' },
    { name: '福田区', value: 380, color: '#2563eb' },
    { name: '宝安区', value: 320, color: '#1d4ed8' },
    { name: '龙华区', value: 240, color: '#1e40af' },
    { name: '罗湖区', value: 150, color: '#1e3a8a' },
  ];

  const valueGrowth = [
    { month: '1月', value: 100 },
    { month: '2月', value: 120 },
    { month: '3月', value: 115 },
    { month: '4月', value: 145 },
    { month: '5月', value: 160 },
    { month: '6月', value: 185 },
  ];

  return (
    <div className="bg-white min-h-screen py-16 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row gap-12 mb-20">
          <div className="md:w-1/2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-[10px] font-black mb-6 uppercase tracking-widest border border-blue-100">
              Judicial Big Data Insights
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-8 leading-tight">
              洞察司法标的中的<br/><span className="text-blue-600">资产价值蓝海</span>
            </h1>
            <p className="text-slate-500 font-medium leading-relaxed mb-10">
              智策云通过对深圳全市司法交易标的的深度挖掘，结合 AI 评估模型，为您呈现最具融资溢价空间的区域与资产分布图谱。
            </p>
            
            <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-6 opacity-10 text-5xl font-black">AI</div>
               <h3 className="text-sm font-bold mb-4 flex items-center gap-2 text-blue-400">
                 <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse"></span>
                 AI 市场洞察观点
               </h3>
               <p className="text-sm font-medium leading-loose opacity-80 italic">
                 "{insightText}"
               </p>
               <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between">
                  <span className="text-[10px] font-bold opacity-40 uppercase">数据更新日期: 2026.02.12</span>
                  <button className="text-[10px] font-bold text-blue-400 hover:underline">查看完整市场月报 →</button>
               </div>
            </div>
          </div>

          <div className="md:w-1/2 bg-[#f8fafc] p-10 rounded-[3rem] border border-slate-100">
             <h3 className="text-xl font-black text-slate-900 mb-10">深圳各区域司法资产标的分布</h3>
             <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={districtData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 'bold', fill: '#64748b' }} width={60} />
                    <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                    <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                      {districtData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
             </div>
             <div className="mt-10 grid grid-cols-2 gap-4">
                <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100">
                   <div className="text-[10px] font-black text-slate-400 uppercase mb-2">最具价值区域</div>
                   <div className="text-lg font-black text-blue-600">南山区科技园</div>
                </div>
                <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100">
                   <div className="text-[10px] font-black text-slate-400 uppercase mb-2">平均折扣率</div>
                   <div className="text-lg font-black text-green-600">22% - 35%</div>
                </div>
             </div>
          </div>
        </div>

        {/* Global Market Map Section Simulation */}
        <div className="bg-slate-900 rounded-[3.5rem] p-12 md:p-20 text-white relative overflow-hidden">
           <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 to-indigo-900/20 pointer-events-none"></div>
           <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                 <h2 className="text-3xl font-black mb-8 leading-tight">全要素流动性指数<br/>(Liquidity Index)</h2>
                 <p className="text-slate-400 font-medium mb-12">
                   智策云独有的 Liquidity Index 衡量了资产在深圳商业银行体系内的接受度与变现速度，是企业获取流动性支持的核心参考维度。
                 </p>
                 <div className="space-y-6">
                    {[
                      { label: '住宅资产指数', value: 94, color: 'bg-blue-500' },
                      { label: '工业厂房指数', value: 82, color: 'bg-indigo-500' },
                      { label: '商业办公指数', value: 76, color: 'bg-blue-400' },
                    ].map((idx, i) => (
                      <div key={i}>
                        <div className="flex justify-between text-xs font-bold mb-2">
                           <span className="opacity-60">{idx.label}</span>
                           <span>{idx.value} / 100</span>
                        </div>
                        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                           <div className={`h-full ${idx.color}`} style={{ width: `${idx.value}%` }}></div>
                        </div>
                      </div>
                    ))}
                 </div>
              </div>
              <div className="bg-white/5 backdrop-blur-xl p-10 rounded-[2.5rem] border border-white/10">
                 <h4 className="font-bold mb-8 text-sm opacity-60 uppercase tracking-widest">司法溢价标的价值走势</h4>
                 <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                       <AreaChart data={valueGrowth}>
                          <defs>
                            <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                          <XAxis dataKey="month" stroke="#ffffff40" tick={{ fontSize: 10, fontWeight: 'bold' }} axisLine={false} tickLine={false} />
                          <YAxis hide />
                          <Tooltip contentStyle={{ backgroundColor: '#0b0f19', border: 'none', borderRadius: '12px', fontSize: '12px' }} />
                          <Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorVal)" />
                       </AreaChart>
                    </ResponsiveContainer>
                 </div>
                 <div className="mt-8 flex items-center gap-4">
                    <div className="w-3 h-3 bg-blue-500 rounded-full animate-ping"></div>
                    <span className="text-xs font-bold opacity-60">实时预测模型正在处理 2026 Q3 走势...</span>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default DataInsights;
