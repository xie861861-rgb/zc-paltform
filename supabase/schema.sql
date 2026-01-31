-- =====================================================
-- 智策云 Supabase 数据库 Schema
-- =====================================================

-- 启用 UUID 扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. 用户表 (users)
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    company_name TEXT NOT NULL,
    credit_code TEXT,
    role TEXT NOT NULL DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN', 'BANK')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- =====================================================
-- 2. 管理员用户表 (admin_users)
-- =====================================================
CREATE TABLE IF NOT EXISTS admin_users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    admin_role TEXT NOT NULL CHECK (admin_role IN ('SUPER_ADMIN', 'OPERATOR', 'DATA_ANALYST', 'CUSTOMER_SERVICE', 'LEGAL')),
    status TEXT NOT NULL DEFAULT 'OFFLINE' CHECK (status IN ('ONLINE', 'OFFLINE', 'SUSPENDED')),
    last_login TIMESTAMPTZ,
    ip_whitelist TEXT[] DEFAULT ARRAY[]::TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_admin_users_user_id ON admin_users(user_id);

-- =====================================================
-- 3. 资产表 (assets)
-- =====================================================
CREATE TABLE IF NOT EXISTS assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    location TEXT NOT NULL,
    district TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('住宅', '商业', '工业')),
    area NUMERIC NOT NULL,
    starting_price NUMERIC NOT NULL,
    appraisal_price NUMERIC NOT NULL,
    net_financing_space NUMERIC NOT NULL,
    estimated_period TEXT NOT NULL,
    url TEXT,
    advantage TEXT,
    risk_tip TEXT,
    description TEXT,
    risk_level TEXT NOT NULL DEFAULT '中' CHECK (risk_level IN ('低', '中', '高')),
    is_published BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_assets_district ON assets(district);
CREATE INDEX idx_assets_type ON assets(type);
CREATE INDEX idx_assets_is_published ON assets(is_published);

-- =====================================================
-- 4. 审计结果表 (audit_results)
-- =====================================================
CREATE TABLE IF NOT EXISTS audit_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    rating TEXT NOT NULL CHECK (rating IN ('A', 'B', 'C')),
    min_loan_amount NUMERIC NOT NULL,
    max_loan_amount NUMERIC NOT NULL,
    risk_tips TEXT[] DEFAULT ARRAY[]::TEXT[],
    audit_date TIMESTAMPTZ DEFAULT NOW(),
    raw_ai_response JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audit_results_user_id ON audit_results(user_id);

-- =====================================================
-- 5. 决策报告表 (decision_reports)
-- =====================================================
CREATE TABLE IF NOT EXISTS decision_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    asset_id UUID REFERENCES assets(id) ON DELETE CASCADE,
    report_data JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_decision_reports_user_id ON decision_reports(user_id);
CREATE INDEX idx_decision_reports_asset_id ON decision_reports(asset_id);

-- =====================================================
-- 6. 系统配置表 (system_settings)
-- =====================================================
CREATE TABLE IF NOT EXISTS system_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    key TEXT UNIQUE NOT NULL,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    updated_by UUID REFERENCES users(id)
);

-- 插入默认系统配置
INSERT INTO system_settings (key, value) VALUES
    ('max_ltv_ratio', '85'),
    ('ai_thinking_budget', '4096'),
    ('risk_threshold', '60'),
    ('system_notice', '"当前深圳区域政策向好。"'),
    ('data_masking_enabled', 'true'),
    ('rating_a_threshold', '85'),
    ('rating_b_threshold', '65'),
    ('session_timeout', '30'),
    ('ip_check_enabled', 'true')
ON CONFLICT (key) DO NOTHING;

-- =====================================================
-- 7. 操作日志表 (audit_logs)
-- =====================================================
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    admin_id UUID REFERENCES admin_users(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    module TEXT NOT NULL,
    ip TEXT,
    details TEXT,
    risk_level TEXT NOT NULL DEFAULT 'LOW' CHECK (risk_level IN ('LOW', 'MEDIUM', 'HIGH')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_admin_id ON audit_logs(admin_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
CREATE INDEX idx_audit_logs_risk_level ON audit_logs(risk_level);

-- =====================================================
-- 8. 订阅表 (subscriptions)
-- =====================================================
CREATE TABLE IF NOT EXISTS subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    subscription_type TEXT NOT NULL,
    keywords TEXT[] DEFAULT ARRAY[]::TEXT[],
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);

-- =====================================================
-- 9. 更新时间触发器
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_assets_updated_at
    BEFORE UPDATE ON assets
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_system_settings_updated_at
    BEFORE UPDATE ON system_settings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 10. Row Level Security (RLS) 策略
-- =====================================================

-- 启用 RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE decision_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- 用户表策略
CREATE POLICY "Users can view own profile" ON users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE USING (auth.uid() = id);

-- 资产表策略 (公开读取已发布资产)
CREATE POLICY "Anyone can view published assets" ON assets
    FOR SELECT USING (is_published = TRUE);

CREATE POLICY "Admins can manage assets" ON assets
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE user_id = auth.uid() 
            AND admin_role IN ('SUPER_ADMIN', 'OPERATOR')
        )
    );

-- 审计结果策略
CREATE POLICY "Users can view own audit results" ON audit_results
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can create own audit results" ON audit_results
    FOR INSERT WITH CHECK (user_id = auth.uid());

-- 决策报告策略
CREATE POLICY "Users can view own reports" ON decision_reports
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can create own reports" ON decision_reports
    FOR INSERT WITH CHECK (user_id = auth.uid());

-- 订阅策略
CREATE POLICY "Users can manage own subscriptions" ON subscriptions
    FOR ALL USING (user_id = auth.uid());

-- 系统设置策略 (仅管理员)
CREATE POLICY "Admins can view settings" ON system_settings
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM admin_users WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Super admins can update settings" ON system_settings
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE user_id = auth.uid() 
            AND admin_role = 'SUPER_ADMIN'
        )
    );

-- 审计日志策略 (仅特定管理员可查看)
CREATE POLICY "Admins can view audit logs" ON audit_logs
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE user_id = auth.uid() 
            AND admin_role IN ('SUPER_ADMIN', 'LEGAL')
        )
    );

-- =====================================================
-- 11. 初始化示例数据
-- =====================================================

-- 插入示例资产数据
INSERT INTO assets (title, location, district, type, area, starting_price, appraisal_price, net_financing_space, estimated_period, advantage, risk_tip, description, risk_level) VALUES
    ('南山区后海滨路实物资产获取项目', '深圳市南山区后海滨路', '南山区', '住宅', 125, 850, 1200, 1.5, '30-45天', '核心地段权属清晰，银行准入评分高，变现性极佳。', '建议核实当前租赁权存续状态。', '本项目位于后海核心商务区辐射带，为精装修高端住宅实物资产，具备完整的物权凭证，可直接进行权属转让。', '低'),
    ('福田CBD甲级商务中心商业权属交易', '深圳市福田区福华一路', '福田区', '商业', 280, 1500, 2200, 3.2, '45-60天', '地段稀缺，带稳定租约，是企业资产配置的优质标的。', '需关注商业地产信贷政策的实时波动。', '位于福田金融中心核心地带，商业用途清晰，无历史遗留产权纠纷，属于典型的优质存量资产物权转让项目。', '中'),
    ('宝安石岩智造产业园实物厂房项目', '深圳市宝安区石岩街道', '宝安区', '工业', 1200, 2200, 3000, 4.5, '40-55天', '符合产业准入导向，生产性空间权属独立。', '需配合当地产业办进行受让人资格审核。', '标准工业厂房，具备独立的房产证明，结构稳固，电力及环保配套齐全，可立即投入生产经营。', '低'),
    ('龙华红山配套成熟住宅物权直转', '深圳市龙华区民繁路', '龙华区', '住宅', 89, 520, 780, 1.2, '25-35天', '低总价、高流转，评估值稳步提升。', '同区域对标项目较多，需精准把握获取成本。', '地铁口成熟社区住宅资产，权属无争议，周边配套极端完善，具备极高的居住及抵押融资价值。', '中')
ON CONFLICT DO NOTHING;
