'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { ShoppingCart, Search, Instagram, Facebook, MessageCircle, Loader2, X, Plus, Minus, CheckCircle2, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';

export default function StorePage() {
    const params = useParams();
    const slug = params.slug as string;
    const [shop, setShop] = useState<any>(null);
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [cart, setCart] = useState<any[]>([]);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
    const [orderComplete, setOrderComplete] = useState(false);
    const [placedOrder, setPlacedOrder] = useState<any>(null);

    // Checkout Form
    const [customerData, setCustomerData] = useState({
        name: '',
        phone: '',
        address: ''
    });

    useEffect(() => {
        if (slug) {
            fetchShopAndProducts();
        }
    }, [slug]);

    useEffect(() => {
        if (!placedOrder?.id) return;

        const subscription = supabase
            .channel(`order_tracking_${placedOrder.id}`)
            .on('postgres_changes', {
                event: 'UPDATE',
                schema: 'public',
                table: 'orders',
                filter: `id=eq.${placedOrder.id}`
            }, (payload) => {
                setPlacedOrder(payload.new);
            })
            .subscribe();

        return () => {
            supabase.removeChannel(subscription);
        };
    }, [placedOrder?.id]);

    const fetchShopAndProducts = async () => {
        try {
            const { data: shopData, error: shopError } = await supabase
                .from('shops')
                .select('*')
                .eq('slug', slug)
                .single();

            if (shopError || !shopData) throw new Error('Shop not found');
            setShop(shopData);

            const { data: productsData } = await supabase
                .from('products')
                .select('*')
                .eq('shop_id', shopData.id)
                .eq('is_active', true);

            setProducts(productsData || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const addToCart = (product: any) => {
        setCart(prev => {
            const existing = prev.find(item => item.id === product.id);
            if (existing) {
                return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
            }
            return [...prev, { ...product, quantity: 1 }];
        });
    };

    const updateQuantity = (id: string, delta: number) => {
        setCart(prev => prev.map(item => {
            if (item.id === id) {
                const newQty = item.quantity + delta;
                return newQty > 0 ? { ...item, quantity: newQty } : item;
            }
            return item;
        }).filter(item => item.quantity > 0));
    };

    const cartTotal = cart.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);

    const handleCheckout = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // 1. Create Order
            const { data: order, error: orderError } = await supabase
                .from('orders')
                .insert([{
                    shop_id: shop.id,
                    customer_name: customerData.name,
                    customer_phone: customerData.phone,
                    customer_address: customerData.address,
                    total_amount: cartTotal,
                    status: 'pending'
                }])
                .select()
                .single();

            if (orderError) throw orderError;

            // 2. Create Order Items
            const orderItems = cart.map(item => ({
                order_id: order.id,
                product_id: item.id,
                quantity: item.quantity,
                unit_price: item.price
            }));

            const { error: itemsError } = await supabase
                .from('order_items')
                .insert(orderItems);

            if (itemsError) throw itemsError;

            // 3. Deduct Stock Levels
            for (const item of cart) {
                const { error: stockError } = await supabase
                    .from('products')
                    .update({
                        stock_quantity: Math.max(0, item.stock_quantity - item.quantity)
                    })
                    .eq('id', item.id);

                if (stockError) console.error('Failed to deduct stock for', item.id, stockError);
            }

            // 4. Generate WhatsApp Message
            const message = `*New Order from ${shop.name}*%0A%0A` +
                `*Items:*%0A${cart.map(item => `- ${item.name} x ${item.quantity} (${shop.currency || '₹'}${item.price * item.quantity})`).join('%0A')}%0A%0A` +
                `*Total: ${shop.currency || '₹'}${cartTotal}*%0A%0A` +
                `*Customer Details:*%0A` +
                `Name: ${customerData.name}%0A` +
                `Phone: ${customerData.phone}%0A` +
                `Address: ${customerData.address}%0A%0A` +
                `_Order ID: ${order.id.slice(0, 8)}_`;

            // 4. Redirect to WhatsApp
            window.open(`https://wa.me/917569416600?text=${message}`, '_blank');

            setOrderComplete(true);
            setPlacedOrder(order);
            setCart([]);
            setIsCheckoutOpen(false);
        } catch (error: any) {
            console.error('Checkout error:', error);
            alert(`Failed to place order: ${error.message || 'Unknown error'}`);
        } finally {
            setLoading(false);
        }
    };

    if (loading && !shop) return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Loader2 className="animate-spin" size={48} color="var(--primary)" />
        </div>
    );

    if (!shop) return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
            <h1>Shop Not Found</h1>
            <p>The shop you are looking for does not exist or has been moved.</p>
        </div>
    );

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
                <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#000' }}>{shop.name}</h1>
                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                    <Search size={20} />
                    <button onClick={() => setIsCartOpen(true)} style={{ position: 'relative', border: 'none', background: 'none', cursor: 'pointer' }}>
                        <ShoppingCart size={24} />
                        {cart.length > 0 && (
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
                            }}>{cart.reduce((s, i) => s + i.quantity, 0)}</span>
                        )}
                    </button>
                </div>
            </header>

            {/* Hero Section */}
            <section style={{
                height: '240px',
                background: 'linear-gradient(135deg, var(--primary), #818cf8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                textAlign: 'center',
                padding: '2rem'
            }}>
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
                    <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>Welcome to {shop.name}!</h2>
                    <p style={{ opacity: 0.9 }}>{shop.category} products delivered to your doorstep.</p>
                </motion.div>
            </section>

            {/* Product Grid */}
            <main style={{ padding: '3rem 2rem', maxWidth: '1200px', margin: '0 auto' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '2rem', fontWeight: 700 }}>Featured Products</h3>
                {products.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '4rem 0' }}>
                        <p style={{ color: '#666' }}>No products available yet.</p>
                    </div>
                ) : (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                        gap: '2rem'
                    }}>
                        {products.map((product) => (
                            <motion.div
                                key={product.id}
                                whileHover={{ y: -5 }}
                                style={{
                                    background: '#fff',
                                    borderRadius: '16px',
                                    overflow: 'hidden',
                                    boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)',
                                    border: '1px solid #f1f5f9'
                                }}
                            >
                                <div style={{ position: 'relative', width: '100%', height: '200px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    {product.image_url ? (
                                        <Image src={product.image_url} alt={product.name} fill style={{ objectFit: 'cover' }} />
                                    ) : <ShoppingCart size={40} style={{ opacity: 0.1 }} />}
                                    <div style={{ position: 'absolute', bottom: '10px', right: '10px' }}>
                                        <button
                                            onClick={() => addToCart(product)}
                                            style={{ background: 'white', border: '1px solid #eee', width: '36px', height: '36px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                                        >
                                            <Plus size={18} />
                                        </button>
                                    </div>
                                </div>
                                <div style={{ padding: '1.25rem' }}>
                                    <h4 style={{ fontSize: '1rem', marginBottom: '0.5rem', fontWeight: 600, height: '2.4rem', overflow: 'hidden' }}>{product.name}</h4>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.1rem' }}>{shop.currency || '₹'}{product.price}</span>
                                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{product.stock_quantity > 0 ? 'In Stock' : 'Out of Stock'}</span>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </main>

            {/* Cart Drawer */}
            <AnimatePresence>
                {isCartOpen && (
                    <div style={{ position: 'fixed', inset: 0, zIndex: 1000 }}>
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => setIsCartOpen(false)}
                            style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}
                        />
                        <motion.div
                            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                            style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: '100%', maxWidth: '400px', background: 'white', boxShadow: '-10px 0 30px rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column' }}
                        >
                            <div style={{ padding: '1.5rem', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Your Cart</h2>
                                <button onClick={() => setIsCartOpen(false)} style={{ background: 'none', border: 'none' }}><X /></button>
                            </div>

                            <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
                                {cart.length === 0 ? (
                                    <div style={{ textAlign: 'center', padding: '4rem 0', color: '#666' }}>
                                        <ShoppingCart size={48} style={{ margin: '0 auto 1rem', opacity: 0.2 }} />
                                        <p>Cart is empty</p>
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                        {cart.map(item => (
                                            <div key={item.id} style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                                <div style={{ width: '60px', height: '60px', background: '#f8fafc', borderRadius: '8px', overflow: 'hidden', position: 'relative' }}>
                                                    {item.image_url && <Image src={item.image_url} alt={item.name} fill style={{ objectFit: 'cover' }} />}
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <h5 style={{ fontSize: '0.9rem', fontWeight: 600 }}>{item.name}</h5>
                                                    <p style={{ color: 'var(--primary)', fontWeight: 700 }}>{shop.currency || '₹'}{item.price}</p>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: '#f8fafc', padding: '4px', borderRadius: '8px' }}>
                                                    <button onClick={() => updateQuantity(item.id, -1)} style={{ background: 'white', border: '1px solid #eee', width: '24px', height: '24px', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Minus size={14} /></button>
                                                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.quantity}</span>
                                                    <button onClick={() => updateQuantity(item.id, 1)} style={{ background: 'white', border: '1px solid #eee', width: '24px', height: '24px', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Plus size={14} /></button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {cart.length > 0 && (
                                <div style={{ padding: '2rem', borderTop: '1px solid #eee', background: '#f8fafc' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                                        <span style={{ color: '#64748b' }}>Subtotal</span>
                                        <span style={{ fontSize: '1.25rem', fontWeight: 800 }}>{shop.currency || '₹'}{cartTotal}</span>
                                    </div>
                                    <button
                                        onClick={() => { setIsCartOpen(false); setIsCheckoutOpen(true); }}
                                        style={{ width: '100%', background: '#000', color: 'white', padding: '1rem', borderRadius: '12px', fontWeight: 600, fontSize: '1rem' }}
                                    >
                                        Place Order via WhatsApp
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Checkout Modal */}
            <AnimatePresence>
                {isCheckoutOpen && (
                    <div style={{ position: 'fixed', inset: 0, zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}>
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsCheckoutOpen(false)} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }} />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                            style={{ position: 'relative', background: 'white', width: '100%', maxWidth: '450px', borderRadius: '24px', padding: '2.5rem', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}
                        >
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>Checkout</h2>
                            <p style={{ color: '#64748b', marginBottom: '2rem' }}>Complete your details to finish ordering.</p>

                            <form onSubmit={handleCheckout} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Full Name</label>
                                    <input required type="text" value={customerData.name} onChange={e => setCustomerData({ ...customerData, name: e.target.value })} placeholder="Your name" style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc' }} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Phone Number</label>
                                    <input required type="tel" value={customerData.phone} onChange={e => setCustomerData({ ...customerData, phone: e.target.value })} placeholder="WhatsApp Number" style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc' }} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Delivery Address</label>
                                    <textarea required rows={3} value={customerData.address} onChange={e => setCustomerData({ ...customerData, address: e.target.value })} placeholder="Your full address" style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc' }} />
                                </div>

                                <div style={{ background: 'var(--primary)', color: 'white', padding: '1rem', borderRadius: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
                                    <div>
                                        <p style={{ fontSize: '0.75rem', opacity: 0.8 }}>Payable Amount</p>
                                        <p style={{ fontSize: '1.5rem', fontWeight: 800 }}>{shop.currency || '₹'}{cartTotal}</p>
                                    </div>
                                    <button disabled={loading} type="submit" style={{ background: 'white', color: 'black', padding: '0.75rem 1.5rem', borderRadius: '12px', fontWeight: 700, border: 'none' }}>
                                        {loading ? <Loader2 className="animate-spin" size={20} /> : 'Place Order'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Order Complete Modal */}
            <AnimatePresence>
                {orderComplete && (
                    <div style={{ position: 'fixed', inset: 0, zIndex: 1200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}>
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)' }} />
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                            style={{ position: 'relative', textAlign: 'center' }}
                        >
                            <div style={{ background: '#22c55e', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem', color: 'white', boxShadow: '0 10px 20px rgba(34,197,94,0.3)' }}>
                                <CheckCircle2 size={48} />
                            </div>
                            <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>Order Placed!</h2>
                            <div style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                padding: '8px 16px',
                                background: '#f1f5f9',
                                borderRadius: '30px',
                                marginBottom: '1.5rem',
                                fontWeight: 700,
                                color: '#1e293b',
                                textTransform: 'capitalize'
                            }}>
                                <Clock size={16} /> Status: {placedOrder?.status || 'Pending'}
                            </div>
                            <p style={{ color: '#64748b', fontSize: '1.1rem', marginBottom: '2rem', maxWidth: '400px' }}>
                                We've redirected you to WhatsApp to confirm your order. You can track your status right here!
                            </p>
                            <button
                                onClick={() => setOrderComplete(false)}
                                style={{ background: '#000', color: 'white', padding: '1rem 3rem', borderRadius: '16px', fontWeight: 600 }}
                            >
                                Continue Shopping
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <footer style={{ padding: '6rem 2rem 4rem', background: '#f8fafc', borderTop: '1px solid #f1f5f9', textAlign: 'center' }}>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginBottom: '3rem' }}>
                    <a href="#" style={{ color: '#64748b' }}><Instagram size={24} /></a>
                    <a href="#" style={{ color: '#64748b' }}><Facebook size={24} /></a>
                    <a href="#" style={{ color: '#64748b' }}><MessageCircle size={24} /></a>
                </div>
                <p style={{ color: '#94a3b8', fontSize: '0.875rem' }}>© 2025 {shop.name}. Powered by <b>SwiftStock</b>.</p>
            </footer>
        </div>
    );
}
