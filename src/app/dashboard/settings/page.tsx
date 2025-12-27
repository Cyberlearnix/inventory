'use client';

import { useState, useEffect } from 'react';
import { User, Shield, Bell, CreditCard, Save, Loader2, LogOut } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [user, setUser] = useState<any>(null);
    const [formData, setFormData] = useState({
        full_name: '',
        email: ''
    });

    useEffect(() => {
        fetchUser();
    }, []);

    const fetchUser = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setUser(user);
                setFormData({
                    full_name: user.user_metadata?.full_name || '',
                    email: user.email || ''
                });
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const { error } = await supabase.auth.updateUser({
                data: { full_name: formData.full_name }
            });
            if (error) throw error;
            alert('Profile updated successfully!');
        } catch (error: any) {
            alert(error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.push('/login');
    };

    if (loading) return (
        <div style={{ height: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Loader2 className="animate-spin" size={48} color="var(--primary)" />
        </div>
    );

    return (
        <div className="animate-fade-in">
            <header style={{ marginBottom: '2.5rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Settings</h1>
                <p style={{ color: 'var(--secondary)' }}>Manage your account settings and preferences.</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: '3rem' }}>
                <aside style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <button style={{ padding: '0.75rem 1rem', borderRadius: '8px', background: 'var(--input)', border: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 600, color: 'var(--primary)', textAlign: 'left' }}>
                        <User size={18} /> Profile Details
                    </button>
                    <button disabled style={{ padding: '0.75rem 1rem', borderRadius: '8px', background: 'transparent', border: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 500, color: 'var(--secondary)', textAlign: 'left', opacity: 0.5 }}>
                        <Shield size={18} /> Security
                    </button>
                    <button disabled style={{ padding: '0.75rem 1rem', borderRadius: '8px', background: 'transparent', border: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 500, color: 'var(--secondary)', textAlign: 'left', opacity: 0.5 }}>
                        <Bell size={18} /> Notifications
                    </button>
                    <button disabled style={{ padding: '0.75rem 1rem', borderRadius: '8px', background: 'transparent', border: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 500, color: 'var(--secondary)', textAlign: 'left', opacity: 0.5 }}>
                        <CreditCard size={18} /> Billing
                    </button>
                </aside>

                <div style={{ maxWidth: '600px' }}>
                    <div style={{ background: 'var(--card)', padding: '2rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', marginBottom: '2rem' }}>
                        <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Profile Information</h3>
                        <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Full Name</label>
                                <input
                                    type="text"
                                    value={formData.full_name}
                                    onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--input)' }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Email Address</label>
                                <input
                                    type="email"
                                    disabled
                                    value={formData.email}
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--input)', opacity: 0.6 }}
                                />
                                <p style={{ fontSize: '0.75rem', color: 'var(--secondary)', marginTop: '0.5rem' }}>Email cannot be changed after registration.</p>
                            </div>
                            <button
                                type="submit"
                                disabled={saving}
                                style={{
                                    background: 'var(--primary)',
                                    color: 'white',
                                    padding: '0.75rem 1.5rem',
                                    borderRadius: '12px',
                                    fontWeight: 600,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    width: 'fit-content'
                                }}
                            >
                                {saving ? <Loader2 className="animate-spin" size={18} /> : <><Save size={18} /> Save Changes</>}
                            </button>
                        </form>
                    </div>

                    <div style={{ background: '#fef2f2', padding: '1.5rem', borderRadius: 'var(--radius)', border: '1px solid #fee2e2' }}>
                        <h4 style={{ color: '#ef4444', fontWeight: 600, marginBottom: '0.5rem' }}>Danger Zone</h4>
                        <p style={{ fontSize: '0.875rem', color: '#991b1b', marginBottom: '1.5rem' }}>Once you sign out, you will need to verify your email again to access your dashboard.</p>
                        <button
                            onClick={handleSignOut}
                            style={{ padding: '0.75rem 1.5rem', background: '#ef4444', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                        >
                            <LogOut size={18} /> Sign Out
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
