'use client';

import { useState, useEffect } from 'react';
import { ShoppingBag, Search, Filter, Eye, Clock, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';

export default function OrdersPage() {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedOrder, setSelectedOrder] = useState<any>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        fetchOrders();

        const subscription = supabase
            .channel('orders_status_updates')
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'orders'
            }, () => {
                fetchOrders();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(subscription);
        };
    }, []);

    const fetchOrders = async () => {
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
                const { data: ordersData } = await supabase
                    .from('orders')
                    .select('*, order_items(*, products(*))')
                    .eq('shop_id', shop.id)
                    .order('created_at', { ascending: false });

                setOrders(ordersData || []);
            }
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
        }
    };

    const updateOrderStatus = async (orderId: string, status: string) => {
        try {
            const { error } = await supabase
                .from('orders')
                .update({ status })
                .eq('id', orderId);

            if (error) throw error;
            fetchOrders();
            setIsModalOpen(false);
        } catch (error) {
            alert('Error updating status');
        }
    };

    const filteredOrders = orders.filter(order =>
        order.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.id.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending': return '#f59e0b';
            case 'accepted': return '#3b82f6';
            case 'shipped': return '#8b5cf6';
            case 'delivered': return '#10b981';
            case 'cancelled': return '#ef4444';
            default: return 'var(--secondary)';
        }
    };

    return (
        <div className="animate-fade-in">
            <header style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Orders</h1>
                <p style={{ color: 'var(--secondary)' }}>Manage your customer orders and tracking status.</p>
            </header>

            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                    <Search size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--secondary)' }} />
                    <input
                        type="text"
                        placeholder="Search by customer or order ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                            borderRadius: '8px',
                            border: '1px solid var(--border)',
                            background: 'var(--card)'
                        }}
                    />
                </div>
                <button style={{ padding: '0.75rem 1.25rem', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--card)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Filter size={20} />
                    Status
                </button>
            </div>

            <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', overflow: 'hidden' }}>
                {loading ? (
                    <div style={{ padding: '4rem', display: 'flex', justifyContent: 'center' }}>
                        <Loader2 className="animate-spin" size={40} color="var(--primary)" />
                    </div>
                ) : orders.length === 0 ? (
                    <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--secondary)' }}>
                        <ShoppingBag size={48} style={{ marginBottom: '1rem', opacity: 0.2 }} />
                        <p>No orders yet. They will appear here once customers place them.</p>
                    </div>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: 'var(--input)', borderBottom: '1px solid var(--border)' }}>
                                <th style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Order ID</th>
                                <th style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Customer</th>
                                <th style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Date</th>
                                <th style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Total</th>
                                <th style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Status</th>
                                <th style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredOrders.map((order) => (
                                <tr key={order.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 500 }}>#{order.id.slice(0, 8)}</td>
                                    <td style={{ padding: '1rem 1.5rem' }}>
                                        <div style={{ fontWeight: 600 }}>{order.customer_name}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--secondary)' }}>{order.customer_phone}</div>
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem' }}>{new Date(order.created_at).toLocaleDateString()}</td>
                                    <td style={{ padding: '1rem 1.5rem', fontWeight: 700 }}>₹{order.total_amount}</td>
                                    <td style={{ padding: '1rem 1.5rem' }}>
                                        <span style={{
                                            padding: '4px 12px',
                                            borderRadius: '20px',
                                            fontSize: '0.75rem',
                                            fontWeight: 600,
                                            background: `${getStatusColor(order.status)}15`,
                                            color: getStatusColor(order.status),
                                            textTransform: 'capitalize'
                                        }}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem' }}>
                                        <button
                                            onClick={() => { setSelectedOrder(order); setIsModalOpen(true); }}
                                            style={{ color: 'var(--primary)', border: 'none', background: 'none', cursor: 'pointer' }}
                                        >
                                            <Eye size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Order Details Modal */}
            <AnimatePresence>
                {isModalOpen && selectedOrder && (
                    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', background: 'rgba(0,0,0,0.5)' }}>
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                            style={{ background: 'var(--card)', width: '100%', maxWidth: '600px', borderRadius: '16px', padding: '2rem', maxHeight: '90vh', overflowY: 'auto' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
                                <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Order Details #{selectedOrder.id.slice(0, 8)}</h2>
                                <button onClick={() => setIsModalOpen(false)} style={{ border: 'none', background: 'none' }}><XCircle /></button>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                                <div>
                                    <h4 style={{ fontSize: '0.875rem', color: 'var(--secondary)', marginBottom: '0.5rem' }}>Customer Details</h4>
                                    <p style={{ fontWeight: 600 }}>{selectedOrder.customer_name}</p>
                                    <p style={{ fontSize: '0.875rem' }}>{selectedOrder.customer_phone}</p>
                                    <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>{selectedOrder.customer_address}</p>
                                </div>
                                <div>
                                    <h4 style={{ fontSize: '0.875rem', color: 'var(--secondary)', marginBottom: '0.5rem' }}>Order Status</h4>
                                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                        {['pending', 'accepted', 'shipped', 'delivered', 'cancelled'].map(status => (
                                            <button
                                                key={status}
                                                onClick={() => updateOrderStatus(selectedOrder.id, status)}
                                                style={{
                                                    padding: '4px 10px',
                                                    borderRadius: '6px',
                                                    fontSize: '0.75rem',
                                                    border: selectedOrder.status === status ? `1px solid ${getStatusColor(status)}` : '1px solid var(--border)',
                                                    background: selectedOrder.status === status ? `${getStatusColor(status)}15` : 'none',
                                                    color: selectedOrder.status === status ? getStatusColor(status) : 'var(--secondary)',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                {status}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
                                <h4 style={{ fontSize: '0.875rem', color: 'var(--secondary)', marginBottom: '1rem' }}>Items Ordered</h4>
                                {selectedOrder.order_items.map((item: any) => (
                                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                        <div>
                                            <p style={{ fontWeight: 600 }}>{item.products?.name || 'Product'}</p>
                                            <p style={{ fontSize: '0.75rem', color: 'var(--secondary)' }}>Qty: {item.quantity}</p>
                                        </div>
                                        <p style={{ fontWeight: 600 }}>₹{item.price_at_time * item.quantity}</p>
                                    </div>
                                ))}
                                <div style={{ borderTop: '2px solid var(--border)', marginTop: '1rem', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>Total Amount</span>
                                    <span style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--primary)' }}>₹{selectedOrder.total_amount}</span>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
