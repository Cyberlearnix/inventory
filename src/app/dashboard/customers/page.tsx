'use client';

import { Users, Search, Download, Mail, Phone, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function CustomersPage() {
    const [customers, setCustomers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data: shop } = await supabase
                .from('shops')
                .select('id')
                .eq('owner_id', user.id)
                .single();

            if (shop) {
                // Get unique customers from orders
                const { data: orders } = await supabase
                    .from('orders')
                    .select('customer_name, customer_phone, customer_address, created_at')
                    .eq('shop_id', shop.id)
                    .order('created_at', { ascending: false });

                // Simple de-duplication
                const uniqueCustomers: any[] = [];
                const seen = new Set();
                orders?.forEach(order => {
                    if (!seen.has(order.customer_phone)) {
                        seen.add(order.customer_phone);
                        uniqueCustomers.push(order);
                    }
                });

                setCustomers(uniqueCustomers);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="animate-fade-in">
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Customers</h1>
                    <p style={{ color: 'var(--secondary)' }}>View and manage your customer database.</p>
                </div>
                <button style={{ padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--card)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Download size={18} /> Export
                </button>
            </header>

            <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', overflow: 'hidden' }}>
                {loading ? (
                    <div style={{ padding: '4rem', display: 'flex', justifyContent: 'center' }}>
                        <Loader2 className="animate-spin" size={40} color="var(--primary)" />
                    </div>
                ) : customers.length === 0 ? (
                    <div style={{ padding: '6rem', textAlign: 'center', color: 'var(--secondary)' }}>
                        <Users size={64} style={{ marginBottom: '1.5rem', opacity: 0.1 }} />
                        <h3>No customers yet</h3>
                        <p>When someone places an order, they'll appear here automatically.</p>
                    </div>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: 'var(--input)', borderBottom: '1px solid var(--border)' }}>
                                <th style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Customer Name</th>
                                <th style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Phone</th>
                                <th style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Last Order</th>
                                <th style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {customers.map((customer, i) => (
                                <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                                    <td style={{ padding: '1rem 1.5rem' }}>
                                        <div style={{ fontWeight: 600 }}>{customer.customer_name}</div>
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem' }}>{customer.customer_phone}</td>
                                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem' }}>{new Date(customer.created_at).toLocaleDateString()}</td>
                                    <td style={{ padding: '1rem 1.5rem' }}>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button style={{ padding: '6px', borderRadius: '6px', border: 'none', background: 'var(--input)' }}><Mail size={16} /></button>
                                            <button style={{ padding: '6px', borderRadius: '6px', border: 'none', background: 'var(--input)' }}><Phone size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
