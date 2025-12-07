// Layout principal com navbar
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { authService } from '../services/api';
import { useTheme } from './ThemeContext';

const Layout = ({ children, requireAuth = false }) => {
    const { theme, toggleTheme } = useTheme();
    const [user, setUser] = useState(null);
    const [mounted, setMounted] = useState(false);
    const router = useRouter();

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (!mounted) return;
        const currentUser = authService.getUser();
        if (currentUser) {
            setUser(currentUser);
        } else if (requireAuth) {
            router.push('/login');
        }
    }, [mounted, requireAuth, router]);

    const handleLogout = () => {
        authService.logout();
        setUser(null);
        router.push('/login');
    };

    if (!mounted) return null;

    const navLinks = [
        { href: '/', label: 'Buscar' },
        { href: '/sets', label: 'Coleções' },
        { href: '/collection', label: 'Minhas Cartas' },
        { href: '/teams', label: 'Times' },
        { href: '/binder', label: 'Fichário' },
    ];

    return (
        <div className="page-wrapper">
            <nav className="navbar">
                <div className="navbar-container">
                    <Link href="/" className="navbar-brand">
                        PokePlanner TCG
                    </Link>

                    <div className="navbar-menu">
                        {navLinks.map(link => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="navbar-link"
                                style={{
                                    textDecoration: router.pathname === link.href ? 'underline' : 'none',
                                    fontWeight: router.pathname === link.href ? 'bold' : 'normal'
                                }}
                            >
                                {link.label}
                            </Link>
                        ))}

                        {user ? (
                            <>
                                <span className="text-sm">Olá, {user.username || user.email}</span>
                                <button onClick={handleLogout} className="retro-btn retro-btn--small">
                                    Sair
                                </button>
                            </>
                        ) : (
                            <Link href="/login" className="navbar-link">
                                Entrar
                            </Link>
                        )}

                        <button onClick={toggleTheme} className="retro-btn retro-btn--small">
                            {theme === 'light' ? '🌙' : '☀️'}
                        </button>
                    </div>
                </div>
            </nav>

            <main className="main-content">
                <div className="container">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default Layout;
