
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { callAIAudit, saveAuditResult } from '../services/api';
import { AuditResult, CreditRating } from '../types';

const Audit: React.FC = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [result, setResult] = useState<AuditResult | null>(null);
  const navigate = useNavigate();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(prev => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const startAudit = async () => {
    setLoading(true);
    setStep(2);
    try {
      // 调用后端AI审计服务
      const auditResult = await callAIAudit();
      // 保存审计结果
      await saveAuditResult(auditResult);
      setResult(auditResult);
      setStep(3);
    } catch (error) {
      console.error(error);
      alert('预审失败，请检查网络或文件。');
      setStep(1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <div className="mb-12 text-center md:text-left">
        <h1 className="text-3xl font-bold text-slate-900 mb-4">企业资质预审 (Smart Audit)</h1>
        <p className="text-slate-600">只需3步，即可获得您的信用画像与融资额度预估。</p>
      </div>

      {/* Progress Bar */}
      <div className="flex items-center gap-4 mb-12 max-w-4xl mx-auto">
        {[1, 2, 3].map((s) => (
          <React.Fragment key={s}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-colors ${step >= s ? 'gradient-bg text-white' : 'bg-slate-200 text-slate-400'
              }`}>
              {s}
            </div>
            {s < 3 && <div className={`flex-grow h-1 rounded transition-colors ${step > s ? 'bg-blue-600' : 'bg-slate-200'}`}></div>}
          </React.Fragment>
        ))}
      </div>

      {step === 1 && (
        <div className="bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-slate-100">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
            <div className="space-y-4">
              <label className="block text-sm font-semibold text-slate-700">1. 上传营业执照</label>
              <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center hover:border-blue-400 hover:bg-blue-50/30 transition cursor-pointer relative group">
                <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleFileUpload} />
                <div className="text-blue-600 text-4xl mb-3 group-hover:scale-110 transition-transform">📄</div>
                <p className="text-sm font-medium text-slate-700">营业执照扫描件</p>
                <p className="text-xs text-slate-400 mt-1">支持JPG/PNG/PDF, ≤20MB</p>
              </div>
            </div>
            <div className="space-y-4">
              <label className="block text-sm font-semibold text-slate-700">2. 2年公司财务报表</label>
              <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center hover:border-blue-400 hover:bg-blue-50/30 transition cursor-pointer relative group">
                <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleFileUpload} />
                <div className="text-blue-600 text-4xl mb-3 group-hover:scale-110 transition-transform">📊</div>
                <p className="text-sm font-medium text-slate-700">近两年财务审计报告</p>
                <p className="text-xs text-slate-400 mt-1">PDF版，需包含资产负债表</p>
              </div>
            </div>
            <div className="space-y-4">
              <label className="block text-sm font-semibold text-slate-700">3. 企业征信报告</label>
              <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center hover:border-blue-400 hover:bg-blue-50/30 transition cursor-pointer relative group">
                <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleFileUpload} />
                <div className="text-blue-600 text-4xl mb-3 group-hover:scale-110 transition-transform">🛡️</div>
                <p className="text-sm font-medium text-slate-700">中征码/征信中心PDF</p>
                <p className="text-xs text-slate-400 mt-1">最新版企业信用报告</p>
              </div>
            </div>
          </div>
          <button
            disabled={loading}
            onClick={startAudit}
            className="w-full gradient-bg text-white py-5 rounded-2xl font-bold text-lg hover:shadow-lg hover:shadow-blue-200 transition-all flex items-center justify-center gap-2"
          >
            <span>开始智能识别与核验</span>
            <span>→</span>
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="text-center py-24 bg-white rounded-3xl shadow-sm border border-slate-100 max-w-3xl mx-auto">
          <div className="inline-block w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-8"></div>
          <h2 className="text-2xl font-bold text-slate-900 mb-3">正在进行多维智能核验...</h2>
          <p className="text-slate-500 max-w-md mx-auto">智策云 AI Agent 正在交叉比对司法大数据、财报指标与征信表现，预计还需30秒。</p>
        </div>
      )}

      {step === 3 && result && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="bg-white p-10 rounded-3xl shadow-xl border-t-8 border-blue-600">
            <div className="flex flex-col md:flex-row justify-between items-start mb-10 gap-6">
              <div>
                <h2 className="text-3xl font-extrabold text-slate-900 mb-2">《企业资质预审报告》</h2>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-slate-400">报告编号：ZC-AUD-2026-X1</span>
                  <span className="text-sm text-slate-400">日期：{result.lastAuditDate}</span>
                </div>
              </div>
              <div className={`px-6 py-3 rounded-2xl font-black text-2xl shadow-sm ${result.rating === CreditRating.A ? 'bg-green-100 text-green-700 border border-green-200' :
                result.rating === CreditRating.B ? 'bg-blue-100 text-blue-700 border border-blue-200' : 'bg-slate-100 text-slate-700 border border-slate-200'
                }`}>
                信用评级：{result.rating}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-10">
              <div className="p-8 bg-blue-50/50 rounded-3xl border border-blue-100">
                <div className="text-sm text-blue-500 font-bold uppercase mb-2">融资可贷额度预估</div>
                <div className="text-4xl font-black text-blue-900 mb-2">
                  {result.maxLoanAmount[0]} - {result.maxLoanAmount[1]} 万
                </div>
                <p className="text-xs text-blue-400 leading-relaxed">基于深圳区域商业银行抵押率(最高85%)及您的财报营收表现测算。</p>
              </div>
              <div className="p-8 bg-slate-50 rounded-3xl border border-slate-100">
                <div className="text-sm text-slate-500 font-bold uppercase mb-4">核心核验结论</div>
                <ul className="text-sm text-slate-600 space-y-3">
                  {result.riskTips.map((tip, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="text-blue-500 mt-0.5">✔</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-4">
              <button
                onClick={() => navigate('/matching')}
                className="flex-grow gradient-bg text-white py-5 rounded-2xl font-bold text-lg hover:shadow-lg transition-all"
              >
                立即匹配优质资产标的
              </button>
              <button className="px-10 py-5 border border-slate-200 rounded-2xl font-bold text-slate-600 hover:bg-slate-50 transition-all">
                导出完整报告 (PDF)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Audit;
