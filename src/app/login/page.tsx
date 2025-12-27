'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Mail, ArrowLeft, Loader2, KeyRound } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';

export default function LoginPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [step, setStep] = useState<'email' | 'otp'>('email');
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');

    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const { error: otpError } = await supabase.auth.signInWithOtp({
                email: email,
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
            const { error: verifyError } = await supabase.auth.verifyOtp({
                email: email,
                token: otp,
                type: 'email'
            });

            if (verifyError) throw verifyError;
            router.push('/dashboard');
        } catch (err: any) {
            setError(err.message || "Invalid OTP");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--background)', padding: '2rem' }}>
            <div style={{ width: '100%', maxWidth: '400px' }}>
                <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--secondary)', marginBottom: '2rem' }}>
                    <ArrowLeft size={18} />
                    Back to Home
                </Link>

                <div style={{
                    background: 'var(--card)',
                    padding: '2.5rem',
                    borderRadius: 'var(--radius)',
                    border: '1px solid var(--border)',
                    boxShadow: 'var(--shadow)'
                }}>
                    <AnimatePresence mode="wait">
                        {step === 'email' ? (
                            <motion.div
                                key="email"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                            >
                                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                                    <Image src="/logo.png" alt="SwiftStock" width={48} height={48} style={{ marginBottom: '1rem' }} />
                                    <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Welcome Back</h1>
                                    <p style={{ color: 'var(--secondary)', marginTop: '0.5rem' }}>Login securely with Email OTP.</p>
                                </div>

                                {error && (
                                    <div style={{ padding: '0.75rem', background: '#fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.8125rem', textAlign: 'center' }}>
                                        {error}
                                    </div>
                                )}

                                <form onSubmit={handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Email Address</label>
                                        <div style={{ position: 'relative' }}>
                                            <Mail size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--secondary)' }} />
                                            <input
                                                type="email"
                                                required
                                                placeholder="rahul@example.com"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                style={{
                                                    width: '100%',
                                                    padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                                                    borderRadius: '8px',
                                                    border: '1px solid var(--border)',
                                                    background: 'var(--input)'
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
                                            padding: '0.875rem',
                                            borderRadius: 'var(--radius)',
                                            fontWeight: 600,
                                            marginTop: '0.5rem',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '0.5rem'
                                        }}
                                    >
                                        {loading ? <Loader2 size={20} className="animate-spin" /> : 'Send OTP'}
                                    </button>
                                </form>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="otp"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                            >
                                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                                    <div style={{ background: 'var(--primary)', width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', color: 'white' }}>
                                        <KeyRound size={24} />
                                    </div>
                                    <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Verification Code</h1>
                                    <p style={{ color: 'var(--secondary)', marginTop: '0.5rem' }}>Sent to <b>{email}</b></p>
                                </div>

                                {error && (
                                    <div style={{ padding: '0.75rem', background: '#fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.8125rem', textAlign: 'center' }}>
                                        {error}
                                    </div>
                                )}

                                <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                    <input
                                        type="text"
                                        required
                                        maxLength={8}
                                        placeholder="00000000"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value)}
                                        style={{
                                            width: '100%',
                                            padding: '0.75rem',
                                            borderRadius: '8px',
                                            border: '2px solid var(--border)',
                                            background: 'var(--input)',
                                            fontSize: '1.4rem',
                                            textAlign: 'center',
                                            letterSpacing: '0.2rem',
                                            fontWeight: 700
                                        }}
                                    />

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        style={{
                                            background: 'var(--primary)',
                                            color: 'white',
                                            padding: '0.875rem',
                                            borderRadius: 'var(--radius)',
                                            fontWeight: 600,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '0.5rem'
                                        }}
                                    >
                                        {loading ? <Loader2 size={20} className="animate-spin" /> : 'Login'}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setStep('email')}
                                        style={{ color: 'var(--secondary)', fontSize: '0.8125rem' }}
                                    >
                                        Back to Email
                                    </button>
                                </form>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <p style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.875rem', color: 'var(--secondary)' }}>
                        Don't have a store? <Link href="/signup" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign up free</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
