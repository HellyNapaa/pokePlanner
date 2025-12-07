// Página de busca de cartas
import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import Window from '../components/Window';
import { Search, Plus, Heart, X } from 'lucide-react';
import { useRouter } from 'next/router';
import { authService, tcgService, collectionService } from '../services/api';
import { useToast } from '../components/Toast';

export default function Home() {
  const [query, setQuery] = useState('');
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedCard, setSelectedCard] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const router = useRouter();
  const { showToast } = useToast();

  useEffect(() => {
    const authenticated = authService.isAuthenticated();
    if (!authenticated) {
      router.push('/login');
    } else {
      setIsAuthenticated(true);
    }
  }, [router]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError('');
    setCards([]);

    try {
      const results = await tcgService.searchCards(query);
      const withImages = results.filter(c => c.image);
      setCards(withImages.slice(0, 50));
      if (withImages.length === 0) {
        setError('Nenhuma carta encontrada. Tente outro nome.');
      }
    } catch (err) {
      setError('Erro ao buscar cartas. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCollection = async (card, owned = false) => {
    try {
      await collectionService.addCard({
        cardId: card.id,
        cardName: card.name,
        cardImage: card.image + '/high.webp',
        setName: card.id.split('-')[0],
        owned: owned
      });
      showToast(owned ? '✓ Adicionada como Tenho!' : '❤️ Adicionada à Lista de Desejos!', 'success');
    } catch (err) {
      showToast('Erro ao adicionar carta', 'error');
    }
  };

  if (!isAuthenticated) return null;

  return (
    <Layout requireAuth>
      <div className="flex flex-col gap-lg">
        <Window title="🔍 Buscar Cartas" className="max-w-md mx-auto">
          <form onSubmit={handleSearch} className="flex flex-col gap-md">
            <input
              type="text"
              className="retro-input"
              placeholder="Digite o nome da carta (ex: Pikachu)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="retro-btn retro-btn--full" disabled={loading}>
              {loading ? 'Buscando...' : <><Search size={18} /> Buscar</>}
            </button>
          </form>
        </Window>

        {error && <div className="alert alert--error max-w-md mx-auto">{error}</div>}

        {cards.length > 0 && (
          <Window title={`📋 Resultados (${cards.length})`}>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-md">
              {cards.map(card => (
                <div key={card.id} className="card" style={{ cursor: 'pointer' }}>
                  <img
                    src={card.image + '/low.webp'}
                    alt={card.name}
                    style={{ width: '100%', borderRadius: '4px' }}
                    onClick={() => setSelectedCard(card)}
                  />
                  <div className="flex justify-between items-center mt-sm">
                    <span className="text-sm text-bold">{card.name}</span>
                    <div className="flex gap-sm">
                      <button
                        onClick={() => handleAddToCollection(card, false)}
                        className="retro-btn retro-btn--small"
                        style={{ background: '#ff6b9d', padding: '4px 8px' }}
                        title="Adicionar à Lista de Desejos"
                      >
                        <Heart size={14} />
                      </button>
                      <button
                        onClick={() => handleAddToCollection(card, true)}
                        className="retro-btn retro-btn--small retro-btn--secondary"
                        title="Adicionar como Tenho"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Window>
        )}

        {selectedCard && (
          <div
            style={{
              position: 'fixed',
              top: 0, left: 0, right: 0, bottom: 0,
              background: 'rgba(0,0,0,0.8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
              padding: 'var(--spacing-md)'
            }}
            onClick={() => setSelectedCard(null)}
          >
            <div onClick={e => e.stopPropagation()} style={{ position: 'relative' }}>
              <button
                onClick={() => setSelectedCard(null)}
                style={{
                  position: 'absolute',
                  top: '-12px',
                  right: '-12px',
                  width: '32px',
                  height: '32px',
                  background: 'var(--error-color)',
                  border: '3px solid var(--border-color)',
                  borderRadius: '50%',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 10,
                  boxShadow: 'var(--shadow-md)'
                }}
              >
                <X size={18} color="white" />
              </button>

              <Window title={selectedCard.name} className="max-w-sm">
                <img
                  src={selectedCard.image + '/high.webp'}
                  alt={selectedCard.name}
                  style={{ width: '100%', borderRadius: '4px' }}
                />
                <div className="flex gap-sm mt-md">
                  <button
                    onClick={() => {
                      handleAddToCollection(selectedCard, false);
                      setSelectedCard(null);
                    }}
                    className="retro-btn retro-btn--full"
                    style={{ background: '#ff6b9d' }}
                  >
                    <Heart size={18} /> Quero
                  </button>
                  <button
                    onClick={() => {
                      handleAddToCollection(selectedCard, true);
                      setSelectedCard(null);
                    }}
                    className="retro-btn retro-btn--secondary retro-btn--full"
                  >
                    <Plus size={18} /> Tenho
                  </button>
                </div>
              </Window>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
