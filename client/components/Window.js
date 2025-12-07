// Componente de janela estilizada
import React from 'react';

const Window = ({ title, children, className = '' }) => {
    return (
        <div className={`window ${className}`}>
            {title && (
                <div className="window-header">
                    <span className="window-title">{title}</span>
                    <div className="window-controls">
                        <span className="window-control" style={{ backgroundColor: '#ff5f57' }}></span>
                        <span className="window-control" style={{ backgroundColor: '#ffbd2e' }}></span>
                        <span className="window-control" style={{ backgroundColor: '#28ca41' }}></span>
                    </div>
                </div>
            )}
            <div className="window-content">
                {children}
            </div>
        </div>
    );
};

export default Window;
