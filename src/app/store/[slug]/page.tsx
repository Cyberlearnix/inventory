'use client';

import { useParams } from 'next/navigation';
import Image from 'next/image';
import { ShoppingCart, Search, Instagram, Facebook, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const storeProducts = [
    { id: 1, name: "Premium Cotton T-Shirt", price: 799, image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&q=80" },
    { id: 2, name: "Wireless Earbuds", price: 2499, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80" },
    { id: 3, name: "Minimalist Watch", price: 1599, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80" },
    { id: 4, name: "Designer Sunglasses", price: 1200, image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400&q=80" },
];

export default function StorePage() {
    const params = useParams();
    const slug = params.slug as string;
    const shopNamePrefix = slug?.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ') || 'My Store';

    return (
        <div style={{ background: '#fff', minHeight: '100vh' }}>
            {/* Store Header */}
            <header style={{
                padding: '1.5rem 2rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid #eee',
                position: 'sticky',
                top: 0,
                background: 'rgba(255,255,255,0.9)',
                backdropFilter: 'blur(10px)',
                zIndex: 100
            }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#000' }}>{shopNamePrefix}</h1>
                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                    <Search size={20} />
                    <div style={{ position: 'relative' }}>
                        <ShoppingCart size={24} />
                        <span style={{
                            position: 'absolute',
                            top: '-8px',
                            right: '-8px',
                            background: 'var(--primary)',
                            color: 'white',
                            fontSize: '0.65rem',
                            padding: '2px 6px',
                            borderRadius: '10px',
                            fontWeight: 700
                        }}>0</span>
                    </div>
                </div>
            </header>

            {/* Hero / Banner */}
            <section style={{
                height: '200px',
                background: 'linear-gradient(45deg, var(--primary), var(--accent))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                textAlign: 'center',
                padding: '2rem'
            }}>
                <div>
                    <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>Welcome to our store!</h2>
                    <p style={{ opacity: 0.9 }}>Quality products delivered to your doorstep.</p>
                </div>
            </section>

            {/* Product Grid */}
            <main style={{ padding: '3rem 2rem' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '2rem', fontWeight: 700 }}>Featured Products</h3>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
                    gap: '1.5rem'
                }}>
                    {storeProducts.map((product) => (
                        <motion.div
                            key={product.id}
                            whileHover={{ y: -5 }}
                            style={{
                                background: '#fff',
                                borderRadius: '12px',
                                overflow: 'hidden',
                                boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
                                border: '1px solid #eee'
                            }}
                        >
                            <div style={{ position: 'relative', width: '100%', height: '160px' }}>
                                <Image
                                    src={product.image}
                                    alt={product.name}
                                    fill
                                    style={{ objectFit: 'cover' }}
                                />
                            </div>
                            <div style={{ padding: '1rem' }}>
                                <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', fontWeight: 600, height: '2.4rem', overflow: 'hidden' }}>{product.name}</h4>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontWeight: 800, color: 'var(--primary)' }}>₹{product.price}</span>
                                    <button style={{
                                        background: '#000',
                                        color: '#fff',
                                        padding: '0.4rem 0.8rem',
                                        borderRadius: '6px',
                                        fontSize: '0.75rem',
                                        fontWeight: 600
                                    }}>Add</button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </main>

            {/* Store Footer */}
            <footer style={{ padding: '4rem 2rem', background: '#f9f9f9', borderTop: '1px solid #eee', textAlign: 'center' }}>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
                    <Instagram size={24} />
                    <Facebook size={24} />
                    <MessageCircle size={24} />
                </div>
                <p style={{ color: '#666', fontSize: '0.875rem' }}>© 2024 {shopNamePrefix}. Powered by SwiftStock.</p>
            </footer>

            {/* WhatsApp Floating Button */}
            <a
                href="https://wa.me/1234567890"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                    position: 'fixed',
                    bottom: '2rem',
                    right: '2rem',
                    background: '#25D366',
                    color: 'white',
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    zIndex: 1000
                }}
            >
                <MessageCircle size={32} />
            </a>
        </div>
    );
}
