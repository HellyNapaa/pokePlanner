// Página de navegação por sets
import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import Window from '../components/Window';
import { tcgService, collectionService, authService } from '../services/api';
import { useRouter } from 'next/router';
import { Plus } from 'lucide-react';
import { useToast } from '../components/Toast';

export default function Sets() {
    const [sets, setSets] = useState([]);
    const [selectedSet, setSelectedSet] = useState(null);
    const [cards, setCards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingCards, setLoadingCards] = useState(false);
    const router = useRouter();
    const { showToast } = useToast();

    useEffect(() => {
        if (!authService.isAuthenticated()) {
            router.push('/login');
            return;
        }
        fetchSets();
    }, [router]);

    const fetchSets = async () => {
        try {
            const data = await tcgService.getSets();
            setSets(data.filter(s => s.logo).slice(0, 50));
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSetClick = async (set) => {
        setSelectedSet(set);
        setLoadingCards(true);
        setCards([]);
        try {
            const data = await tcgService.getSet(set.id);
            setCards((data.cards || []).filter(c => c.image));
        } catch (err) {
            console.error(err);
        } finally {
            setLoadingCards(false);
        }
    };

    const handleAddCard = async (card) => {
        try {
            await collectionService.addCard({
                cardId: card.id,
                cardName: card.name,
                cardImage: card.image + '/high.webp',
                setName: selectedSet?.name || '',
                owned: false
            });
            showToast('✓ Carta adicionada!', 'success');
        } catch (err) {
            showToast('Erro ao adicionar', 'error');
        }
    };

    return (
        <Layout requireAuth>
            <div className="flex flex-col gap-lg">
                {!selectedSet && (
                    <Window title="📚 Navegar por Coleções">
                        {loading ? (
                            <p className="text-center">Carregando coleções...</p>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-md">
                                {sets.map(set => (
                                    <div key={set.id} className="card" style={{ cursor: 'pointer' }} onClick={() => handleSetClick(set)}>
                                        <img src={set.logo + '.webp'} alt={set.name} style={{ width: '100%', height: '60px', objectFit: 'contain' }} />
                                        <p className="text-sm text-bold text-center mt-sm">{set.name}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Window>
                )}

                {selectedSet && (
                    <Window title={`📋 ${selectedSet.name}`}>
                        <button onClick={() => { setSelectedSet(null); setCards([]); }} className="retro-btn retro-btn--small mb-md">← Voltar</button>

                        {loadingCards ? (
                            <p className="text-center">Carregando cartas...</p>
                        ) : cards.length === 0 ? (
                            <p className="text-center">Nenhuma carta encontrada.</p>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-md">
                                {cards.map(card => (
                                    <div key={card.id} className="card">
                                        <img src={card.image + '/low.webp'} alt={card.name} style={{ width: '100%', borderRadius: '4px' }} />
                                        <div className="flex justify-between items-center mt-sm">
                                            <span className="text-sm">{card.name}</span>
                                            <button onClick={() => handleAddCard(card)} className="retro-btn retro-btn--small retro-btn--secondary"><Plus size={14} /></button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Window>
                )}
            </div>
        </Layout>
    );
}
