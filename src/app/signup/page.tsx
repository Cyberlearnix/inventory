'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Store, Mail, Lock, User } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SignupPage() {
    const [step, setStep] = useState(1);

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
                    <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                        <Image src="/logo.png" alt="SwiftStock" width={48} height={48} style={{ marginBottom: '1rem' }} />
                        <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Start your 14-day free trial</h1>
                        <p style={{ color: 'var(--secondary)', marginTop: '0.5rem' }}>Setup your store in less than 2 minutes.</p>
                    </div>

                    <form style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Shop Name</label>
                            <div style={{ position: 'relative' }}>
                                <Store size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--secondary)' }} />
                                <input
                                    type="text"
                                    placeholder="e.g. Rahul's Fashion"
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
                                    placeholder="Rahul Sharma"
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
                                    placeholder="rahul@example.com"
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
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Password</label>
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
                                        background: 'var(--card)'
                                    }}
                                />
                            </div>
                        </div>

                        <Link href="/dashboard" className="cta-button" style={{
                            background: 'var(--primary)',
                            color: 'white',
                            padding: '1rem',
                            borderRadius: 'var(--radius)',
                            textAlign: 'center',
                            fontWeight: 600,
                            marginTop: '1rem'
                        }}>
                            Create My Store
                        </Link>
                    </form>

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
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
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
