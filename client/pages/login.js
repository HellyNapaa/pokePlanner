// Página de login com validação Yup
import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import Window from '../components/Window';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { authService } from '../services/api';
import * as yup from 'yup';

const loginSchema = yup.object().shape({
    email: yup.string().required('Email é obrigatório').email('Digite um email válido'),
    password: yup.string().required('Senha é obrigatória').min(4, 'Senha deve ter no mínimo 4 caracteres')
});

export default function Login() {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [serverError, setServerError] = useState('');
    const router = useRouter();

    useEffect(() => {
        if (authService.isAuthenticated()) {
            router.push('/');
        }
    }, [router]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setServerError('');
        setErrors({});

        try {
            await loginSchema.validate(formData, { abortEarly: false });
        } catch (err) {
            const validationErrors = {};
            err.inner.forEach(error => { validationErrors[error.path] = error.message; });
            setErrors(validationErrors);
            return;
        }

        setLoading(true);
        try {
            const data = await authService.login(formData.email, formData.password);
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            router.push('/');
        } catch (err) {
            setServerError(err.response?.data?.error || 'Falha ao entrar');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout>
            <div className="auth-container">
                <Window title="🔐 Entrar" className="max-w-sm w-full">
                    {serverError && <div className="alert alert--error mb-md">{serverError}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Email: *</label>
                            <input type="email" name="email" className={`retro-input ${errors.email ? 'input-error' : ''}`} placeholder="seu@email.com" value={formData.email} onChange={handleChange} />
                            {errors.email && <span className="error-text">{errors.email}</span>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Senha: *</label>
                            <input type="password" name="password" className={`retro-input ${errors.password ? 'input-error' : ''}`} placeholder="Sua senha" value={formData.password} onChange={handleChange} />
                            {errors.password && <span className="error-text">{errors.password}</span>}
                        </div>

                        <button type="submit" className="retro-btn retro-btn--full" disabled={loading}>
                            {loading ? 'Entrando...' : 'Entrar'}
                        </button>

                        <div className="flex justify-between mt-md text-sm">
                            <Link href="/register" style={{ textDecoration: 'underline' }}>Criar conta</Link>
                            <Link href="/forgot-password" style={{ textDecoration: 'underline', color: 'var(--error-color)' }}>Esqueci a senha</Link>
                        </div>
                    </form>
                </Window>
            </div>
            <style jsx>{`
        .input-error { border-color: var(--error-color) !important; }
        .error-text { color: var(--error-color); font-size: 12px; margin-top: 4px; display: block; }
      `}</style>
        </Layout>
    );
}
