// Página de coleção de cartas
import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import Window from '../components/Window';
import { Trash2, Check, Heart } from 'lucide-react';
import { collectionService, authService } from '../services/api';
import { useRouter } from 'next/router';
import { useToast } from '../components/Toast';
import { useConfirm } from '../components/ConfirmModal';

export default function Collection() {
    const [cards, setCards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const router = useRouter();
    const { showToast } = useToast();
    const { showConfirm } = useConfirm();

    useEffect(() => {
        if (!authService.isAuthenticated()) {
            router.push('/login');
            return;
        }
        fetchCollection();
    }, [router]);

    const fetchCollection = async () => {
        try {
            const data = await collectionService.getAll();
            setCards(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const toggleOwned = async (card) => {
        try {
            await collectionService.updateCard(card.id, { owned: !card.owned });
            setCards(cards.map(c => c.id === card.id ? { ...c, owned: !c.owned } : c));
            showToast(card.owned ? '❤️ Movida para Lista de Desejos' : '✓ Marcada como Tenho!', 'success');
        } catch (err) {
            showToast('Erro ao atualizar', 'error');
        }
    };

    const handleDelete = async (id, cardName) => {
        const confirmed = await showConfirm(`Remover "${cardName}" da coleção?`);
        if (!confirmed) return;

        try {
            await collectionService.removeCard(id);
            setCards(cards.filter(c => c.id !== id));
            showToast('Carta removida', 'success');
        } catch (err) {
            showToast('Erro ao remover', 'error');
        }
    };

    const filteredCards = cards.filter(c => {
        if (filter === 'owned') return c.owned;
        if (filter === 'wishlist') return !c.owned;
        return true;
    });

    const ownedCount = cards.filter(c => c.owned).length;
    const wishlistCount = cards.filter(c => !c.owned).length;

    return (
        <Layout requireAuth>
            <Window title={`📦 Minha Coleção`} className="w-full">
                <div className="flex gap-sm mb-md flex-wrap">
                    {['all', 'owned', 'wishlist'].map(f => (
                        <button
                            key={f}
                            className={`retro-btn retro-btn--small ${filter === f ? '' : 'retro-btn--secondary'}`}
                            onClick={() => setFilter(f)}
                            style={f === 'wishlist' && filter === f ? { background: '#ff6b9d' } : {}}
                        >
                            {f === 'wishlist' && <Heart size={14} style={{ marginRight: '4px' }} />}
                            {f === 'owned' && <Check size={14} style={{ marginRight: '4px' }} />}
                            {f === 'all' ? `Todas (${cards.length})` : f === 'owned' ? `Tenho (${ownedCount})` : `Quero (${wishlistCount})`}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <p className="text-center">Carregando...</p>
                ) : filteredCards.length === 0 ? (
                    <p className="text-center">Nenhuma carta encontrada. Vá buscar algumas!</p>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-md">
                        {filteredCards.map(card => (
                            <div key={card.id} className="card">
                                <div style={{ position: 'relative' }}>
                                    <img src={card.cardImage} alt={card.cardName} style={{ width: '100%', borderRadius: '4px', opacity: card.owned ? 1 : 0.7 }} />
                                    <div style={{
                                        position: 'absolute', top: '8px', right: '8px',
                                        background: card.owned ? 'var(--success-color)' : '#ff6b9d',
                                        borderRadius: '50%', padding: '6px', border: '2px solid var(--border-color)'
                                    }}>
                                        {card.owned ? <Check size={16} color="white" /> : <Heart size={16} color="white" />}
                                    </div>
                                </div>

                                <div className="flex flex-col gap-sm mt-sm">
                                    <span className="text-sm text-bold">{card.cardName}</span>
                                    <div className="flex justify-between items-center">
                                        <button
                                            onClick={() => toggleOwned(card)}
                                            className="retro-btn retro-btn--small"
                                            style={{ background: card.owned ? '#ff6b9d' : 'var(--success-color)', flex: 1, marginRight: 'var(--spacing-sm)' }}
                                        >
                                            {card.owned ? <><Heart size={14} /> Mover p/ Quero</> : <><Check size={14} /> Marcar Tenho</>}
                                        </button>
                                        <button onClick={() => handleDelete(card.id, card.cardName)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--error-color)', padding: '4px' }}>
                                            <Trash2 size={20} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </Window>
        </Layout>
    );
}
