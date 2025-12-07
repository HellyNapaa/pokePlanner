// Modal de confirmação personalizado
import React, { createContext, useContext, useState, useCallback } from 'react';

const ConfirmContext = createContext();

export const useConfirm = () => useContext(ConfirmContext);

export const ConfirmProvider = ({ children }) => {
    const [confirmState, setConfirmState] = useState({
        isOpen: false,
        message: '',
        onConfirm: null,
        onCancel: null
    });

    const showConfirm = useCallback((message) => {
        return new Promise((resolve) => {
            setConfirmState({
                isOpen: true,
                message,
                onConfirm: () => {
                    setConfirmState(prev => ({ ...prev, isOpen: false }));
                    resolve(true);
                },
                onCancel: () => {
                    setConfirmState(prev => ({ ...prev, isOpen: false }));
                    resolve(false);
                }
            });
        });
    }, []);

    return (
        <ConfirmContext.Provider value={{ showConfirm }}>
            {children}
            {confirmState.isOpen && (
                <div style={{
                    position: 'fixed',
                    top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.8)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 10000,
                    padding: 'var(--spacing-md)'
                }}>
                    <div style={{
                        background: 'var(--card-background)',
                        border: '3px solid var(--border-color)',
                        boxShadow: 'var(--shadow-lg)',
                        padding: 'var(--spacing-lg)',
                        maxWidth: '400px',
                        width: '100%',
                        textAlign: 'center'
                    }}>
                        <div style={{ marginBottom: 'var(--spacing-md)' }}>
                            <span style={{ fontSize: '48px' }}>⚠️</span>
                        </div>
                        <p style={{
                            marginBottom: 'var(--spacing-lg)',
                            fontFamily: 'var(--font-main)',
                            fontSize: '16px',
                            color: 'var(--text-primary)'
                        }}>
                            {confirmState.message}
                        </p>
                        <div style={{ display: 'flex', gap: 'var(--spacing-md)', justifyContent: 'center' }}>
                            <button
                                onClick={confirmState.onCancel}
                                className="retro-btn retro-btn--secondary"
                                style={{ minWidth: '100px' }}
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={confirmState.onConfirm}
                                className="retro-btn"
                                style={{ minWidth: '100px', background: 'var(--error-color)' }}
                            >
                                Confirmar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </ConfirmContext.Provider>
    );
};
