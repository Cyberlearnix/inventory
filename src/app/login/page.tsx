'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Mail, Lock, ArrowLeft } from 'lucide-react';

export default function LoginPage() {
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
                    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                        <Image src="/logo.png" alt="SwiftStock" width={48} height={48} style={{ marginBottom: '1rem' }} />
                        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Welcome Back</h1>
                        <p style={{ color: 'var(--secondary)', marginTop: '0.5rem' }}>Login to manage your business.</p>
                    </div>

                    <form style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Email Address</label>
                            <div style={{ position: 'relative' }}>
                                <Mail size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--secondary)' }} />
                                <input
                                    type="email"
                                    placeholder="rahul@example.com"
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

                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Password</label>
                                <Link href="#" style={{ fontSize: '0.8125rem', color: 'var(--primary)', fontWeight: 500 }}>Forgot password?</Link>
                            </div>
                            <div style={{ position: 'relative' }}>
                                <Lock size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--secondary)' }} />
                                <input
                                    type="password"
                                    placeholder="••••••••"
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

                        <Link href="/dashboard" style={{
                            background: 'var(--primary)',
                            color: 'white',
                            padding: '0.875rem',
                            borderRadius: 'var(--radius)',
                            textAlign: 'center',
                            fontWeight: 600,
                            marginTop: '0.5rem',
                            boxShadow: '0 4px 6px rgba(99, 102, 241, 0.2)'
                        }}>
                            Login
                        </Link>
                    </form>

                    <p style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.875rem', color: 'var(--secondary)' }}>
                        Don't have a store? <Link href="/signup" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign up free</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
