// 认证状态管理 Hook
import { useState, useEffect, useCallback } from 'react';
import { supabase, isMockMode } from '../lib/supabase';
import type { User as SupabaseUser } from '@supabase/supabase-js';

export interface AuthUser {
    id: string;
    email: string;
    companyName: string;
    phone: string;
    isLoggedIn: boolean;
    role: 'USER' | 'ADMIN' | 'BANK';
    adminRole?: 'SUPER_ADMIN' | 'OPERATOR' | 'DATA_ANALYST' | 'CUSTOMER_SERVICE' | 'LEGAL';
}

interface UseAuthReturn {
    user: AuthUser | null;
    loading: boolean;
    error: string | null;
    signIn: (email: string, password: string) => Promise<{ error: string | null }>;
    signUp: (email: string, password: string, companyName: string) => Promise<{ error: string | null }>;
    signOut: () => Promise<void>;
    signInAsAdmin: (username: string, password: string) => Promise<{ error: string | null }>;
}

export function useAuth(): UseAuthReturn {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // 从Supabase用户转换为应用用户
    const transformUser = useCallback(async (supabaseUser: SupabaseUser): Promise<AuthUser | null> => {
        try {
            // 获取用户详细信息
            const { data: userData } = await supabase
                .from('users')
                .select('*')
                .eq('id', supabaseUser.id)
                .single();

            // 检查是否为管理员
            const { data: adminData } = await supabase
                .from('admin_users')
                .select('*')
                .eq('user_id', supabaseUser.id)
                .single();

            return {
                id: supabaseUser.id,
                email: supabaseUser.email || '',
                companyName: userData?.company_name || '智策云用户',
                phone: userData?.phone || '',
                isLoggedIn: true,
                role: userData?.role || 'USER',
                adminRole: adminData?.admin_role
            };
        } catch {
            return {
                id: supabaseUser.id,
                email: supabaseUser.email || '',
                companyName: '智策云用户',
                phone: '',
                isLoggedIn: true,
                role: 'USER'
            };
        }
    }, []);

    // 初始化检查登录状态
    useEffect(() => {
        const initAuth = async () => {
            if (isMockMode) {
                // Mock模式: 从localStorage读取
                const savedUser = localStorage.getItem('zhice_active_user');
                if (savedUser) {
                    const parsed = JSON.parse(savedUser);
                    setUser({
                        id: parsed.id,
                        email: parsed.email || '',
                        companyName: parsed.companyName,
                        phone: parsed.phone,
                        isLoggedIn: true,
                        role: parsed.role,
                        adminRole: parsed.adminRole
                    });
                }
                setLoading(false);
                return;
            }

            try {
                const { data: { session } } = await supabase.auth.getSession();
                if (session?.user) {
                    const authUser = await transformUser(session.user);
                    setUser(authUser);
                }
            } catch (err) {
                console.error('Auth init error:', err);
            } finally {
                setLoading(false);
            }
        };

        initAuth();

        // 监听认证状态变化
        if (!isMockMode) {
            const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
                if (event === 'SIGNED_IN' && session?.user) {
                    const authUser = await transformUser(session.user);
                    setUser(authUser);
                } else if (event === 'SIGNED_OUT') {
                    setUser(null);
                }
            });

            return () => subscription.unsubscribe();
        }
    }, [transformUser]);

    // 登录
    const signIn = useCallback(async (email: string, password: string) => {
        setError(null);

        if (isMockMode) {
            // Mock模式登录
            const registeredUsers = JSON.parse(localStorage.getItem('zhice_registered_users') || '[]');
            const foundUser = registeredUsers.find((u: any) => u.username === email && u.password === password);

            if (foundUser || (email.length === 11 && password === '123456')) {
                const mockUser: AuthUser = {
                    id: 'USR-' + (foundUser?.id || Math.floor(Math.random() * 1000)),
                    email: email,
                    companyName: foundUser?.companyName || '智策云合作伙伴企业',
                    phone: email,
                    isLoggedIn: true,
                    role: 'USER'
                };
                localStorage.setItem('zhice_active_user', JSON.stringify(mockUser));
                setUser(mockUser);
                return { error: null };
            }
            return { error: '登录失败，请检查账号密码' };
        }

        try {
            const { data, error: signInError } = await supabase.auth.signInWithPassword({
                email,
                password
            });

            if (signInError) {
                setError(signInError.message);
                return { error: signInError.message };
            }

            if (data.user) {
                const authUser = await transformUser(data.user);
                setUser(authUser);
            }

            return { error: null };
        } catch (err: any) {
            const errorMsg = err.message || '登录失败';
            setError(errorMsg);
            return { error: errorMsg };
        }
    }, [transformUser]);

    // 注册
    const signUp = useCallback(async (email: string, password: string, companyName: string) => {
        setError(null);

        if (isMockMode) {
            // Mock模式注册
            const registeredUsers = JSON.parse(localStorage.getItem('zhice_registered_users') || '[]');
            const newUserRecord = { id: Date.now(), username: email, password, companyName };
            registeredUsers.push(newUserRecord);
            localStorage.setItem('zhice_registered_users', JSON.stringify(registeredUsers));

            const mockUser: AuthUser = {
                id: 'USR-' + newUserRecord.id,
                email: email,
                companyName: companyName,
                phone: email,
                isLoggedIn: true,
                role: 'USER'
            };
            localStorage.setItem('zhice_active_user', JSON.stringify(mockUser));
            setUser(mockUser);
            return { error: null };
        }

        try {
            const { data, error: signUpError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        company_name: companyName
                    }
                }
            });

            if (signUpError) {
                setError(signUpError.message);
                return { error: signUpError.message };
            }

            // 创建用户记录
            if (data.user) {
                await supabase.from('users').insert({
                    id: data.user.id,
                    email: email,
                    company_name: companyName,
                    role: 'USER'
                });

                const authUser = await transformUser(data.user);
                setUser(authUser);
            }

            return { error: null };
        } catch (err: any) {
            const errorMsg = err.message || '注册失败';
            setError(errorMsg);
            return { error: errorMsg };
        }
    }, [transformUser]);

    // 管理员登录
    const signInAsAdmin = useCallback(async (username: string, password: string) => {
        setError(null);

        if (isMockMode) {
            if (username === 'admin' && password === '123456') {
                const adminUser: AuthUser = {
                    id: 'ADM-001',
                    email: 'admin@zhice.com',
                    companyName: '系统管理中心',
                    phone: '13800000000',
                    isLoggedIn: true,
                    role: 'ADMIN',
                    adminRole: 'SUPER_ADMIN'
                };
                localStorage.setItem('zhice_active_user', JSON.stringify(adminUser));
                setUser(adminUser);
                return { error: null };
            }
            return { error: '管理员认证失败' };
        }

        // Supabase模式下，管理员也使用邮箱登录
        return signIn(username, password);
    }, [signIn]);

    // 登出
    const signOut = useCallback(async () => {
        if (isMockMode) {
            localStorage.removeItem('zhice_active_user');
            setUser(null);
            return;
        }

        await supabase.auth.signOut();
        setUser(null);
    }, []);

    return {
        user,
        loading,
        error,
        signIn,
        signUp,
        signOut,
        signInAsAdmin
    };
}

export default useAuth;
