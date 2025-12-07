// Página de recuperação de senha
import React, { useState } from 'react';
import Layout from '../components/Layout';
import Window from '../components/Window';
import Link from 'next/link';
import { authService } from '../services/api';
import { useToast } from '../components/Toast';

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { showToast } = useToast();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await authService.forgotPassword(email, newPassword);
            showToast('✓ Senha atualizada com sucesso!', 'success');
            setEmail('');
            setNewPassword('');
        } catch (err) {
            setError(err.response?.data?.error || 'Falha ao redefinir senha');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout>
            <div className="auth-container">
                <Window title="🔑 Recuperar Senha" className="max-w-sm w-full">
                    {error && <div className="alert alert--error mb-md">{error}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Email:</label>
                            <input type="email" className="retro-input" placeholder="seu@email.com" value={email} onChange={e => setEmail(e.target.value)} required />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Nova Senha:</label>
                            <input type="password" className="retro-input" placeholder="Mínimo 4 caracteres" value={newPassword} onChange={e => setNewPassword(e.target.value)} required minLength={4} />
                        </div>

                        <button type="submit" className="retro-btn retro-btn--full" disabled={loading}>
                            {loading ? 'Atualizando...' : 'Redefinir Senha'}
                        </button>

                        <p className="text-center mt-md text-sm">
                            Lembrou a senha? <Link href="/login" style={{ textDecoration: 'underline' }}>Voltar ao login</Link>
                        </p>
                    </form>
                </Window>
            </div>
        </Layout>
    );
}
