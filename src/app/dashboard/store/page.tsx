'use client';

import { useState, useEffect } from 'react';
import { ExternalLink, Copy, Check, Globe, Layout, Palette, Save, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function StoreSettings() {
    const [shop, setShop] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [copied, setCopied] = useState(false);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        category: '',
        slug: ''
    });

    useEffect(() => {
        fetchShop();
    }, []);

    const fetchShop = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data: shopData } = await supabase
                .from('shops')
                .select('*')
                .eq('owner_id', user.id)
                .single();

            if (shopData) {
                setShop(shopData);
                setFormData({
                    name: shopData.name,
                    category: shopData.category || '',
                    slug: shopData.slug
                });
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const { error } = await supabase
                .from('shops')
                .update({
                    name: formData.name,
                    category: formData.category,
                    slug: formData.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-')
                })
                .eq('id', shop.id);

            if (error) throw error;
            alert('Settings saved successfully!');
            fetchShop();
        } catch (error) {
            alert('Error saving settings. The URL slug might already be taken.');
        } finally {
            setSaving(false);
        }
    };

    const storeUrl = typeof window !== 'undefined' ? `${window.location.origin}/store/${shop?.slug}` : '';

    const copyToClipboard = () => {
        navigator.clipboard.writeText(storeUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (loading) return (
        <div style={{ height: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Loader2 className="animate-spin" size={48} color="var(--primary)" />
        </div>
    );

    return (
        <div className="animate-fade-in">
            <header style={{ marginBottom: '2.5rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Online Store</h1>
                <p style={{ color: 'var(--secondary)' }}>Manage your public storefront availability and design.</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {/* Live Preview Card */}
                    <div style={{
                        background: 'var(--card)',
                        padding: '2rem',
                        borderRadius: 'var(--radius)',
                        border: '1px solid var(--border)',
                        boxShadow: 'var(--shadow-sm)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <Globe size={24} color="var(--primary)" />
                                <h3 style={{ fontSize: '1.25rem' }}>Store Visibility</h3>
                            </div>
                            <span style={{ padding: '4px 12px', background: '#ecfdf5', color: '#10b981', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600 }}>Live</span>
                        </div>

                        <p style={{ color: 'var(--secondary)', marginBottom: '1rem', fontSize: '0.875rem' }}>Your store is publically accessible at:</p>

                        <div style={{
                            display: 'flex',
                            background: 'var(--input)',
                            padding: '0.75rem 1rem',
                            borderRadius: '12px',
                            border: '1px solid var(--border)',
                            alignItems: 'center',
                            gap: '1rem',
                            marginBottom: '1.5rem'
                        }}>
                            <span style={{ fontSize: '0.875rem', fontWeight: 500, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>{storeUrl}</span>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button onClick={copyToClipboard} style={{ padding: '8px', borderRadius: '8px', border: 'none', background: 'white', cursor: 'pointer', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                                    {copied ? <Check size={18} color="#10b981" /> : <Copy size={18} />}
                                </button>
                                <a href={storeUrl} target="_blank" style={{ padding: '8px', borderRadius: '8px', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center' }}>
                                    <ExternalLink size={18} />
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* General Settings */}
                    <div style={{
                        background: 'var(--card)',
                        padding: '2rem',
                        borderRadius: 'var(--radius)',
                        border: '1px solid var(--border)',
                    }}>
                        <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Store Information</h3>
                        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Store Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--input)' }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Store Category</label>
                                <select
                                    value={formData.category}
                                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--input)', cursor: 'pointer' }}
                                >
                                    <option value="">Select Category</option>
                                    <option value="Fashion & Apparel">Fashion & Apparel</option>
                                    <option value="Electronics">Electronics</option>
                                    <option value="Grocery & Food">Grocery & Food</option>
                                    <option value="Home & Decor">Home & Decor</option>
                                    <option value="Health & Beauty">Health & Beauty</option>
                                    <option value="Automotive">Automotive</option>
                                    <option value="Books & Stationery">Books & Stationery</option>
                                    <option value="General Store">General Store</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>URL Slug</label>
                                <div style={{ display: 'flex', alignItems: 'center', background: 'var(--input)', border: '1px solid var(--border)', borderRadius: '8px', paddingLeft: '1rem' }}>
                                    <span style={{ fontSize: '0.875rem', opacity: 0.5 }}>/store/</span>
                                    <input
                                        type="text"
                                        value={formData.slug}
                                        onChange={e => setFormData({ ...formData, slug: e.target.value })}
                                        style={{ flex: 1, padding: '0.75rem', border: 'none', background: 'transparent' }}
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={saving}
                                style={{
                                    background: 'var(--primary)',
                                    color: 'white',
                                    padding: '1rem',
                                    borderRadius: '12px',
                                    fontWeight: 600,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '0.5rem'
                                }}
                            >
                                {saving ? <Loader2 className="animate-spin" size={20} /> : <><Save size={20} /> Update Settings</>}
                            </button>
                        </form>
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {/* Appearance Card */}
                    <div style={{
                        background: 'var(--card)',
                        padding: '1.5rem',
                        borderRadius: 'var(--radius)',
                        border: '1px solid var(--border)',
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                            <Palette size={20} color="var(--primary)" />
                            <h4 style={{ fontWeight: 600 }}>Appearance</h4>
                        </div>
                        <p style={{ fontSize: '0.8125rem', color: 'var(--secondary)', marginBottom: '1.5rem' }}>Customize how your storefront looks to customers.</p>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <button style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--input)', display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.875rem', fontWeight: 500 }}>
                                <Layout size={18} /> Use Default Theme
                            </button>
                            <button disabled style={{ padding: '0.75rem', borderRadius: '8px', border: '1px dashed var(--border)', background: 'transparent', display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.875rem', color: 'var(--secondary)' }}>
                                <Palette size={18} /> Custom Theme (Pro)
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
