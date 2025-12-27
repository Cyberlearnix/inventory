'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import styles from './Sidebar.module.css';
import {
    LayoutDashboard,
    Package,
    ShoppingBag,
    Settings,
    Users,
    BarChart3,
    LogOut,
    Smartphone
} from 'lucide-react';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';

const navItems = [
    { icon: <LayoutDashboard size={20} />, label: 'Dashboard', href: '/dashboard' },
    { icon: <Package size={20} />, label: 'Inventory', href: '/dashboard/inventory' },
    { icon: <ShoppingBag size={20} />, label: 'Orders', href: '/dashboard/orders' },
    { icon: <Smartphone size={20} />, label: 'Online Store', href: '/dashboard/store' },
    { icon: <Users size={20} />, label: 'Customers', href: '/dashboard/customers' },
    { icon: <BarChart3 size={20} />, label: 'Analytics', href: '/dashboard/analytics' },
    { icon: <Settings size={20} />, label: 'Settings', href: '/dashboard/settings' },
];

export default function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        supabase.auth.getUser().then(({ data: { user } }) => {
            if (user) setUser(user);
        });
    }, []);

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.push('/login');
    };

    const fullName = user?.user_metadata?.full_name || 'Business Owner';
    const email = user?.email || 'owner@swiftstock.com';

    return (
        <aside className={styles.sidebar}>
            <div className={styles.logo}>
                <Image src="/logo.png" alt="SwiftStock" width={32} height={32} />
                <span>SwiftStock</span>
            </div>

            <nav className={styles.nav}>
                {navItems.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={`${styles.navLink} ${pathname === item.href ? styles.active : ''}`}
                    >
                        {item.icon}
                        {item.label}
                    </Link>
                ))}
            </nav>

            <div className={styles.footer}>
                <div className={styles.userProfile}>
                    <div className={styles.userAvatar}>
                        {fullName.charAt(0).toUpperCase()}
                    </div>
                    <div className={styles.userInfo}>
                        <span className={styles.userName}>{fullName}</span>
                        <span className={styles.userEmail}>{email}</span>
                    </div>
                </div>
                <button
                    onClick={handleSignOut}
                    className={styles.navLink}
                    style={{ marginTop: '1rem', width: '100%', border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left' }}
                >
                    <LogOut size={20} />
                    Sign Out
                </button>
            </div>
        </aside>
    );
}
