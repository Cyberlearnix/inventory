'use client';

import Image from 'next/image';
import Link from 'next/link';
import styles from './page.module.css';
import { Package, ShoppingBag, CreditCard, ArrowRight, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Home() {
  const features = [
    {
      icon: <Package size={24} />,
      title: "Inventory Management",
      description: "Track stock levels, manage variations, and get low-stock alerts automatically."
    },
    {
      icon: <ShoppingBag size={24} />,
      title: "Online Storefront",
      description: "Launch your personal online store in seconds. Mobile-first and ready to sell."
    },
    {
      icon: <CreditCard size={24} />,
      title: "Hassle-free Payments",
      description: "Support for Cash on Delivery, UPI, and local payment methods for your customers."
    }
  ];

  return (
    <main className={styles.main}>
      {/* Header */}
      <header className={`${styles.header} glass`}>
        <div className={styles.logo}>
          <Image src="/logo.png" alt="SwiftStock" width={40} height={40} />
          <span>SwiftStock</span>
        </div>
        <nav className={styles.nav}>
          <Link href="#features" className={styles.navLink}>Features</Link>
          <Link href="#pricing" className={styles.navLink}>Pricing</Link>
          <Link href="/login" className={styles.navLink}>Login</Link>
        </nav>
        <Link href="/signup" className={styles.cta_button}>
          Get Started Free
        </Link>
      </header>

      {/* Hero Section */}
      <section className={styles.hero}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1>Grow Your Business with Simple Inventory & Sales</h1>
          <p>
            The all-in-one platform for Kirana stores, clothing shops, and local brands to manage stock and sell online.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link href="/signup" className={styles.cta_button}>
              Create Your Store <ArrowRight size={20} style={{ marginLeft: '8px', verticalAlign: 'middle' }} />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className={styles.features}>
        {features.map((feature, index) => (
          <motion.div
            key={index}
            className={styles.featureCard}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1, duration: 0.5 }}
          >
            <div className={styles.featureIcon}>{feature.icon}</div>
            <h3>{feature.title}</h3>
            <p>{feature.description}</p>
          </motion.div>
        ))}
      </section>

      {/* Trust Section */}
      <section style={{ padding: '6rem 4rem', textAlign: 'center', background: 'var(--input)' }}>
        <h2 style={{ fontSize: '2.5rem', marginBottom: '3rem' }}>Everything you need to scale</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
          {[
            "WhatsApp Order Alerts",
            "Invoice PDF Generation",
            "Multiple Staff Accounts",
            "Sales Analytics",
            "Inventory Logs",
            "Mobile-Friendly Dashboard"
          ].map((item, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center', fontWeight: '500' }}>
              <CheckCircle2 size={20} color="var(--accent)" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '4rem', borderTop: '1px solid var(--border)', textAlign: 'center', color: 'var(--secondary)' }}>
        <p>&copy; 2024 SwiftStock. Built for local businesses.</p>
      </footer>
    </main>
  );
}
