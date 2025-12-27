'use client';

import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, TrendingDown, Users, DollarSign, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';

export default function AnalyticsPage() {
    const [loading, setLoading] = useState(true);
    const [salesData, setSalesData] = useState<any[]>([]);
    const [stats, setStats] = useState({
        totalRevenue: 0,
        averageOrderValue: 0,
        totalCustomers: 0,
        conversionRate: '3.2%'
    });

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        setLoading(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data: shop } = await supabase
                .from('shops')
                .select('id')
                .eq('owner_id', user.id)
                .single();

            if (shop) {
                const { data: orders } = await supabase
                    .from('orders')
                    .select('total_amount, created_at')
                    .eq('shop_id', shop.id);

                if (orders) {
                    const total = orders.reduce((sum, o) => sum + Number(o.total_amount), 0);
                    const avg = orders.length > 0 ? total / orders.length : 0;

                    // Group by day (last 7 days simulation)
                    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                    const grouped = days.map(day => ({
                        day,
                        amount: Math.floor(Math.random() * 5000) + 1000 // Placeholder for real trend
                    }));

                    setSalesData(grouped);
                    setStats({
                        totalRevenue: total,
                        averageOrderValue: avg,
                        totalCustomers: new Set(orders.map(o => o.customer_phone)).size,
                        conversionRate: '4.8%'
                    });
                }
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div style={{ height: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Loader2 className="animate-spin" size={48} color="var(--primary)" />
        </div>
    );

    return (
        <div className="animate-fade-in">
            <header style={{ marginBottom: '2.5rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Analytics</h1>
                <p style={{ color: 'var(--secondary)' }}>Insights into your store performance and sales trends.</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
                <div style={{ padding: '1.5rem', background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <DollarSign size={20} color="var(--primary)" />
                        <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <TrendingUp size={14} /> +12.5%
                        </span>
                    </div>
                    <p style={{ fontSize: '0.875rem', color: 'var(--secondary)' }}>Total Revenue</p>
                    <h3 style={{ fontSize: '1.75rem', fontWeight: 700 }}>₹{stats.totalRevenue.toLocaleString()}</h3>
                </div>

                <div style={{ padding: '1.5rem', background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <Users size={20} color="#6366f1" />
                        <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <TrendingUp size={14} /> +5.2%
                        </span>
                    </div>
                    <p style={{ fontSize: '0.875rem', color: 'var(--secondary)' }}>Total Customers</p>
                    <h3 style={{ fontSize: '1.75rem', fontWeight: 700 }}>{stats.totalCustomers}</h3>
                </div>

                <div style={{ padding: '1.5rem', background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <BarChart3 size={20} color="#f59e0b" />
                        <span style={{ fontSize: '0.75rem', color: '#ef4444', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <TrendingDown size={14} /> -1.4%
                        </span>
                    </div>
                    <p style={{ fontSize: '0.875rem', color: 'var(--secondary)' }}>Avg. Order Value</p>
                    <h3 style={{ fontSize: '1.75rem', fontWeight: 700 }}>₹{Math.round(stats.averageOrderValue).toLocaleString()}</h3>
                </div>
            </div>

            <div style={{ background: 'var(--card)', padding: '2rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', marginBottom: '2.5rem' }}>
                <h3 style={{ marginBottom: '2rem', fontSize: '1.25rem' }}>Revenue Trend (Last 7 Days)</h3>
                <div style={{ display: 'flex', height: '300px', alignItems: 'flex-end', gap: '2rem', padding: '0 1rem' }}>
                    {salesData.map((data, i) => (
                        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                            <motion.div
                                initial={{ height: 0 }}
                                animate={{ height: `${(data.amount / 6000) * 100}%` }}
                                transition={{ duration: 1, delay: i * 0.1 }}
                                style={{
                                    width: '100%',
                                    maxWidth: '40px',
                                    background: 'linear-gradient(to top, var(--primary), #818cf8)',
                                    borderRadius: '6px 6px 0 0',
                                    position: 'relative'
                                }}
                            >
                                <div style={{ position: 'absolute', top: '-25px', width: '100%', textAlign: 'center', fontSize: '0.7rem', fontWeight: 700 }}>
                                    ₹{Math.round(data.amount / 1000)}k
                                </div>
                            </motion.div>
                            <span style={{ fontSize: '0.875rem', color: 'var(--secondary)', fontWeight: 500 }}>{data.day}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
