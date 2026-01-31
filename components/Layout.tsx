
import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { User } from '../types';
import ChatBot from './ChatBot';

const NAV_ITEMS = [
  { name: '首页', path: '/' },
  { name: '资质预审', path: '/audit' },
  { name: '资产配置', path: '/matching' }, // 按照用户要求，将原“资产匹配”称为“资产配置”
  { name: '数据中心', path: '/insights' }, // 移至联系我们之前，资产配置之后
  { name: '联系我们', path: '/contact' },
];

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [loginMode, setLoginMode] = useState<'LOGIN' | 'REGISTER' | 'ADMIN'>('LOGIN');
  const [user, setUser] = useState<User | null>(null);
  
  // 表单状态
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [isError, setIsError] = useState(false);

  // 初始化检查本地存储的用户
  useEffect(() => {
    const savedUser = localStorage.getItem('zhice_active_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setIsError(false);

    if (loginMode === 'ADMIN') {
      if (username === 'admin' && password === '123456') {
        const adminUser: User = {
          id: 'ADM-001',
          companyName: '系统管理中心',
          phone: '13800000000',
          isLoggedIn: true,
          role: 'ADMIN'
        };
        setUser(adminUser);
        localStorage.setItem('zhice_active_user', JSON.stringify(adminUser));
        setIsLoginOpen(false);
        navigate('/admin');
      } else {
        setIsError(true);
      }
    } else if (loginMode === 'LOGIN') {
      // 模拟普通用户登录
      const registeredUsers = JSON.parse(localStorage.getItem('zhice_registered_users') || '[]');
      const foundUser = registeredUsers.find((u: any) => u.username === username && u.password === password);

      if (foundUser || (username.length === 11 && password === '123456')) {
        const newUser: User = {
          id: 'USR-' + (foundUser?.id || Math.floor(Math.random() * 1000)),
          companyName: foundUser?.companyName || '智策云合作伙伴企业',
          phone: username,
          isLoggedIn: true,
          role: 'USER'
        };
        setUser(newUser);
        localStorage.setItem('zhice_active_user', JSON.stringify(newUser));
        setIsLoginOpen(false);
        navigate('/dashboard');
      } else {
        setIsError(true);
      }
    } else if (loginMode === 'REGISTER') {
      // 模拟注册逻辑
      const registeredUsers = JSON.parse(localStorage.getItem('zhice_registered_users') || '[]');
      const newUserRecord = { id: Date.now(), username, password, companyName };
      registeredUsers.push(newUserRecord);
      localStorage.setItem('zhice_registered_users', JSON.stringify(registeredUsers));
      
      const newUser: User = {
        id: 'USR-' + newUserRecord.id,
        companyName: companyName,
        phone: username,
        isLoggedIn: true,
        role: 'USER'
      };
      setUser(newUser);
      localStorage.setItem('zhice_active_user', JSON.stringify(newUser));
      setIsLoginOpen(false);
      navigate('/dashboard');
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('zhice_active_user');
    navigate('/');
  };

  const openAdminLogin = () => {
    setLoginMode('ADMIN');
    setIsLoginOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-8 h-8 gradient-bg rounded-lg flex items-center justify-center text-white font-bold shadow-sm">智</div>
              <span className="text-xl font-bold bg-clip-text text-transparent gradient-bg">智策云</span>
            </Link>
            <nav className="hidden md:flex space-x-8 items-center">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`text-sm font-medium transition-colors ${
                    location.pathname === item.path 
                      ? 'text-blue-600 border-b-2 border-blue-600 py-1' 
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {item.name}
                </Link>
              ))}
              
              {user?.role === 'USER' && (
                <Link to="/dashboard" className="text-sm font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-lg hover:bg-blue-100 transition">企业中心</Link>
              )}

              {user?.role === 'ADMIN' && (
                <Link to="/admin" className="text-sm font-bold text-white bg-slate-900 px-4 py-1.5 rounded-lg hover:bg-black transition flex items-center gap-2 shadow-lg">
                   <span className="text-xs">⚙️</span> 管理后台
                </Link>
              )}
            </nav>
            <div className="flex items-center gap-4">
              {user ? (
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
                      {user.role === 'ADMIN' ? 'SUPER ADMIN' : 'PREMIUM USER'}
                    </span>
                    <span className="text-xs font-bold text-slate-700">
                      {user.role === 'ADMIN' ? '系统管理员' : user.companyName}
                    </span>
                  </div>
                  <button onClick={handleLogout} className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => { setLoginMode('LOGIN'); setIsLoginOpen(true); }}
                    className="text-sm text-slate-600 font-bold hover:text-slate-900"
                  >
                    登录
                  </button>
                  <button 
                    onClick={() => { setLoginMode('REGISTER'); setIsLoginOpen(true); }}
                    className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-blue-700 transition shadow-md shadow-blue-200"
                  >
                    免费注册
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
      
      <main className="flex-grow relative">
        {children}
        <ChatBot />
      </main>

      {/* Auth Modal */}
      {isLoginOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsLoginOpen(false)}></div>
          <div className="relative bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-10">
              <div className="text-center mb-8">
                <div className="w-16 h-16 gradient-bg rounded-2xl flex items-center justify-center text-white text-3xl font-black mx-auto mb-6 shadow-xl shadow-blue-200">智</div>
                <h2 className="text-2xl font-black text-slate-900">
                  {loginMode === 'ADMIN' ? '管理员登录' : loginMode === 'LOGIN' ? '欢迎回来' : '开启企业融资之旅'}
                </h2>
                <p className="text-sm text-slate-400 mt-2 font-medium">
                  {loginMode === 'ADMIN' ? '请输入系统管理凭据' : '智能驱动，助力中小微企业流动性'}
                </p>
              </div>

              {loginMode !== 'ADMIN' && (
                <div className="flex bg-slate-100 p-1 rounded-xl mb-8">
                  <button 
                    onClick={() => setLoginMode('LOGIN')}
                    className={`flex-1 py-2 text-xs font-black rounded-lg transition-all ${loginMode === 'LOGIN' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}
                  >
                    账号登录
                  </button>
                  <button 
                    onClick={() => setLoginMode('REGISTER')}
                    className={`flex-1 py-2 text-xs font-black rounded-lg transition-all ${loginMode === 'REGISTER' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}
                  >
                    企业注册
                  </button>
                </div>
              )}
              
              <form onSubmit={handleAuth} className="space-y-5">
                {loginMode === 'REGISTER' && (
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">企业名称</label>
                    <input 
                      type="text" 
                      required
                      placeholder="请输入完整的企业名称"
                      className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm font-medium"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                    />
                  </div>
                )}
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                    {loginMode === 'ADMIN' ? '管理员账号' : '手机号 / 账号'}
                  </label>
                  <input 
                    type="text" 
                    required
                    placeholder={loginMode === 'ADMIN' ? 'admin' : '请输入登录手机号'}
                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm font-medium"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">登录密码</label>
                  <input 
                    type="password" 
                    required
                    placeholder="请输入密码"
                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm font-medium"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                {isError && (
                  <p className="text-xs text-red-500 font-bold text-center">身份验证失败，请检查输入</p>
                )}
                <button 
                  type="submit"
                  className="w-full gradient-bg text-white py-4.5 rounded-2xl font-black text-base hover:shadow-xl transition-all shadow-blue-200 active:scale-[0.98]"
                >
                  {loginMode === 'REGISTER' ? '立即注册并登录' : '确 定 登 录'}
                </button>
              </form>
              
              {loginMode === 'ADMIN' && (
                <button 
                  onClick={() => setLoginMode('LOGIN')}
                  className="w-full mt-4 text-xs font-bold text-slate-400 hover:text-slate-600"
                >
                  返回普通登录
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <footer className="bg-[#0b0f19] text-slate-400 py-16 mt-auto">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start gap-8 border-b border-white/5 pb-12 mb-12">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 gradient-bg rounded-lg flex items-center justify-center text-white font-bold">智</div>
                <span className="text-xl font-bold text-white">智策云</span>
              </div>
              <p className="text-xs max-w-xs leading-relaxed opacity-60">
                专注于为中小微企业提供一站式司法资产配置与融资解决方案，通过 AI 技术降低融资门槛。
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-12">
              <div>
                <h4 className="text-white text-sm font-black mb-4 uppercase tracking-widest">服务</h4>
                <div className="flex flex-col gap-3 text-xs">
                  <Link to="/audit" className="hover:text-white transition">资质预审</Link>
                  <Link to="/matching" className="hover:text-white transition">资产配置</Link>
                  <Link to="/insights" className="hover:text-white transition">数据透视</Link>
                </div>
              </div>
              <div>
                <h4 className="text-white text-sm font-black mb-4 uppercase tracking-widest">支持</h4>
                <div className="flex flex-col gap-3 text-xs">
                  <Link to="/contact" className="hover:text-white transition">联系我们</Link>
                  <Link to="/" className="hover:text-white transition">法律条款</Link>
                  <button onClick={openAdminLogin} className="text-left hover:text-blue-400 transition font-bold">管理员登录</button>
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-medium opacity-40">
            <span>© 2026 智策云 | 粤ICP备XXXXXXXX号</span>
            <div className="flex gap-6">
               <span>公安备案号 XXXXXX</span>
               <span>技术支持：智策云 AI 实验室</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
