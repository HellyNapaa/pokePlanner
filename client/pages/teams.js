// Página de times
import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import Window from '../components/Window';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { teamService, collectionService, authService } from '../services/api';
import { useRouter } from 'next/router';
import { useToast } from '../components/Toast';
import { useConfirm } from '../components/ConfirmModal';

export default function Teams() {
    const [teams, setTeams] = useState([]);
    const [collection, setCollection] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreate, setShowCreate] = useState(false);
    const [newTeamName, setNewTeamName] = useState('');
    const [selectedTeam, setSelectedTeam] = useState(null);
    const router = useRouter();
    const { showToast } = useToast();
    const { showConfirm } = useConfirm();

    useEffect(() => {
        if (!authService.isAuthenticated()) { router.push('/login'); return; }
        fetchData();
    }, [router]);

    const fetchData = async () => {
        try {
            const [teamsData, collectionData] = await Promise.all([teamService.getAll(), collectionService.getAll()]);
            setTeams(teamsData);
            setCollection(collectionData);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const handleCreateTeam = async () => {
        if (!newTeamName.trim()) return;
        try {
            const team = await teamService.create(newTeamName);
            setTeams([team, ...teams]);
            setNewTeamName('');
            setShowCreate(false);
            showToast('✓ Time criado!', 'success');
        } catch (err) { showToast('Erro ao criar time', 'error'); }
    };

    const handleDeleteTeam = async (id, name) => {
        if (!await showConfirm(`Deletar o time "${name}"?`)) return;
        try {
            await teamService.delete(id);
            setTeams(teams.filter(t => t.id !== id));
            showToast('Time deletado', 'success');
        } catch (err) { console.error(err); }
    };

    const addCardToTeam = async (card) => {
        if (!selectedTeam) return;
        try {
            const newCards = [...selectedTeam.cards, { id: card.cardId, name: card.cardName, image: card.cardImage }];
            const updated = await teamService.update(selectedTeam.id, { cards: newCards });
            setTeams(teams.map(t => t.id === updated.id ? updated : t));
            setSelectedTeam(updated);
            showToast('✓ Carta adicionada ao time!', 'success');
        } catch (err) { console.error(err); }
    };

    const removeCardFromTeam = async (index, cardName) => {
        if (!selectedTeam || !await showConfirm(`Remover "${cardName}" do time?`)) return;
        try {
            const newCards = selectedTeam.cards.filter((_, i) => i !== index);
            const updated = await teamService.update(selectedTeam.id, { cards: newCards });
            setTeams(teams.map(t => t.id === updated.id ? updated : t));
            setSelectedTeam(updated);
            showToast('Carta removida', 'success');
        } catch (err) { console.error(err); }
    };

    return (
        <Layout requireAuth>
            <div className="flex flex-col gap-lg">
                {!selectedTeam ? (
                    <Window title="👥 Meus Times">
                        <button onClick={() => setShowCreate(!showCreate)} className="retro-btn mb-md"><Plus size={18} /> Novo Time</button>
                        {showCreate && (
                            <div className="flex gap-sm mb-md">
                                <input type="text" className="retro-input" placeholder="Nome do time..." value={newTeamName} onChange={e => setNewTeamName(e.target.value)} />
                                <button onClick={handleCreateTeam} className="retro-btn">Criar</button>
                            </div>
                        )}
                        {loading ? <p>Carregando...</p> : teams.length === 0 ? <p>Nenhum time ainda. Crie um!</p> : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
                                {teams.map(team => (
                                    <div key={team.id} className="card">
                                        <div className="flex justify-between items-center">
                                            <h3 className="text-bold">{team.name}</h3>
                                            <div className="flex gap-sm">
                                                <button onClick={() => setSelectedTeam(team)} className="retro-btn retro-btn--small"><Edit2 size={14} /></button>
                                                <button onClick={() => handleDeleteTeam(team.id, team.name)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--error-color)' }}><Trash2 size={18} /></button>
                                            </div>
                                        </div>
                                        <p className="text-sm mt-sm">{team.cards.length} cartas</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Window>
                ) : (
                    <Window title={`✏️ Editando: ${selectedTeam.name}`}>
                        <button onClick={() => setSelectedTeam(null)} className="retro-btn retro-btn--small mb-md">← Voltar</button>
                        <h4 className="text-bold mb-sm">Cartas do Time ({selectedTeam.cards.length})</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-sm mb-md">
                            {selectedTeam.cards.map((card, i) => (
                                <div key={i} className="card" style={{ padding: 'var(--spacing-sm)' }}>
                                    <img src={card.image} alt={card.name} style={{ height: '80px', objectFit: 'contain' }} />
                                    <div className="flex justify-between items-center mt-sm">
                                        <span className="text-xs">{card.name}</span>
                                        <button onClick={() => removeCardFromTeam(i, card.name)} style={{ color: 'var(--error-color)', background: 'none', border: 'none', cursor: 'pointer' }}><Trash2 size={14} /></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <h4 className="text-bold mb-sm">Adicionar da Coleção</h4>
                        {collection.length === 0 ? <p className="text-sm">Nenhuma carta na coleção.</p> : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-sm">
                                {collection.map(card => (
                                    <div key={card.id} className="card" style={{ padding: 'var(--spacing-sm)', cursor: 'pointer' }} onClick={() => addCardToTeam(card)}>
                                        <img src={card.cardImage} alt={card.cardName} style={{ height: '60px', objectFit: 'contain' }} />
                                        <p className="text-xs text-center">{card.cardName}</p>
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
