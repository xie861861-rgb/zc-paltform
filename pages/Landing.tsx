
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Landing: React.FC = () => {
  const navigate = useNavigate();
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subEmail, setSubEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubscribed(true);
  };

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-24 sm:py-32">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-2 lg:gap-x-12 lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-[10px] font-bold mb-8 border border-blue-100">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                </span>
                15%低首付政策已同步
              </div>
              <h1 className="text-5xl font-black tracking-tight text-slate-900 sm:text-6xl mb-8 leading-[1.1]">
                智策云<br/>
                <span className="text-blue-600">中小微企业流动性</span><br/>
                服务商
              </h1>
              <p className="text-base leading-relaxed text-slate-500 mb-12 max-w-lg">
                面向深圳中小科创企业的AI驱动决策工具。专注于<b>企业智能融资</b>与商业/工业资产，首付低至15%，提供全流程自动化服务。
              </p>
              <div className="flex items-center gap-6">
                <button 
                  onClick={() => navigate('/audit')}
                  className="bg-blue-600 text-white px-10 py-4 rounded-xl text-lg font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-200/50 active:scale-95"
                >
                  开始AI预审
                </button>
                <button className="text-slate-600 font-bold px-4 py-2 hover:bg-slate-50 rounded-xl transition text-sm">
                  商业案例解析
                </button>
              </div>
            </div>
            <div className="mt-16 lg:mt-0">
              <div className="relative rounded-[2.5rem] overflow-hidden shadow-2xl border border-slate-100 bg-slate-900 p-1.5 rotate-1">
                <img 
                  src="https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=800&h=600" 
                  alt="AI Intelligent Agent Technology" 
                  className="w-full h-auto rounded-[2rem] opacity-90 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-900/60 via-transparent to-transparent pointer-events-none"></div>
                <div className="absolute bottom-10 left-8 right-8 p-6 bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20 shadow-2xl">
                  <div className="flex items-center gap-4 text-white">
                    <div className="w-12 h-12 rounded-2xl bg-blue-500 flex items-center justify-center text-2xl shadow-lg animate-pulse">
                      🛡️
                    </div>
                    <div>
                      <div className="text-[10px] font-bold opacity-60 uppercase tracking-widest mb-1">AI Agent 系统已就绪</div>
                      <div className="text-sm font-bold tracking-tight">正在处理实时司法大数据...</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-slate-50/50 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-10 bg-white rounded-[2rem] shadow-sm border border-slate-100 flex flex-col items-center justify-center transition-transform hover:scale-[1.02]">
              <div className="text-5xl font-black text-blue-600 mb-3 tracking-tighter">15%</div>
              <div className="text-sm font-bold text-slate-400">商业标的最低首付比例</div>
            </div>
            <div className="p-10 bg-white rounded-[2rem] shadow-sm border border-slate-100 flex flex-col items-center justify-center transition-transform hover:scale-[1.02]">
              <div className="text-5xl font-black text-blue-600 mb-3 tracking-tighter">≥92%</div>
              <div className="text-sm font-bold text-slate-400">资产匹配精准度</div>
            </div>
            <div className="p-10 bg-white rounded-[2rem] shadow-sm border border-slate-100 flex flex-col items-center justify-center transition-transform hover:scale-[1.02]">
              <div className="text-5xl font-black text-blue-600 mb-3 tracking-tighter">10分钟</div>
              <div className="text-sm font-bold text-slate-400">完成融资分析简报</div>
            </div>
          </div>
        </div>
      </section>

      {/* Corporate Subscription Section */}
      <section className="py-24 bg-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
          <div className="bg-[#0b0f19] rounded-[3rem] p-12 md:p-20 text-white flex flex-col md:flex-row items-center justify-between gap-12 shadow-2xl relative overflow-hidden">
            {/* Background blobs for depth */}
            <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none"></div>
            <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none"></div>

            <div className="max-w-xl relative z-10">
              <h2 className="text-3xl md:text-5xl font-black mb-8 leading-tight">订阅资产动态与深度资讯</h2>
              <p className="text-slate-400 text-lg leading-relaxed font-medium mb-12">
                我们将根据您的企业所属行业与资产配置倾向，实时推送具备高融资价值的物权标的与最新政策解读。
              </p>
              <div className="flex flex-wrap gap-3">
                {['科技', '制造', '文创', '零售'].map(tag => (
                  <span key={tag} className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-[11px] font-bold text-blue-400 hover:bg-blue-400 hover:text-white transition-all cursor-default">
                    #{tag} 专项推送
                  </span>
                ))}
              </div>
            </div>
            
            <div className="w-full md:w-[28rem] relative z-10">
              {isSubscribed ? (
                <div className="bg-white/5 backdrop-blur-md p-10 rounded-[2.5rem] border border-white/10 text-center animate-in fade-in zoom-in-95 duration-500">
                  <div className="w-16 h-16 bg-green-500/20 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-6">✅</div>
                  <h3 className="text-xl font-bold mb-2">订阅成功</h3>
                  <p className="text-sm text-slate-400">您的专属顾问将在24小时内联系您进行行业定向配置。</p>
                </div>
              ) : (
                <div className="relative group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-[2.6rem] blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
                  
                  <form onSubmit={handleSubscribe} className="relative bg-[#161b2b] p-10 rounded-[2.5rem] border border-white/10 space-y-8">
                    <div className="relative">
                      <div className="flex justify-between items-center mb-3">
                        <label className="block text-[11px] font-bold opacity-60 uppercase tracking-[0.2em]">
                          企业邮箱
                        </label>
                      </div>
                      <input 
                        type="email" 
                        required
                        placeholder="请输入企业邮箱"
                        className="w-full px-6 py-5 bg-[#0b0f19] border border-white/5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-medium text-white placeholder:text-slate-600"
                        value={subEmail}
                        onChange={(e) => setSubEmail(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold opacity-60 uppercase tracking-[0.2em] mb-3">所属行业</label>
                      <select className="w-full px-6 py-5 bg-[#0b0f19] border border-white/5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-medium text-slate-300 appearance-none">
                        <option>智能制造 / 工业</option>
                        <option>信息技术 / 软件</option>
                        <option>商业贸易 / 零售</option>
                        <option>其它行业</option>
                      </select>
                    </div>
                    <button 
                      type="submit"
                      className="w-full bg-blue-600 hover:bg-blue-500 text-white py-5 rounded-2xl font-black text-lg transition-all shadow-xl shadow-blue-500/20 active:scale-95"
                    >
                      即刻免费订阅
                    </button>
                    <p className="text-[11px] text-center text-slate-500 font-medium italic opacity-60">
                      * 定向推送仅针对认证企业开放
                    </p>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
