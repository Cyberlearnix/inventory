'use client';

import { motion } from 'framer-motion';
import { Package, ShoppingBag, TrendingUp, AlertTriangle } from 'lucide-react';

export default function Dashboard() {
    const stats = [
        { label: "Total Sales", value: "₹45,230", icon: <TrendingUp size={24} />, color: "#10b981" },
        { label: "Total Orders", value: "124", icon: <ShoppingBag size={24} />, color: "#6366f1" },
        { label: "Low Stock Items", value: "8", icon: <AlertTriangle size={24} />, color: "#f59e0b" },
        { label: "Active Products", value: "45", icon: <Package size={24} />, color: "#3b82f6" },
    ];

    return (
        <div className="animate-fade-in">
            <header style={{ marginBottom: '2.5rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Welcome back, John 👋</h1>
                <p style={{ color: 'var(--secondary)' }}>Here's what's happening with your store today.</p>
            </header>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '1.5rem',
                marginBottom: '2.5rem'
            }}>
                {stats.map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        style={{
                            padding: '1.5rem',
                            background: 'var(--card)',
                            borderRadius: 'var(--radius)',
                            border: '1px solid var(--border)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '1.25rem',
                            boxShadow: 'var(--shadow-sm)'
                        }}
                    >
                        <div style={{
                            width: '52px',
                            height: '52px',
                            borderRadius: '12px',
                            background: `${stat.color}15`,
                            color: stat.color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            {stat.icon}
                        </div>
                        <div>
                            <p style={{ fontSize: '0.875rem', color: 'var(--secondary)', marginBottom: '0.25rem' }}>{stat.label}</p>
                            <h3 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stat.value}</h3>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
                <div style={{
                    background: 'var(--card)',
                    padding: '1.5rem',
                    borderRadius: 'var(--radius)',
                    border: '1px solid var(--border)',
                    minHeight: '300px'
                }}>
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Recent Orders</h3>
                    <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--secondary)' }}>
                        <ShoppingBag size={48} style={{ marginBottom: '1rem', opacity: 0.2 }} />
                        <p>No orders yet. Start selling to see them here!</p>
                    </div>
                </div>

                <div style={{
                    background: 'var(--card)',
                    padding: '1.5rem',
                    borderRadius: 'var(--radius)',
                    border: '1px solid var(--border)'
                }}>
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Inventory Alerts</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {[1, 2, 3].map(item => (
                            <div key={item} style={{
                                padding: '0.75rem',
                                background: 'var(--input)',
                                borderRadius: '8px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                            }}>
                                <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>Example Product {item}</span>
                                <span style={{ fontSize: '0.75rem', color: '#f59e0b', fontWeight: 600 }}>Low Stock (2)</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
