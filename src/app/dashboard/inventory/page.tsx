'use client';

import { useState } from 'react';
import { Plus, Search, Filter, MoreVertical, Edit, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const initialProducts = [
    { id: 1, name: "Premium Cotton T-Shirt", category: "Apparel", price: 799, stock: 45, status: "In Stock" },
    { id: 2, name: "Wireless Earbuds", category: "Electronics", price: 2499, stock: 8, status: "Low Stock" },
    { id: 3, name: "Organic Green Tea", category: "Groceries", price: 350, stock: 120, status: "In Stock" },
    { id: 4, name: "Leather Wallet", category: "Accessories", price: 1200, stock: 0, status: "Out of Stock" },
];

export default function InventoryPage() {
    const [products] = useState(initialProducts);
    const [searchTerm, setSearchTerm] = useState('');

    return (
        <div className="animate-fade-in">
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Inventory</h1>
                    <p style={{ color: 'var(--secondary)' }}>Manage your products and stock levels.</p>
                </div>
                <button
                    style={{
                        background: 'var(--primary)',
                        color: 'white',
                        padding: '0.75rem 1.5rem',
                        borderRadius: 'var(--radius)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        fontWeight: 600
                    }}
                >
                    <Plus size={20} />
                    Add Product
                </button>
            </header>

            {/* Filters & Search */}
            <div style={{
                display: 'flex',
                gap: '1rem',
                marginBottom: '1.5rem',
                background: 'var(--card)',
                padding: '1rem',
                borderRadius: 'var(--radius)',
                border: '1px solid var(--border)',
                alignItems: 'center'
            }}>
                <div style={{ position: 'relative', flex: 1 }}>
                    <Search size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--secondary)' }} />
                    <input
                        type="text"
                        placeholder="Search products..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                            borderRadius: '8px',
                            border: '1px solid var(--border)',
                            background: 'var(--input)',
                            fontSize: '0.95rem'
                        }}
                    />
                </div>
                <button style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Filter size={20} />
                    Filter
                </button>
            </div>

            {/* Table */}
            <div style={{
                background: 'var(--card)',
                borderRadius: 'var(--radius)',
                border: '1px solid var(--border)',
                overflow: 'hidden'
            }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ background: 'var(--input)', borderBottom: '1px solid var(--border)' }}>
                            <th style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--secondary)' }}>Product</th>
                            <th style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--secondary)' }}>Category</th>
                            <th style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--secondary)' }}>Price</th>
                            <th style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--secondary)' }}>Stock</th>
                            <th style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--secondary)' }}>Status</th>
                            <th style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--secondary)' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map((product) => (
                            <tr key={product.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s' }} className="hover-row">
                                <td style={{ padding: '1rem 1.5rem' }}>
                                    <div style={{ fontWeight: 600 }}>{product.name}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--secondary)' }}>ID: #SW-{product.id}024</div>
                                </td>
                                <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem' }}>{product.category}</td>
                                <td style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>₹{product.price}</td>
                                <td style={{ padding: '1rem 1.5rem' }}>{product.stock} units</td>
                                <td style={{ padding: '1rem 1.5rem' }}>
                                    <span style={{
                                        padding: '0.25rem 0.75rem',
                                        borderRadius: '20px',
                                        fontSize: '0.75rem',
                                        fontWeight: 600,
                                        background: product.status === "In Stock" ? '#10b98115' : product.status === "Low Stock" ? '#f59e0b15' : '#ef444415',
                                        color: product.status === "In Stock" ? '#10b981' : product.status === "Low Stock" ? '#f59e0b' : '#ef4444',
                                    }}>
                                        {product.status}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem 1.5rem' }}>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button style={{ color: 'var(--secondary)' }}><Edit size={18} /></button>
                                        <button style={{ color: '#ef4444' }}><Trash2 size={18} /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <style jsx>{`
        .hover-row:hover {
          background: var(--input);
        }
      `}</style>
        </div>
    );
}
