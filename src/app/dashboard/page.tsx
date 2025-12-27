'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, ShoppingBag, TrendingUp, AlertTriangle, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function Dashboard() {
    const [stats, setStats] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [userName, setUserName] = useState('Business Owner');
    const [recentOrders, setRecentOrders] = useState<any[]>([]);
    const [lowStockItems, setLowStockItems] = useState<any[]>([]);
    const [industry, setIndustry] = useState('');

    const getIndustryTips = (ind: string) => {
        switch (ind) {
            case 'Fashion & Apparel': return [
                "Tip: Group items by size and color for better organization.",
                "Tip: Seasonal sales can help move old stock faster."
            ];
            case 'Electronics': return [
                "Tip: Always track serial numbers for warranty purposes.",
                "Tip: Bundling accessories with main products helps sales."
            ];
            case 'Food & Beverages': return [
                "Tip: Keep a close eye on expiration dates in inventory.",
                "Tip: First-In-First-Out (FIFO) is crucial for perishables."
            ];
            default: return [
                "Tip: Regularly reconcile your physical stock with SwiftStock.",
                "Tip: Use WhatsApp to share product links directly with customers."
            ];
        }
    };

    const [newOrderAlert, setNewOrderAlert] = useState<any>(null);

    useEffect(() => {
        fetchDashboardData();

        // Real-time subscription for new orders
        const subscription = supabase
            .channel('realtime_orders')
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'orders'
            }, (payload) => {
                fetchDashboardData(); // Refresh all stats
                setNewOrderAlert(payload.new);
                setTimeout(() => setNewOrderAlert(null), 5000);
            })
            .subscribe();

        return () => {
            supabase.removeChannel(subscription);
        };
    }, []);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            setUserName(user.user_metadata.full_name || 'Business Owner');

            const { data: shop } = await supabase
                .from('shops')
                .select('id, industry')
                .eq('owner_id', user.id)
                .single();

            if (shop) {
                setIndustry(shop.industry || '');
                // Fetch real stats
                const { count: productsCount } = await supabase
                    .from('products')
                    .select('*', { count: 'exact', head: true })
                    .eq('shop_id', shop.id);

                const { data: lowStock } = await supabase
                    .from('products')
                    .select('*')
                    .eq('shop_id', shop.id)
                    .lt('stock_quantity', 10);

                setLowStockItems(lowStock || []);

                const { data: orders } = await supabase
                    .from('orders')
                    .select('*')
                    .eq('shop_id', shop.id);

                const totalSales = orders?.reduce((sum, order) => sum + Number(order.total_amount), 0) || 0;

                setStats([
                    { label: "Total Sales", value: `₹${totalSales.toLocaleString()}`, icon: <TrendingUp size={24} />, color: "#10b981" },
                    { label: "Total Orders", value: orders?.length || 0, icon: <ShoppingBag size={24} />, color: "#6366f1" },
                    { label: "Low Stock Items", value: lowStock?.length || 0, icon: <AlertTriangle size={24} />, color: "#f59e0b" },
                    { label: "Active Products", value: productsCount || 0, icon: <Package size={24} />, color: "#3b82f6" },
                ]);

                setRecentOrders(orders || []);
            }
        } catch (err) {
            console.error(err);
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
                <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Welcome back, {userName} 👋</h1>
                <p style={{ color: 'var(--secondary)' }}>Here's what's happening with your store today.</p>
            </header>

            <AnimatePresence>
                {newOrderAlert && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -20 }}
                        style={{
                            background: 'var(--primary)',
                            color: 'white',
                            padding: '1rem 2rem',
                            borderRadius: '16px',
                            marginBottom: '2rem',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            boxShadow: '0 10px 25px -5px rgba(0,0,0,0.2)'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{ background: 'rgba(255,255,255,0.2)', padding: '0.5rem', borderRadius: '50%' }}>
                                <ShoppingBag size={20} />
                            </div>
                            <div>
                                <p style={{ fontWeight: 600 }}>New Order Received!</p>
                                <p style={{ fontSize: '0.875rem', opacity: 0.9 }}>{newOrderAlert.customer_name} placed an order for ₹{newOrderAlert.total_amount}</p>
                            </div>
                        </div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, padding: '4px 10px', background: 'white', color: 'var(--primary)', borderRadius: '8px' }}>LIVE</div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '1.5rem',
                marginBottom: '2.5rem'
            }}>
                {stats.map((stat, i) => (
                    <motion.div
                        key={`${i}-${stat.value}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0, scale: [1, 1.05, 1] }}
                        transition={{
                            opacity: { duration: 0.3, delay: i * 0.1 },
                            y: { duration: 0.3, delay: i * 0.1 },
                            scale: { duration: 0.4 }
                        }}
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
                    minHeight: '400px'
                }}>
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Recent Orders</h3>
                    {recentOrders.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--secondary)' }}>
                            <ShoppingBag size={48} style={{ marginBottom: '1rem', opacity: 0.2 }} />
                            <p>No orders yet. Start selling to see them here!</p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {recentOrders.map(order => (
                                <div key={order.id} style={{ padding: '1rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
                                    <div>
                                        <span style={{ fontWeight: 600 }}>{order.customer_name}</span>
                                        <p style={{ fontSize: '0.75rem', color: 'var(--secondary)' }}>{new Date(order.created_at).toLocaleDateString()}</p>
                                    </div>
                                    <span style={{ fontWeight: 700 }}>₹{order.total_amount}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div style={{
                    background: 'var(--card)',
                    padding: '1.5rem',
                    borderRadius: 'var(--radius)',
                    border: '1px solid var(--border)'
                }}>
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Inventory Alerts</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {lowStockItems.length === 0 ? (
                            <p style={{ color: 'var(--secondary)', textAlign: 'center', padding: '2rem' }}>All stock levels are healthy! ✅</p>
                        ) : (
                            lowStockItems.map(product => (
                                <div key={product.id} style={{
                                    padding: '0.75rem',
                                    background: 'var(--input)',
                                    borderRadius: '8px',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}>
                                    <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{product.name}</span>
                                    <span style={{ fontSize: '0.75rem', color: '#f59e0b', fontWeight: 600 }}>Low Stock ({product.stock_quantity})</span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
                <div style={{
                    background: 'var(--card)',
                    padding: '1.5rem',
                    borderRadius: 'var(--radius)',
                    border: '1px solid var(--border)',
                    marginTop: '1.5rem'
                }}>
                    <h3 style={{ marginBottom: '1rem', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ background: '#fef3c7', padding: '4px', borderRadius: '4px' }}>💡</span> Quick Tips
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {getIndustryTips(industry).map((tip, i) => (
                            <p key={i} style={{ fontSize: '0.8125rem', color: '#4b5563', lineHeight: 1.5, padding: '8px', borderLeft: '3px solid #f59e0b', background: '#fffbeb' }}>
                                {tip}
                            </p>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
