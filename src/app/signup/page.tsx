'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Store, Mail, User, Loader2, KeyRound, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';

export default function SignupPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [step, setStep] = useState<'details' | 'otp'>('details');
    const [otp, setOtp] = useState('');

    const [formData, setFormData] = useState({
        shopName: '',
        fullName: '',
        email: '',
    });

    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const { error: otpError } = await supabase.auth.signInWithOtp({
                email: formData.email,
                options: {
                    data: {
                        full_name: formData.fullName,
                        shop_name: formData.shopName
                    }
                }
            });

            if (otpError) throw otpError;
            setStep('otp');
        } catch (err: any) {
            setError(err.message || "Failed to send OTP");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const { data: { session }, error: verifyError } = await supabase.auth.verifyOtp({
                email: formData.email,
                token: otp,
                type: 'email'
            });

            if (verifyError) throw verifyError;
            if (!session) throw new Error("Verification failed");

            // Create the shop entry if it doesn't exist
            const slug = formData.shopName.toLowerCase().replace(/[^a-z0-9]/g, '-');
            const { error: shopError } = await supabase
                .from('shops')
                .insert([
                    {
                        owner_id: session.user.id,
                        name: formData.shopName,
                        slug: slug,
                        category: 'General'
                    }
                ]);

            // If shop already exists (returning user), we ignore the error
            if (shopError && shopError.code !== '23505') {
                console.error('Shop creation error:', shopError);
            }

            router.push('/onboarding');
        } catch (err: any) {
            setError(err.message || "Invalid OTP");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--background)' }}>
            {/* Left Side - Form */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '2rem' }}>
                <header style={{ marginBottom: '4rem' }}>
                    <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--secondary)' }}>
                        <ArrowLeft size={20} />
                        Back to Home
                    </Link>
                </header>

                <div style={{ maxWidth: '400px', margin: '0 auto', width: '100%' }}>
                    <AnimatePresence mode="wait">
                        {step === 'details' ? (
                            <motion.div
                                key="details"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                            >
                                <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                                    <Image src="/logo.png" alt="SwiftStock" width={48} height={48} style={{ marginBottom: '1rem' }} />
                                    <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Start your 14-day free trial</h1>
                                    <p style={{ color: 'var(--secondary)', marginTop: '0.5rem' }}>No password needed. We'll send an OTP.</p>
                                </div>

                                {error && (
                                    <div style={{ padding: '1rem', background: '#fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
                                        {error}
                                    </div>
                                )}

                                <form onSubmit={handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Shop Name</label>
                                        <div style={{ position: 'relative' }}>
                                            <Store size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--secondary)' }} />
                                            <input
                                                type="text"
                                                required
                                                placeholder="e.g. Rahul's Fashion"
                                                value={formData.shopName}
                                                onChange={(e) => setFormData({ ...formData, shopName: e.target.value })}
                                                style={{
                                                    width: '100%',
                                                    padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                                                    borderRadius: '8px',
                                                    border: '1px solid var(--border)',
                                                    background: 'var(--card)'
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Full Name</label>
                                        <div style={{ position: 'relative' }}>
                                            <User size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--secondary)' }} />
                                            <input
                                                type="text"
                                                required
                                                placeholder="Rahul Sharma"
                                                value={formData.fullName}
                                                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                                style={{
                                                    width: '100%',
                                                    padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                                                    borderRadius: '8px',
                                                    border: '1px solid var(--border)',
                                                    background: 'var(--card)'
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Email Address</label>
                                        <div style={{ position: 'relative' }}>
                                            <Mail size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--secondary)' }} />
                                            <input
                                                type="email"
                                                required
                                                placeholder="rahul@example.com"
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                style={{
                                                    width: '100%',
                                                    padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                                                    borderRadius: '8px',
                                                    border: '1px solid var(--border)',
                                                    background: 'var(--card)'
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        style={{
                                            background: 'var(--primary)',
                                            color: 'white',
                                            padding: '1rem',
                                            borderRadius: 'var(--radius)',
                                            textAlign: 'center',
                                            fontWeight: 600,
                                            marginTop: '1rem',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '0.5rem'
                                        }}
                                    >
                                        {loading ? <Loader2 size={20} className="animate-spin" /> : 'Receive OTP'}
                                    </button>
                                </form>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="otp"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                            >
                                <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                                    <div style={{ background: 'var(--primary)', width: '64px', height: '64px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', color: 'white' }}>
                                        <KeyRound size={32} />
                                    </div>
                                    <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Enter Verification Code</h1>
                                    <p style={{ color: 'var(--secondary)', marginTop: '0.5rem' }}>We've sent a code to <b>{formData.email}</b></p>
                                </div>

                                {error && (
                                    <div style={{ padding: '1rem', background: '#fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
                                        {error}
                                    </div>
                                )}

                                <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                    <input
                                        type="text"
                                        required
                                        maxLength={8}
                                        placeholder="00000000"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value)}
                                        style={{
                                            width: '100%',
                                            padding: '1rem',
                                            borderRadius: '12px',
                                            border: '2px solid var(--border)',
                                            background: 'var(--card)',
                                            fontSize: '1.8rem',
                                            textAlign: 'center',
                                            letterSpacing: '0.3rem',
                                            fontWeight: 700
                                        }}
                                    />

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        style={{
                                            background: 'var(--primary)',
                                            color: 'white',
                                            padding: '1rem',
                                            borderRadius: 'var(--radius)',
                                            textAlign: 'center',
                                            fontWeight: 600,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '0.5rem'
                                        }}
                                    >
                                        {loading ? <Loader2 size={20} className="animate-spin" /> : 'Verify & Setup Store'}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setStep('details')}
                                        style={{ color: 'var(--secondary)', fontSize: '0.875rem', fontWeight: 500 }}
                                    >
                                        Change Email Address
                                    </button>
                                </form>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--secondary)' }}>
                        Already have a store? <Link href="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Login</Link>
                    </p>
                </div>
            </div>

            {/* Right Side - Design/Info */}
            <div style={{
                flex: 1,
                background: 'var(--primary)',
                color: 'white',
                padding: '4rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                position: 'relative',
                overflow: 'hidden'
            }}>
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <h2 style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '1.5rem', lineHeight: 1.1 }}>Join 5,000+ business owners growing with SwiftStock.</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        {[
                            "Launch your online store in seconds",
                            "Unlimited products & variations",
                            "Low stock alerts & inventory tracking",
                            "24/7 dedicated support"
                        ].map((text, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{ background: 'rgba(255,255,255,0.2)', padding: '4px', borderRadius: '50%' }}>
                                    <CheckCircle2 size={16} />
                                </div>
                                <span style={{ fontSize: '1.125rem', fontWeight: 500 }}>{text}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Decorative Circles */}
                <div style={{ position: 'absolute', top: '-100px', right: '-100px', width: '400px', height: '400px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }}></div>
                <div style={{ position: 'absolute', bottom: '-50px', left: '-50px', width: '300px', height: '300px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }}></div>
            </div>
        </div>
    );
}
