'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Globe,
    Coins,
    Building2,
    Briefcase,
    Percent,
    CreditCard,
    ArrowRight,
    Check,
    Loader2
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

const countries = [
    { name: 'India', code: 'IN', currency: 'INR', flag: '🇮🇳' },
    { name: 'United States', code: 'US', currency: 'USD', flag: '🇺🇸' },
    { name: 'United Kingdom', code: 'GB', currency: 'GBP', flag: '🇬🇧' },
    { name: 'United Arab Emirates', code: 'AE', currency: 'AED', flag: '🇦🇪' },
];

const industries = [
    'Fashion & Apparel',
    'Electronics',
    'Food & Beverages',
    'Home & Decor',
    'Health & Beauty',
    'Automotive',
    'Services',
    'Other'
];

export default function OnboardingPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [shop, setShop] = useState<any>(null);

    const [formData, setFormData] = useState({
        country: 'India',
        currency: 'INR',
        business_type: 'individual',
        industry: 'Fashion & Apparel',
        tax_rate: '0',
        enable_payments: true
    });

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            router.push('/signup');
            return;
        }

        const { data: shopData } = await supabase
            .from('shops')
            .select('*')
            .eq('owner_id', user.id)
            .single();

        if (shopData) {
            if (shopData.onboarding_completed) {
                router.push('/dashboard');
            } else {
                setShop(shopData);
                setLoading(false);
            }
        } else {
            // This should ideally not happen if they come from signup
            router.push('/signup');
        }
    };

    const handleNext = () => setStep(s => s + 1);
    const handleBack = () => setStep(s => s - 1);

    const handleSubmit = async () => {
        setSaving(true);
        try {
            const { error } = await supabase
                .from('shops')
                .update({
                    country: formData.country,
                    currency: formData.currency,
                    business_type: formData.business_type,
                    industry: formData.industry,
                    tax_rate: parseFloat(formData.tax_rate),
                    onboarding_completed: true
                })
                .eq('id', shop.id);

            if (error) throw error;
            router.push('/dashboard');
        } catch (error) {
            console.error(error);
            alert('Something went wrong. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>
            <Loader2 className="animate-spin" size={48} color="var(--primary)" />
        </div>
    );

    return (
        <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '4rem 2rem' }}>
            <div style={{ width: '100%', maxWidth: '600px' }}>
                {/* Progress Bar */}
                <div style={{ display: 'flex', gap: '8px', marginBottom: '3rem' }}>
                    {[1, 2, 3].map(i => (
                        <div key={i} style={{
                            flex: 1,
                            height: '6px',
                            borderRadius: '10px',
                            background: i <= step ? 'var(--primary)' : '#e2e8f0',
                            transition: 'all 0.3s ease'
                        }} />
                    ))}
                </div>

                <AnimatePresence mode="wait">
                    {step === 1 && (
                        <motion.div
                            key="step1"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '1rem', color: '#1e293b' }}>Let's set up your business details.</h1>
                            <p style={{ color: '#64748b', fontSize: '1.125rem', marginBottom: '3rem' }}>This helps us configure your store with the right currency and regulations.</p>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                                <div>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem', fontWeight: 700, marginBottom: '1rem', color: '#475569' }}>
                                        <Globe size={18} /> SELECT COUNTRY
                                    </label>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem' }}>
                                        {countries.map(c => (
                                            <button
                                                key={c.code}
                                                onClick={() => setFormData({ ...formData, country: c.name, currency: c.currency })}
                                                style={{
                                                    padding: '1.25rem',
                                                    borderRadius: '16px',
                                                    border: formData.country === c.name ? '2px solid var(--primary)' : '2px solid #e2e8f0',
                                                    background: formData.country === c.name ? 'white' : 'transparent',
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    alignItems: 'center',
                                                    gap: '8px',
                                                    cursor: 'pointer',
                                                    transition: 'all 0.2s'
                                                }}
                                            >
                                                <span style={{ fontSize: '2rem' }}>{c.flag}</span>
                                                <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{c.name}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem', fontWeight: 700, marginBottom: '1rem', color: '#475569' }}>
                                        <Coins size={18} /> CURRENCY
                                    </label>
                                    <input
                                        type="text"
                                        disabled
                                        value={formData.currency}
                                        style={{ width: '100%', padding: '1rem', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#fff' }}
                                    />
                                </div>

                                <button
                                    onClick={handleNext}
                                    style={{
                                        width: '100%',
                                        padding: '1.25rem',
                                        background: '#000',
                                        color: 'white',
                                        borderRadius: '16px',
                                        fontWeight: 700,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '8px',
                                        marginTop: '1rem'
                                    }}
                                >
                                    Continue <ArrowRight size={20} />
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {step === 2 && (
                        <motion.div
                            key="step2"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '1rem', color: '#1e293b' }}>Tell us about your industry.</h1>
                            <p style={{ color: '#64748b', fontSize: '1.125rem', marginBottom: '3rem' }}>We'll customize your dashboard based on what you sell.</p>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                                <div>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem', fontWeight: 700, marginBottom: '1rem', color: '#475569' }}>
                                        <Building2 size={18} /> BUSINESS TYPE
                                    </label>
                                    <div style={{ display: 'flex', gap: '1rem' }}>
                                        {['individual', 'company'].map(type => (
                                            <button
                                                key={type}
                                                onClick={() => setFormData({ ...formData, business_type: type })}
                                                style={{
                                                    flex: 1,
                                                    padding: '1.25rem',
                                                    borderRadius: '16px',
                                                    border: formData.business_type === type ? '2px solid var(--primary)' : '2px solid #e2e8f0',
                                                    background: formData.business_type === type ? 'white' : 'transparent',
                                                    textTransform: 'capitalize',
                                                    fontWeight: 600,
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                {type}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem', fontWeight: 700, marginBottom: '1rem', color: '#475569' }}>
                                        <Briefcase size={18} /> SELECT INDUSTRY
                                    </label>
                                    <select
                                        value={formData.industry}
                                        onChange={e => setFormData({ ...formData, industry: e.target.value })}
                                        style={{
                                            width: '100%',
                                            padding: '1.25rem',
                                            borderRadius: '16px',
                                            border: '2px solid #e2e8f0',
                                            background: '#fff',
                                            fontSize: '1rem',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                            appearance: 'none',
                                            backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'24\' height=\'24\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'currentColor\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpolyline points=\'6 9 12 15 18 9\'%3E%3C/polyline%3E%3C/svg%3E")',
                                            backgroundRepeat: 'no-repeat',
                                            backgroundPosition: 'right 1rem center',
                                            backgroundSize: '1.2em'
                                        }}
                                    >
                                        <option value="">Choose Industry</option>
                                        {industries.map(ind => (
                                            <option key={ind} value={ind}>{ind}</option>
                                        ))}
                                    </select>
                                </div>

                                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                    <button onClick={handleBack} style={{ flex: 1, padding: '1.25rem', borderRadius: '16px', border: '2px solid #e2e8f0', fontWeight: 700 }}>Back</button>
                                    <button onClick={handleNext} style={{ flex: 2, padding: '1.25rem', background: '#000', color: 'white', borderRadius: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                        Almost there <ArrowRight size={20} />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {step === 3 && (
                        <motion.div
                            key="step3"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '1rem', color: '#1e293b' }}>Final touch: Taxes & Payments.</h1>
                            <p style={{ color: '#64748b', fontSize: '1.125rem', marginBottom: '3rem' }}>Set your tax rules and enable payment collections.</p>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '20px', border: '1px solid #e2e8f0' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.5rem' }}>
                                        <div style={{ background: '#f0fdf4', padding: '8px', borderRadius: '10px' }}>
                                            <Percent size={20} color="#10b981" />
                                        </div>
                                        <div>
                                            <h4 style={{ fontWeight: 700 }}>Sales Tax / VAT</h4>
                                            <p style={{ fontSize: '0.8125rem', color: '#64748b' }}>Apply this percentage to all your orders.</p>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <input
                                            type="number"
                                            value={formData.tax_rate}
                                            onChange={e => setFormData({ ...formData, tax_rate: e.target.value })}
                                            style={{ width: '80px', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0', fontWeight: 700, textAlign: 'center' }}
                                        />
                                        <span style={{ fontWeight: 600, color: '#475569' }}>% Tax Rate</span>
                                    </div>
                                </div>

                                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '20px', border: '1px solid #e2e8f0' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ background: '#eff6ff', padding: '8px', borderRadius: '10px' }}>
                                                <CreditCard size={20} color="#3b82f6" />
                                            </div>
                                            <div>
                                                <h4 style={{ fontWeight: 700 }}>Local Payment Gateway</h4>
                                                <p style={{ fontSize: '0.8125rem', color: '#64748b' }}>Accept UPI, Cards, and Wallets.</p>
                                            </div>
                                        </div>
                                        <div
                                            onClick={() => setFormData({ ...formData, enable_payments: !formData.enable_payments })}
                                            style={{
                                                width: '48px',
                                                height: '24px',
                                                background: formData.enable_payments ? 'var(--primary)' : '#e2e8f0',
                                                borderRadius: '20px',
                                                cursor: 'pointer',
                                                position: 'relative',
                                                transition: 'all 0.3s'
                                            }}
                                        >
                                            <div style={{
                                                position: 'absolute',
                                                top: '2px',
                                                left: formData.enable_payments ? '26px' : '2px',
                                                width: '20px',
                                                height: '20px',
                                                background: 'white',
                                                borderRadius: '50%',
                                                transition: 'all 0.3s'
                                            }} />
                                        </div>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                    <button onClick={handleBack} style={{ flex: 1, padding: '1.25rem', borderRadius: '16px', border: '2px solid #e2e8f0', fontWeight: 700 }}>Back</button>
                                    <button
                                        onClick={handleSubmit}
                                        disabled={saving}
                                        style={{
                                            flex: 2,
                                            padding: '1.25rem',
                                            background: '#000',
                                            color: 'white',
                                            borderRadius: '16px',
                                            fontWeight: 700,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '8px'
                                        }}
                                    >
                                        {saving ? <Loader2 className="animate-spin" size={20} /> : <><Check size={20} /> Finish Setup</>}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
