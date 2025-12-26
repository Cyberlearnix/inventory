'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
                    <div className={styles.userAvatar}>JD</div>
                    <div className={styles.userInfo}>
                        <span className={styles.userName}>John Doe</span>
                        <span className={styles.userEmail}>john@myshop.com</span>
                    </div>
                </div>
                <button className={styles.navLink} style={{ marginTop: '1rem', width: '100%' }}>
                    <LogOut size={20} />
                    Sign Out
                </button>
            </div>
        </aside>
    );
}
