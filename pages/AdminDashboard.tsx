
import React, { useState } from 'react';
import { 
  AdminRole, AuditLog, Asset, DataSource, SystemSettings, AdminUser, PermissionPoint 
} from '../types';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Cell 
} from 'recharts';
import { MOCK_ASSETS } from '../constants';

type ModuleType = 'dashboard' | 'rbac' | 'assets' | 'process' | 'audit' | 'settings';

// 定义角色与权限的映射矩阵
const ROLE_PERMISSIONS: Record<AdminRole, PermissionPoint[]> = {
  SUPER_ADMIN: ['VIEW_DASHBOARD', 'MANAGE_RBAC', 'SYNC_DATA', 'PUBLISH_ASSET', 'CONFIG_ALGO', 'VIEW_AUDIT', 'LEGAL_REVIEW', 'SYSTEM_ROOT'],
  OPERATOR: ['VIEW_DASHBOARD', 'SYNC_DATA', 'PUBLISH_ASSET'],
  DATA_ANALYST: ['VIEW_DASHBOARD', 'SYNC_DATA', 'CONFIG_ALGO'],
  CUSTOMER_SERVICE: ['VIEW_DASHBOARD'],
  LEGAL: ['VIEW_DASHBOARD', 'VIEW_AUDIT', 'LEGAL_REVIEW'],
};

const AdminDashboard: React.FC = () => {
  const [activeModule, setActiveModule] = useState<ModuleType>('dashboard');
  const [userRole, setUserRole] = useState<AdminRole>('SUPER_ADMIN'); 
  const [assetSubTab, setAssetSubTab] = useState<'source' | 'library' | 'algo'>('library');
  
  // 模拟管理员用户
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([
    { id: 'ADM-001', name: '张三', role: 'SUPER_ADMIN', email: 'zhangsan@zhice.com', status: 'ONLINE', lastLogin: '2026-02-12 10:00', ipWhitelist: ['192.168.1.1'] },
    { id: 'OP-005', name: '李四', role: 'OPERATOR', email: 'lisi@zhice.com', status: 'OFFLINE', lastLogin: '2026-02-11 18:00', ipWhitelist: ['*'] },
    { id: 'DT-002', name: '王五', role: 'DATA_ANALYST', email: 'wangwu@zhice.com', status: 'ONLINE', lastLogin: '2026-02-12 09:30', ipWhitelist: ['10.0.4.12'] },
    { id: 'LGL-008', name: '赵六', role: 'LEGAL', email: 'zhaoliu@zhice.com', status: 'ONLINE', lastLogin: '2026-02-12 11:20', ipWhitelist: ['172.16.0.5'] },
  ]);

  const [dataSources, setDataSources] = useState<DataSource[]>([
    { id: 'SRC-01', platform: '阿里法拍', name: '深圳分公司公开库', status: 'active', lastSync: '2026-02-12 09:00', recordCount: 1240 },
    { id: 'SRC-02', platform: '京东法拍', name: '华南资产包对接', status: 'active', lastSync: '2026-02-11 18:30', recordCount: 856 },
    { id: 'SRC-03', platform: '深圳法院', name: '深法网直连API', status: 'syncing', lastSync: '正在同步...', recordCount: 2132 },
  ]);

  const [config, setConfig] = useState<SystemSettings>({
    maxLtvRatio: 85,
    aiThinkingBudget: 4096,
    riskThreshold: 60,
    systemNotice: '当前深圳区域政策向好。',
    dataMaskingEnabled: true,
    ratingAThreshold: 85,
    ratingBThreshold: 65,
    sessionTimeout: 30,
    ipCheckEnabled: true
  });

  const [auditLogs] = useState<AuditLog[]>([
    { id: 'LOG-001', adminId: 'ADM-01', action: '修改 LTV 顶限', module: '系统设置', ip: '192.168.1.102', timestamp: '2026-02-12 14:20:01', details: '从 80% 调整为 85%', riskLevel: 'MEDIUM' },
    { id: 'LOG-002', adminId: 'DATA-05', action: '同步司法标的', module: '资产运维', ip: '10.0.4.12', timestamp: '2026-02-12 11:45:30', details: '同步 12 条南山区住宅标的', riskLevel: 'LOW' },
    { id: 'LOG-003', adminId: 'ADM-01', action: '提升管理员权限', module: '权限管理', ip: '192.168.1.102', timestamp: '2026-02-12 09:05:00', details: '修改 ID: OP-005 为 SUPER_ADMIN (被拦截)', riskLevel: 'HIGH' },
  ]);

  const checkPermission = (point: PermissionPoint) => {
    return ROLE_PERMISSIONS[userRole].includes(point);
  };

  const handleSync = (id: string) => {
    if(!checkPermission('SYNC_DATA')) return alert('权限不足：您的角色无法执行数据同步');
    setDataSources(prev => prev.map(s => s.id === id ? { ...s, status: 'syncing' } : s));
    setTimeout(() => {
      setDataSources(prev => prev.map(s => s.id === id ? { ...s, status: 'active', lastSync: new Date().toLocaleString() } : s));
    }, 2000);
  };

  const renderSidebar = () => {
    const menus: { id: ModuleType; name: string; icon: string; permission?: PermissionPoint }[] = [
      { id: 'dashboard', name: '数据看板', icon: '📊', permission: 'VIEW_DASHBOARD' },
      { id: 'rbac', name: '账号权限', icon: '🛡️', permission: 'MANAGE_RBAC' },
      { id: 'assets', name: '数据运维', icon: '🏢', permission: 'SYNC_DATA' },
      { id: 'process', name: '业务流程', icon: '🔄', permission: 'LEGAL_REVIEW' },
      { id: 'audit', name: '合规审计', icon: '📜', permission: 'VIEW_AUDIT' },
      { id: 'settings', name: '系统设置', icon: '⚙️', permission: 'SYSTEM_ROOT' },
    ];

    return (
      <div className="w-64 bg-[#0b0f19] text-slate-400 flex flex-col h-full border-r border-white/5">
        <div className="p-8 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 gradient-bg rounded-lg flex items-center justify-center text-white font-bold">智</div>
            <span className="text-xl font-bold text-white tracking-tight">智策云·CMS</span>
          </div>
        </div>
        <nav className="flex-grow p-4 space-y-2 mt-4">
          {menus.map(menu => {
            const hasAccess = !menu.permission || checkPermission(menu.permission);
            return (
              <button
                key={menu.id}
                disabled={!hasAccess}
                onClick={() => setActiveModule(menu.id)}
                className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-sm font-bold transition-all ${
                  activeModule === menu.id 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                    : hasAccess ? 'hover:bg-white/5 hover:text-white' : 'opacity-20 cursor-not-allowed grayscale'
                }`}
              >
                <span>{menu.icon}</span>
                {menu.name}
              </button>
            );
          })}
        </nav>
        <div className="p-6 border-t border-white/5 bg-black/20">
          <div className="text-[9px] font-black text-slate-500 uppercase mb-3 tracking-widest">模拟切换角色 (Debug)</div>
          <select 
            value={userRole} 
            onChange={(e) => setUserRole(e.target.value as AdminRole)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs font-bold text-blue-400 focus:outline-none"
          >
            <option value="SUPER_ADMIN">超级管理员</option>
            <option value="OPERATOR">运营专员</option>
            <option value="DATA_ANALYST">数据分析师</option>
            <option value="CUSTOMER_SERVICE">客户服务</option>
            <option value="LEGAL">法务/审计</option>
          </select>
        </div>
      </div>
    );
  };

  const renderRBAC = () => (
    <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-500">
      {/* 1. 账号列表 */}
      <div className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-slate-100">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-2xl font-black mb-1">管理员账号矩阵</h2>
            <p className="text-sm text-slate-400">管理后台接入人员，支持 IP 白名单强制校验。</p>
          </div>
          <button className="gradient-bg text-white px-8 py-3 rounded-2xl text-sm font-bold shadow-lg shadow-blue-200">
            + 邀请管理员
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase">工号 / 姓名</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase">角色 / 安全组</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase">最后登录</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase">状态</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 font-medium">
              {adminUsers.map(u => (
                <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 font-black">{u.name[0]}</div>
                      <div>
                        <div className="text-sm font-bold text-slate-900">{u.name}</div>
                        <div className="text-[10px] text-slate-400">{u.id} | {u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black ${
                      u.role === 'SUPER_ADMIN' ? 'bg-slate-900 text-white' : 'bg-blue-100 text-blue-600'
                    }`}>{u.role}</span>
                  </td>
                  <td className="px-8 py-6 text-xs text-slate-500 font-mono">{u.lastLogin}</td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${u.status === 'ONLINE' ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`}></span>
                      <span className="text-xs font-bold">{u.status}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <button className="text-blue-600 text-xs font-bold hover:underline">配置白名单</button>
                    <span className="mx-2 text-slate-200">|</span>
                    <button className="text-red-500 text-xs font-bold hover:underline">冻结</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 权限矩阵可视化预览 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-[#0b0f19] text-white p-10 rounded-[2.5rem] shadow-xl">
          <h3 className="text-lg font-black mb-8 flex items-center gap-3">
            <span className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">🔐</span>
            预设角色权限矩阵 (Immutable)
          </h3>
          <div className="grid grid-cols-5 gap-4">
             {Object.keys(ROLE_PERMISSIONS).map(role => (
               <div key={role} className="space-y-4">
                  <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest text-center border-b border-white/5 pb-2">{role}</div>
                  <div className="flex flex-col gap-2">
                    {['VIEW_DASHBOARD', 'MANAGE_RBAC', 'SYNC_DATA', 'PUBLISH_ASSET', 'CONFIG_ALGO', 'VIEW_AUDIT', 'LEGAL_REVIEW', 'SYSTEM_ROOT'].map(p => (
                      <div key={p} className={`flex items-center justify-center p-2 rounded-lg text-[9px] font-bold ${
                        ROLE_PERMISSIONS[role as AdminRole].includes(p as PermissionPoint) ? 'bg-blue-600/20 text-blue-400' : 'bg-white/5 text-slate-700'
                      }`}>
                        {p.replace('_', ' ')}
                      </div>
                    ))}
                  </div>
               </div>
             ))}
          </div>
        </div>
        <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm">
           <h3 className="text-lg font-black mb-6">安全加固建议</h3>
           <div className="space-y-6">
              {[
                { label: '双因素认证 (2FA)', status: '已开启', color: 'green' },
                { label: '强制 IP 白名单', status: '部分开启', color: 'blue' },
                { label: '敏感操作二次确认', status: '已开启', color: 'green' },
                { label: '定期密码强制修改', status: '待配置', color: 'orange' },
              ].map((s, i) => (
                <div key={i} className="flex items-center justify-between">
                   <span className="text-xs font-bold text-slate-700">{s.label}</span>
                   <span className={`px-3 py-1 bg-${s.color}-50 text-${s.color}-600 rounded-lg text-[10px] font-black`}>{s.status}</span>
                </div>
              ))}
              <div className="pt-6 border-t border-slate-100">
                <button className="w-full py-4 bg-slate-900 text-white rounded-2xl text-xs font-black shadow-lg">进入安全中心</button>
              </div>
           </div>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeModule) {
      case 'rbac': return renderRBAC();
      case 'dashboard':
        return (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                { label: '待处理流程', val: '24', change: '+3', color: 'blue' },
                { label: '系统安全系数', val: '99.9%', change: 'Stable', color: 'green' },
                { label: '活跃资产池', val: '1,502', change: '+12', color: 'blue' },
                { label: '本月融资总额', val: '¥2.48亿', change: '+18%', color: 'indigo' },
              ].map((s, i) => (
                <div key={i} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{s.label}</div>
                  <div className="flex items-end gap-3">
                    <div className="text-3xl font-black text-slate-900">{s.val}</div>
                    <div className="text-[10px] font-bold text-green-500 mb-1.5">{s.change}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                <h3 className="text-lg font-black mb-8">AI 推理负载监控 (24H)</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={[{n:'00:00',v:400},{n:'06:00',v:300},{n:'12:00',v:900},{n:'18:00',v:1200},{n:'24:00',v:500}]}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="n" stroke="#94a3b8" tick={{fontSize: 10}} />
                      <YAxis hide />
                      <Area type="monotone" dataKey="v" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} strokeWidth={3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-black mb-6">合规审计摘要</h3>
                  <div className="space-y-4">
                    {auditLogs.slice(0, 3).map(log => (
                      <div key={log.id} className={`text-xs border-l-2 pl-4 py-1 ${
                        log.riskLevel === 'HIGH' ? 'border-red-500' : 'border-blue-500'
                      }`}>
                        <div className="opacity-50 mb-1 flex justify-between">
                          <span>{log.timestamp}</span>
                          {log.riskLevel === 'HIGH' && <span className="text-red-400 font-black">! RISK</span>}
                        </div>
                        <div className="font-bold">{log.action}</div>
                      </div>
                    ))}
                  </div>
                </div>
                <button onClick={() => setActiveModule('audit')} className="mt-8 text-xs font-bold text-blue-400 hover:underline">进入合规中心 →</button>
              </div>
            </div>
          </div>
        );
      case 'assets':
        return (
          <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-500">
            <div className="bg-white rounded-[2.5rem] p-4 shadow-sm border border-slate-100 flex gap-2">
              {[
                { id: 'library', name: '资产库运维', icon: '🏢' },
                { id: 'source', name: '数据源管理', icon: '📡' },
                { id: 'algo', name: '算法参数', icon: '🧬' }
              ].map(tab => (
                <button 
                  key={tab.id}
                  onClick={() => setAssetSubTab(tab.id as any)}
                  className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-2xl text-xs font-black transition-all ${
                    assetSubTab === tab.id ? 'bg-slate-900 text-white shadow-xl' : 'text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <span>{tab.icon}</span>
                  {tab.name}
                </button>
              ))}
            </div>
            <div className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-slate-100 min-h-[500px]">
              {assetSubTab === 'source' ? (
                <div className="space-y-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold">外部数据源接入</h3>
                    <button className="bg-slate-900 text-white px-6 py-2 rounded-xl text-xs font-bold">+ 接入新平台</button>
                  </div>
                  {dataSources.map(source => (
                    <div key={source.id} className="p-6 bg-slate-50 border border-slate-100 rounded-3xl flex items-center justify-between">
                      <div className="flex items-center gap-6">
                         <div className="w-12 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center text-xl">🌐</div>
                         <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-black text-slate-900">{source.platform}</span>
                            </div>
                            <div className="text-xs text-slate-500 mt-1">{source.name} | 存量: {source.recordCount}</div>
                         </div>
                      </div>
                      <button 
                        disabled={source.status === 'syncing' || !checkPermission('SYNC_DATA')}
                        onClick={() => handleSync(source.id)}
                        className={`px-6 py-2.5 rounded-xl text-xs font-black transition-all ${
                          source.status === 'syncing' ? 'bg-slate-200 text-slate-400' : 
                          !checkPermission('SYNC_DATA') ? 'bg-slate-100 text-slate-300 cursor-not-allowed' : 'bg-blue-600 text-white'
                        }`}
                      >
                        {source.status === 'syncing' ? '同步中...' : '立即同步'}
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 opacity-30 font-black">模块内容加载中...</div>
              )}
            </div>
          </div>
        );
      case 'audit':
        return (
          <div className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-slate-100">
             <div className="flex justify-between items-center mb-10">
                <h2 className="text-2xl font-black">金融级合规审计日志 (Immutable)</h2>
                <div className="flex gap-3">
                   <div className="px-4 py-2 bg-red-50 text-red-600 rounded-xl text-[10px] font-black border border-red-100">监控中: HIGH RISK ACTIONS</div>
                </div>
             </div>
             <div className="space-y-4">
               {auditLogs.map(log => (
                 <div key={log.id} className={`p-6 border rounded-3xl text-[11px] font-mono transition-all hover:scale-[1.01] ${
                   log.riskLevel === 'HIGH' ? 'bg-red-50 border-red-100' : 'bg-slate-50 border-slate-100'
                 }`}>
                    <div className="flex gap-4 font-black mb-2 items-center">
                       <span className={log.riskLevel === 'HIGH' ? 'text-red-600' : 'text-blue-600'}>[{log.timestamp}]</span>
                       <span className="text-slate-900">ADMIN: {log.adminId}</span>
                       <span className="px-2 py-0.5 bg-white border border-slate-200 rounded text-[9px]">{log.module}</span>
                    </div>
                    <div className="text-slate-500">
                      <span className="font-black text-slate-700">ACTION:</span> {log.action} | 
                      <span className="font-black text-slate-700 ml-2">DETAILS:</span> {log.details}
                    </div>
                 </div>
               ))}
             </div>
          </div>
        );
      case 'settings':
        return (
          <div className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-slate-100">
            <h2 className="text-2xl font-black mb-10">系统全局安全与策略配置</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
               <div className="space-y-8">
                  <div className="p-8 bg-blue-50 rounded-[2.5rem] border border-blue-100">
                     <div className="flex justify-between items-center mb-4 text-sm font-black text-blue-900 uppercase">会话自动超时 (分钟)</div>
                     <input 
                       type="number" 
                       value={config.sessionTimeout} 
                       onChange={(e) => setConfig({...config, sessionTimeout: parseInt(e.target.value)})}
                       className="w-full p-4 bg-white border border-blue-200 rounded-2xl text-lg font-black outline-none focus:ring-2 focus:ring-blue-500"
                     />
                  </div>
                  <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100">
                     <div className="flex items-center justify-between">
                        <span className="text-sm font-black text-slate-900">开启管理员 IP 白名单校验</span>
                        <button 
                          onClick={() => setConfig({...config, ipCheckEnabled: !config.ipCheckEnabled})}
                          className={`w-14 h-8 rounded-full p-1 transition-colors ${config.ipCheckEnabled ? 'bg-blue-600' : 'bg-slate-300'}`}
                        >
                          <div className={`w-6 h-6 bg-white rounded-full transition-transform ${config.ipCheckEnabled ? 'translate-x-6' : ''}`}></div>
                        </button>
                     </div>
                  </div>
               </div>
               <div className="p-8 bg-[#0b0f19] text-white rounded-[2.5rem]">
                  <h4 className="text-sm font-black mb-6 text-blue-400">系统风险提示配置</h4>
                  <textarea 
                    className="w-full h-32 p-4 bg-white/5 border border-white/10 rounded-2xl text-sm font-medium text-white mb-4 outline-none focus:bg-white/10"
                    value={config.systemNotice}
                    onChange={(e) => setConfig({...config, systemNotice: e.target.value})}
                  />
                  <p className="text-[10px] text-slate-500 font-medium italic">此内容将同步展示给所有前端用户的 AI 助手对话首行。</p>
               </div>
            </div>
          </div>
        );
      default:
        return (
          <div className="flex items-center justify-center h-full text-slate-300 font-black text-4xl opacity-10">
            MODULE_PLACEHOLDER
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-[#f8fafc] overflow-hidden">
      {renderSidebar()}
      <div className="flex-grow flex flex-col overflow-hidden">
        <header className="h-20 bg-white border-b border-slate-200 px-10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
             <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight">
               智策云 CMS · {activeModule.toUpperCase()}
             </h2>
             <div className="px-3 py-1 bg-green-50 text-green-600 rounded-lg text-[10px] font-black border border-green-100">SECURITY_L3_ACTIVE</div>
          </div>
          <div className="flex items-center gap-6">
             <div className="flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-2xl border border-slate-100">
               <div className="text-right">
                 <div className="text-[10px] font-black text-blue-600">{userRole} (当前会话)</div>
                 <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Node: HK-GP-01</div>
               </div>
               <div className="w-8 h-8 gradient-bg rounded-xl flex items-center justify-center text-white text-sm">👤</div>
             </div>
          </div>
        </header>
        <main className="flex-grow p-10 overflow-y-auto bg-[#f8fafc]">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
