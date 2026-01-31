
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MOCK_ASSETS } from '../constants';
import { generateDecisionReport } from '../services/gemini';
import { DecisionReport as ReportType, Asset, CompanyInfo, AuditResult, CreditRating } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Radar, RadarChart, PolarGrid, PolarAngleAxis } from 'recharts';

const DecisionReport: React.FC = () => {
  const { assetId } = useParams();
  const navigate = useNavigate();
  const [asset, setAsset] = useState<Asset | null>(null);
  const [report, setReport] = useState<ReportType | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [showCaseStudy, setShowCaseStudy] = useState(false);

  // Simulated detailed company context for bank review
  const company: CompanyInfo = { 
    name: '某智能科技有限公司', 
    creditCode: '91440300XXX', 
    revenue: 50, 
    taxAmount: 2.5, 
    location: '南山',
    debtRatio: 42,
    netProfit: 4.8,
    employeeCount: 120,
    assetTurnover: 1.2
  };
  
  const audit: AuditResult = { rating: CreditRating.A, maxLoanAmount: [800, 1500], riskTips: [], lastAuditDate: '2026-01-30' };

  useEffect(() => {
    const found = MOCK_ASSETS.find(a => a.id === assetId);
    if (!found) {
      navigate('/matching');
      return;
    }
    setAsset(found);

    const loadReport = async () => {
      setLoading(true);
      try {
        const data = await generateDecisionReport(company, audit, found);
        setReport(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    loadReport();
  }, [assetId, navigate]);

  const handleDownload = () => {
    setIsDownloading(true);
    setTimeout(() => {
      setIsDownloading(false);
      setShowCaseStudy(true);
    }, 2000);
  };

  if (loading || !asset || !report) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">智策云 AI 正在多维解析融资模型...</p>
        </div>
      </div>
    );
  }

  const radarData = [
    { subject: '偿债能力', A: 85, fullMark: 100 },
    { subject: '营收规模', A: 70, fullMark: 100 },
    { subject: '盈利表现', A: 75, fullMark: 100 },
    { subject: '资产周转', A: 90, fullMark: 100 },
    { subject: '员工规模', A: 65, fullMark: 100 },
  ];

  return (
    <div className="bg-slate-100 min-h-screen py-12 relative font-sans">
      <div className="max-w-6xl mx-auto px-6">
        {/* Report Header Label */}
        <div className="flex justify-between items-center mb-6">
           <div className="flex gap-2">
              <span className="text-[10px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded font-bold">面向银行经理</span>
              <span className="text-[10px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded font-bold">面向企业高管</span>
              <span className="text-[10px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded font-bold">融资专家审阅</span>
           </div>
           <div className="text-xs text-slate-400 font-medium italic">Confidential - 智策云融资智能系统</div>
        </div>

        <div className="bg-white rounded-[2rem] shadow-2xl overflow-hidden border border-slate-200 mb-12">
          {/* Main Header */}
          <div className="gradient-bg px-10 py-14 text-white relative">
            <div className="absolute top-0 right-0 p-10 opacity-10 text-[10rem] font-bold italic select-none pointer-events-none">REPORT</div>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
              <div>
                <h1 className="text-4xl font-extrabold mb-4 tracking-tight">企业实物资产获取融资深度决策报告</h1>
                <div className="flex flex-wrap items-center gap-4 text-sm opacity-90 font-medium">
                  <span className="bg-white/20 backdrop-blur px-4 py-1.5 rounded-full border border-white/10">主审：{company.name}</span>
                  <span className="bg-white/20 backdrop-blur px-4 py-1.5 rounded-full border border-white/10">标的物：{asset.title}</span>
                  <span className="bg-white/20 backdrop-blur px-4 py-1.5 rounded-full border border-white/10">版本：V2.5.0</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs opacity-60 font-bold tracking-[0.2em] uppercase mb-1">Doc ID</div>
                <div className="text-2xl font-mono font-bold tracking-tighter">ZC-{asset.id}-BANK-2026</div>
              </div>
            </div>
          </div>

          <div className="p-10 md:p-14 space-y-16">
            {/* 1. Corporate Financial Health */}
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-8 flex items-center gap-3">
                <span className="w-2 h-8 bg-blue-600 rounded-full"></span>
                企业经营财务表现 (银行端准入分析)
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: '年度总营收', value: `${company.revenue}M`, desc: '核心还款来源基础' },
                    { label: '资产负债率', value: `${company.debtRatio}%`, desc: '低于行业预警线' },
                    { label: '年度净利润', value: `${company.netProfit}M`, desc: '具备稳健利润留存' },
                    { label: '员工总数', value: `${company.employeeCount}人`, desc: '规模稳定指标优异' },
                  ].map((item, i) => (
                    <div key={i} className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="text-[10px] text-slate-400 font-bold uppercase mb-1 tracking-wider">{item.label}</div>
                      <div className="text-xl font-bold text-slate-900">{item.value}</div>
                      <div className="text-[10px] text-blue-500 mt-1 font-medium">{item.desc}</div>
                    </div>
                  ))}
                </div>
                <div className="h-64 flex justify-center items-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                      <PolarGrid stroke="#e2e8f0" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11 }} />
                      <Radar name="企业画像" dataKey="A" stroke="#2563eb" fill="#3b82f6" fillOpacity={0.5} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>

            {/* 2. Asset Details */}
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-8 flex items-center gap-3">
                <span className="w-2 h-8 bg-blue-600 rounded-full"></span>
                目标标的物权详情与评估
              </h2>
              <div className="bg-slate-50 p-10 rounded-[2rem] border border-slate-100">
                <div className="flex flex-col md:flex-row justify-between mb-8 gap-6 border-b border-slate-200 pb-8">
                  <div className="md:w-1/2">
                    <div className="text-xs text-slate-400 font-bold mb-3 uppercase tracking-wider">物权物理描述</div>
                    <p className="text-sm text-slate-700 leading-relaxed font-medium">{asset.description}</p>
                  </div>
                  <div className="md:w-1/2">
                    <div className="text-xs text-slate-400 font-bold mb-3 uppercase tracking-wider">权属现状分析</div>
                    <p className="text-sm text-slate-700 leading-relaxed font-medium">{report.assetAnalysis.physicalStatus}</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-200/50">
                    <div className="text-[10px] text-slate-400 font-bold uppercase mb-2">公开评估价值</div>
                    <div className="text-2xl font-bold text-slate-900">¥{asset.appraisalPrice}万</div>
                  </div>
                  <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-200/50">
                    <div className="text-[10px] text-slate-400 font-bold uppercase mb-2">预计获取成本(底价)</div>
                    <div className="text-2xl font-bold text-blue-600">¥{asset.startingPrice}万</div>
                  </div>
                  <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-200/50">
                    <div className="text-[10px] text-slate-400 font-bold uppercase mb-2">资产流动性评分</div>
                    <div className="text-2xl font-bold text-green-600">{report.assetAnalysis.liquidityScore} / 10</div>
                  </div>
                </div>
              </div>
            </section>

            {/* 3. Financing Calculation Cards - MATCHING SCREENSHOT */}
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-8 flex items-center gap-3">
                <span className="w-2 h-8 bg-blue-600 rounded-full"></span>
                融资结构与还款精算
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                  { label: '自筹款额 (15%)', value: `${report.downPayment}0000万`, desc: '首期投入资本' },
                  { label: '贷款额度', value: `${report.loanAmount}0000万`, desc: '金融杠杆规模' },
                  { label: '月供总额', value: `¥${report.monthlyPayment.toLocaleString()}`, desc: '经营现金流扣减' },
                  { label: `综合年利息约 ${report.interestRate}%`, value: '0.0425%', desc: '低成本融资红利' }
                ].map((item, i) => (
                  <div key={i} className="bg-blue-600 rounded-2xl p-4 shadow-lg shadow-blue-200/50 flex flex-col h-40">
                    <div className="text-[10px] text-white/70 font-bold mb-2 uppercase tracking-tight">{item.label}</div>
                    <div className="flex-grow flex items-center justify-center bg-white/10 backdrop-blur rounded-xl my-2">
                       <div className="text-2xl font-black text-white">{item.value}</div>
                    </div>
                    <div className="text-[10px] text-white/70 font-medium text-center">{item.desc}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* 4. Strategic Match Sections - MATCHING SCREENSHOT */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Bank Recommendations - Dark Theme */}
              <div className="bg-slate-900 p-8 rounded-[2rem] text-white shadow-xl">
                <h3 className="text-lg font-bold mb-6 flex items-center gap-3">
                  <span className="w-6 h-6 bg-blue-500 rounded flex items-center justify-center text-xs">🏦</span>
                  银行合作建议
                </h3>
                <div className="flex flex-wrap gap-2 mb-6">
                   {report.bankSideInfo.acceptedBanks.slice(0, 3).map((b,i) => (
                     <span key={i} className="bg-white/10 px-4 py-1.5 rounded-full text-xs font-bold border border-white/20">{b}</span>
                   ))}
                </div>
                <p className="text-xs text-slate-400 font-medium leading-relaxed">
                  基于企业当前的 DSCR (偿债覆盖率) 和 LTV ({report.bankSideInfo.typicalLTV}%)，以上银行为首选获批渠道。
                </p>
              </div>

              {/* Expert Insights - Light Blue Theme */}
              <div className="bg-blue-50/80 p-8 rounded-[2rem] border border-blue-100 shadow-sm">
                 <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-3">
                   <span className="w-6 h-6 bg-white rounded flex items-center justify-center text-xs shadow-sm">📊</span>
                   融资专家洞察
                 </h3>
                 <ul className="space-y-4 text-xs font-medium text-slate-700">
                    <li className="flex gap-2 items-center">
                      <span className="text-blue-600">✓</span> 协助匹配经营贷置换方案
                    </li>
                    <li className="flex gap-2 items-center">
                      <span className="text-blue-600">✓</span> 税务筹划优化
                    </li>
                    <li className="flex gap-2 items-center">
                      <span className="text-blue-600">✓</span> 银行准入白名单对接
                    </li>
                 </ul>
              </div>
            </div>

            {/* Final Actions - MATCHING SCREENSHOT */}
            <div className="flex flex-col md:flex-row gap-6 pt-12 border-t border-slate-100">
              <button 
                onClick={handleDownload}
                disabled={isDownloading}
                className="flex-grow bg-blue-600 text-white py-6 rounded-2xl font-black text-lg hover:shadow-xl transition-all flex items-center justify-center gap-3 shadow-lg shadow-blue-200"
              >
                {isDownloading ? (
                   <div className="flex items-center gap-3">
                     <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                     <span>正在生成报告...</span>
                   </div>
                ) : (
                  <>
                    <span className="text-xl">📥</span>
                    <span>下载决策报告</span>
                  </>
                )}
              </button>
              <button 
                onClick={() => navigate('/contact')}
                className="px-12 py-6 bg-slate-900 text-white rounded-2xl font-bold text-lg hover:bg-slate-800 transition-all shadow-xl"
              >
                咨询融资顾问
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Case Study Modal */}
      {showCaseStudy && (
        <div className="fixed inset-0 z-[100] bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-4xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-10 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-2xl font-black text-slate-900">报告下载成功</h3>
              <button onClick={() => setShowCaseStudy(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <div className="p-12 overflow-y-auto space-y-8 text-sm">
               <div className="bg-blue-600 p-8 rounded-3xl text-white">
                  <h4 className="text-xl font-bold mb-4">为什么这份报告能帮您快速获批？</h4>
                  <p className="opacity-90 leading-relaxed font-medium">智策云生成的报告深度集成了银行授信准入模型。通过展示企业的资产周转、利润留存及 DSCR 预测，极大降低了银行经理的审核工作量。</p>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h5 className="font-black text-slate-900 mb-4 uppercase tracking-widest text-[10px]">企业获益</h5>
                    <ul className="space-y-2 text-slate-600 font-medium">
                      <li>• 降低融资成本约 0.5% - 1.2%</li>
                      <li>• 释放 85% 资产沉淀资金</li>
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-black text-slate-900 mb-4 uppercase tracking-widest text-[10px]">银行视角</h5>
                    <ul className="space-y-2 text-slate-600 font-medium">
                      <li>• 物权清晰，抵押物价值稳定</li>
                      <li>• 现金流匹配度高，风险可控</li>
                    </ul>
                  </div>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DecisionReport;
