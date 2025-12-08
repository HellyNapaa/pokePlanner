// Página de registro com validação Yup
import React, { useState } from 'react';
import Layout from '../components/Layout';
import Window from '../components/Window';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { authService } from '../services/api';
import { useToast } from '../components/Toast';
import * as yup from 'yup';

const registerSchema = yup.object().shape({
    username: yup.string().required('Nome de usuário é obrigatório').min(2, 'Nome deve ter no mínimo 2 caracteres'),
    email: yup.string().required('Email é obrigatório').email('Digite um email válido'),
    confirmEmail: yup.string().required('Confirmação de email é obrigatória').oneOf([yup.ref('email')], 'Os emails não coincidem'),
    password: yup.string().required('Senha é obrigatória').min(4, 'Senha deve ter no mínimo 4 caracteres'),
    confirmPassword: yup.string().required('Confirmação de senha é obrigatória').oneOf([yup.ref('password')], 'As senhas não coincidem')
});

export default function Register() {
    const [formData, setFormData] = useState({ username: '', email: '', confirmEmail: '', password: '', confirmPassword: '' });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [serverError, setServerError] = useState('');
    const router = useRouter();
    const { showToast } = useToast();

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
            await registerSchema.validate(formData, { abortEarly: false });
        } catch (err) {
            const validationErrors = {};
            err.inner.forEach(error => { validationErrors[error.path] = error.message; });
            setErrors(validationErrors);
            return;
        }

        setLoading(true);
        try {
            await authService.register(formData.username, formData.email, formData.password);
            showToast('✓ Conta criada com sucesso!', 'success');
            router.push('/login');
        } catch (err) {
            const errorMsg = err.response?.data?.error || 'Falha ao criar conta';
            setServerError(errorMsg.includes('email') ? 'Este email já está cadastrado' : errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout>
            <div className="auth-container">
                <Window title="📝 Criar Conta" className="max-w-sm w-full">
                    {serverError && <div className="alert alert--error mb-md">{serverError}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Nome de usuário: *</label>
                            <input type="text" name="username" className={`retro-input ${errors.username ? 'input-error' : ''}`} placeholder="Seu nome" value={formData.username} onChange={handleChange} />
                            {errors.username && <span className="error-text">{errors.username}</span>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Email: *</label>
                            <input type="email" name="email" className={`retro-input ${errors.email ? 'input-error' : ''}`} placeholder="seu@email.com" value={formData.email} onChange={handleChange} />
                            {errors.email && <span className="error-text">{errors.email}</span>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Email: *</label>
                            <input type="email" name="confirmEmail" className={`retro-input ${errors.confirmEmail ? 'input-error' : ''}`} placeholder="Confirme seu email" value={formData.confirmEmail} onChange={handleChange} />
                            {errors.confirmEmail && <span className="error-text">{errors.confirmEmail}</span>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Senha: * (mínimo 4 caracteres)</label>
                            <input type="password" name="password" className={`retro-input ${errors.password ? 'input-error' : ''}`} placeholder="Sua senha" value={formData.password} onChange={handleChange} />
                            {errors.password && <span className="error-text">{errors.password}</span>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Confirmar Senha: *</label>
                            <input type="password" name="confirmPassword" className={`retro-input ${errors.confirmPassword ? 'input-error' : ''}`} placeholder="Repita a senha" value={formData.confirmPassword} onChange={handleChange} />
                            {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
                        </div>

                        <button type="submit" className="retro-btn retro-btn--full" disabled={loading}>
                            {loading ? 'Criando...' : 'Criar Conta'}
                        </button>

                        <p className="text-center mt-md text-sm">
                            Já tem uma conta? <Link href="/login" style={{ textDecoration: 'underline' }}>Entrar</Link>
                        </p>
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
