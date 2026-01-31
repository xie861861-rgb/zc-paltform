
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditRating, TaskStatus } from '../types';

const UserDashboard: React.FC = () => {
  const navigate = useNavigate();

  // 模拟企业用户数据
  const myCompany = {
    name: '深圳智策合作伙伴有限公司',
    rating: CreditRating.A,
    currentLimit: '1200万',
    tasks: [
      { id: 'AUD-001', type: '资质预审', date: '2026-02-10', status: TaskStatus.COMPLETED },
      { id: 'MTCH-002', type: '资产匹配', date: '2026-02-11', status: TaskStatus.PROCESSING },
    ],
    subscriptions: ['南山区写字楼', '工业厂房政策']
  };

  return (
    <div className="bg-white min-h-screen py-12 px-6">
      <div className="max-w-6xl mx-auto space-y-12">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-4xl font-black text-slate-900 mb-2">企业用户中心</h1>
            <p className="text-slate-500 font-medium">{myCompany.name}，欢迎回来。</p>
          </div>
          <div className="flex items-center gap-4 p-6 bg-blue-50 rounded-[2rem] border border-blue-100">
            <div className="text-right">
              <div className="text-[10px] font-black text-blue-400 uppercase tracking-widest">当前融资额度预估</div>
              <div className="text-2xl font-black text-blue-600">¥{myCompany.currentLimit}</div>
            </div>
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-xl shadow-sm">🏆</div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* 核心进度卡片 */}
            <div className="bg-slate-900 rounded-[3rem] p-10 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-20 text-6xl font-black italic">PROG</div>
              <h3 className="text-xl font-bold mb-8">正在进行的流程</h3>
              <div className="space-y-6">
                {myCompany.tasks.map((task, i) => (
                  <div key={i} className="flex items-center justify-between p-6 bg-white/5 backdrop-blur border border-white/10 rounded-3xl">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center text-lg">
                        {task.type === '资质预审' ? '📄' : '🏢'}
                      </div>
                      <div>
                        <div className="text-sm font-bold">{task.type}</div>
                        <div className="text-[10px] opacity-40">{task.id} | {task.date}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`text-[10px] font-bold px-3 py-1 rounded-full ${
                        task.status === TaskStatus.COMPLETED ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'
                      }`}>
                        {task.status}
                      </span>
                      <button className="text-xs font-bold hover:underline">查看详情</button>
                    </div>
                  </div>
                ))}
              </div>
              <button 
                onClick={() => navigate('/audit')}
                className="mt-10 w-full py-4 bg-white text-slate-900 rounded-2xl font-black text-sm hover:bg-blue-50 transition"
              >
                发起新融资预审
              </button>
            </div>

            {/* 报告管理 */}
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8">
               <h3 className="text-xl font-black text-slate-900 mb-6">已生成的决策报告</h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[1, 2].map(id => (
                    <div key={id} className="p-6 border border-slate-50 bg-slate-50/50 rounded-3xl hover:border-blue-200 transition group cursor-pointer">
                      <div className="text-[10px] font-black text-slate-400 mb-1">REP-2026-00{id}</div>
                      <div className="font-bold text-slate-900 mb-4">南山后海资产融资决策书</div>
                      <button className="text-blue-600 text-[10px] font-black group-hover:underline">立即下载 PDF →</button>
                    </div>
                  ))}
               </div>
            </div>
          </div>

          <div className="space-y-8">
            {/* 我的订阅 */}
            <div className="bg-blue-50 rounded-[2.5rem] p-8 border border-blue-100">
               <h3 className="text-lg font-black text-slate-900 mb-6">资产订阅动态</h3>
               <div className="space-y-4">
                  {myCompany.subscriptions.map((sub, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-white rounded-2xl shadow-sm">
                      <span className="text-sm font-bold text-slate-700">{sub}</span>
                      <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
                    </div>
                  ))}
               </div>
               <p className="mt-6 text-[11px] text-slate-400 leading-relaxed italic">
                 智策云 AI 正在为您监控深圳全市司法标的。如有匹配资产，我们将通过系统通知和邮件实时推送。
               </p>
            </div>

            {/* 顾问咨询 */}
            <div className="bg-[#f8fafc] rounded-[2.5rem] p-8 border border-slate-100 text-center">
               <div className="w-16 h-16 bg-white rounded-3xl shadow-sm mx-auto mb-4 flex items-center justify-center text-2xl">👤</div>
               <h4 className="font-bold text-slate-900 mb-1">专属融资顾问：张经理</h4>
               <p className="text-xs text-slate-400 mb-6">已为您成功融资 2 次</p>
               <button className="w-full py-4 gradient-bg text-white rounded-2xl font-bold text-sm shadow-lg shadow-blue-100">
                 申请 1对1 专家陪访
               </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
