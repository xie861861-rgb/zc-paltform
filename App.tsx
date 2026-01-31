
import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import Audit from './pages/Audit';
import AssetMatching from './pages/AssetMatching';
import DecisionReport from './pages/DecisionReport';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import DataInsights from './pages/DataInsights';

const ContactPage = () => (
  <div className="bg-[#f8fafc] py-24 px-6 min-h-[70vh] flex items-center justify-center">
    <div className="max-w-5xl w-full bg-white p-12 md:p-16 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100">
      <h1 className="text-4xl font-black text-slate-900 mb-12">联系我们</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div className="space-y-10">
          <div>
            <h3 className="text-blue-600 font-bold text-sm uppercase tracking-widest mb-3">客户服务热线</h3>
            <p className="text-3xl font-black text-slate-900">400-888-1234</p>
            <p className="text-sm text-slate-400 mt-2 font-medium">周一至周日 9:00 - 18:00</p>
          </div>
          <div>
            <h3 className="text-blue-600 font-bold text-sm uppercase tracking-widest mb-3">在线专家咨询</h3>
            <p className="text-xl font-bold text-slate-900">微信号：zhice_expert_01</p>
            <p className="text-sm text-slate-400 mt-2 font-medium">添加顾问获取 1对1 融资建议</p>
          </div>
          <div>
            <h3 className="text-blue-600 font-bold text-sm uppercase tracking-widest mb-3">总部地址</h3>
            <p className="text-slate-700 leading-relaxed font-medium">深圳市南山区科技园某科技大厦 18楼</p>
          </div>
        </div>
        
        <div className="relative group">
          <div className="bg-[#f8fafc] p-12 rounded-[2rem] border border-slate-100 flex flex-col items-center justify-center text-center transition-all duration-300 group-hover:shadow-lg group-hover:bg-white">
            <div className="w-40 h-40 bg-white rounded-2xl shadow-inner mb-6 flex items-center justify-center border border-slate-100 relative overflow-hidden p-4">
               <div className="w-full h-full bg-slate-50 border border-dashed border-slate-200 rounded flex items-center justify-center text-slate-300 font-bold text-xs">
                 二维码
               </div>
               <div className="absolute inset-0 bg-blue-600/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </div>
            <p className="text-base font-black text-slate-700">扫码关注智策云</p>
            <p className="text-xs text-slate-400 mt-2 font-medium max-w-[200px] leading-relaxed">获取最新资产动态与融资政策</p>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const App: React.FC = () => {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/audit" element={<Audit />} />
          <Route path="/matching" element={<AssetMatching />} />
          <Route path="/report/:assetId" element={<DecisionReport />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/dashboard" element={<UserDashboard />} />
          <Route path="/insights" element={<DataInsights />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;
