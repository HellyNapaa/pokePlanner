// Página do fichário
import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import Window from '../components/Window';
import { Plus, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { binderService, collectionService, authService } from '../services/api';
import { useRouter } from 'next/router';
import { useToast } from '../components/Toast';
import { useConfirm } from '../components/ConfirmModal';

const LAYOUTS = { '2x2': { rows: 2, cols: 2, slots: 4 }, '3x3': { rows: 3, cols: 3, slots: 9 }, '4x4': { rows: 4, cols: 4, slots: 16 } };

export default function Binder() {
    const [binders, setBinders] = useState([]);
    const [collection, setCollection] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedBinder, setSelectedBinder] = useState(null);
    const [currentPage, setCurrentPage] = useState(0);
    const [showCreate, setShowCreate] = useState(false);
    const [newName, setNewName] = useState('');
    const [newLayout, setNewLayout] = useState('3x3');
    const router = useRouter();
    const { showToast } = useToast();
    const { showConfirm } = useConfirm();

    useEffect(() => {
        if (!authService.isAuthenticated()) { router.push('/login'); return; }
        fetchData();
    }, [router]);

    const fetchData = async () => {
        try {
            const [bindersData, collectionData] = await Promise.all([binderService.getAll(), collectionService.getAll()]);
            setBinders(bindersData);
            setCollection(collectionData);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const handleCreate = async () => {
        if (!newName.trim()) return;
        try {
            const binder = await binderService.create(newName, newLayout);
            console.log(newName, newLayout);
            setBinders([binder, ...binders]);
            setNewName('');
            setShowCreate(false);
            showToast('✓ Fichário criado!', 'success');
        } catch (err) { showToast('Erro ao criar fichário', 'error'); }
    };

    const handleDelete = async (id, name) => {
        if (!await showConfirm(`Deletar o fichário "${name}"?`)) return;
        try {
            await binderService.delete(id);
            setBinders(binders.filter(b => b.id !== id));
            showToast('Fichário deletado', 'success');
        } catch (err) { console.error(err); }
    };

    const addPage = async () => {
        if (!selectedBinder) return;
        try {
            const newPages = [...selectedBinder.pages, []];
            const updated = await binderService.update(selectedBinder.id, { pages: newPages });
            setSelectedBinder(updated);
            setBinders(binders.map(b => b.id === updated.id ? updated : b));
            setCurrentPage(newPages.length - 1);
            showToast('✓ Página adicionada!', 'success');
        } catch (err) { console.error(err); }
    };

    const addCardToSlot = async (card, slotIndex) => {
        if (!selectedBinder) return;
        const newPages = [...selectedBinder.pages];
        newPages[currentPage] = [...(newPages[currentPage] || [])];
        newPages[currentPage][slotIndex] = { id: card.cardId, name: card.cardName, image: card.cardImage };
        try {
            const updated = await binderService.update(selectedBinder.id, { pages: newPages });
            setSelectedBinder(updated);
            setBinders(binders.map(b => b.id === updated.id ? updated : b));
            showToast('✓ Carta adicionada!', 'success');
        } catch (err) { console.error(err); }
    };

    const removeCardFromSlot = async (slotIndex) => {
        if (!selectedBinder) return;
        const newPages = [...selectedBinder.pages];
        newPages[currentPage] = [...(newPages[currentPage] || [])];
        newPages[currentPage][slotIndex] = null;
        try {
            const updated = await binderService.update(selectedBinder.id, { pages: newPages });
            setSelectedBinder(updated);
            setBinders(binders.map(b => b.id === updated.id ? updated : b));
        } catch (err) { console.error(err); }
    };

    const layout = selectedBinder ? LAYOUTS[selectedBinder.layout] : null;
    const currentPageCards = selectedBinder?.pages[currentPage] || [];

    return (
        <Layout requireAuth>
            <div className="flex flex-col gap-lg">
                {!selectedBinder ? (
                    <Window title="📖 Meus Fichários">
                        <button onClick={() => setShowCreate(!showCreate)} className="retro-btn mb-md"><Plus size={18} /> Novo Fichário</button>
                        {showCreate && (
                            <div className="flex flex-wrap gap-sm mb-md">
                                <input type="text" className="retro-input" placeholder="Nome do fichário..." value={newName} onChange={e => setNewName(e.target.value)} style={{ flex: 1 }} />
                                <select className="retro-input" value={newLayout} onChange={e => setNewLayout(e.target.value)} style={{ width: 'auto' }}>
                                    <option value="2x2">2x2 (4 cartas)</option>
                                    <option value="3x3">3x3 (9 cartas)</option>
                                    <option value="4x4">4x4 (16 cartas)</option>
                                </select>
                                <button onClick={handleCreate} className="retro-btn">Criar</button>
                            </div>
                        )}
                        {loading ? <p>Carregando...</p> : binders.length === 0 ? <p>Nenhum fichário ainda. Crie um!</p> : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
                                {binders.map(binder => (
                                    <div key={binder.id} className="card">
                                        <div className="flex justify-between items-center">
                                            <div>
                                                <h3 className="text-bold">{binder.name}</h3>
                                                <p className="text-sm">{binder.layout} • {binder.pages.length} páginas</p>
                                            </div>
                                            <div className="flex gap-sm">
                                                <button onClick={() => { setSelectedBinder(binder); setCurrentPage(0); }} className="retro-btn retro-btn--small">Abrir</button>
                                                <button onClick={() => handleDelete(binder.id, binder.name)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--error-color)' }}><Trash2 size={18} /></button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Window>
                ) : (
                    <>
                        <Window title={`📄 ${selectedBinder.name} - Página ${currentPage + 1}/${selectedBinder.pages.length}`}>
                            <div className="flex justify-between items-center mb-md">
                                <button onClick={() => setSelectedBinder(null)} className="retro-btn retro-btn--small">← Voltar</button>
                                <div className="flex gap-sm">
                                    <button onClick={() => setCurrentPage(Math.max(0, currentPage - 1))} className="retro-btn retro-btn--small" disabled={currentPage === 0}><ChevronLeft size={18} /></button>
                                    <button onClick={() => setCurrentPage(Math.min(selectedBinder.pages.length - 1, currentPage + 1))} className="retro-btn retro-btn--small" disabled={currentPage >= selectedBinder.pages.length - 1}><ChevronRight size={18} /></button>
                                    <button onClick={addPage} className="retro-btn retro-btn--small retro-btn--secondary"><Plus size={18} /> Página</button>
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${layout.cols}, 1fr)`, gap: 'var(--spacing-sm)', background: '#1a1a2e', padding: 'var(--spacing-md)', borderRadius: 'var(--radius-md)', border: '3px solid var(--border-color)' }}>
                                {Array.from({ length: layout.slots }).map((_, i) => {
                                    const card = currentPageCards[i];
                                    return (
                                        <div key={i} style={{ aspectRatio: '2.5/3.5', background: card ? 'transparent' : 'rgba(255,255,255,0.1)', border: '2px dashed rgba(255,255,255,0.3)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
                                            {card ? (
                                                <>
                                                    <img src={card.image} alt={card.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                    <button onClick={() => removeCardFromSlot(i)} style={{ position: 'absolute', top: '4px', right: '4px', background: 'var(--error-color)', border: 'none', borderRadius: '50%', width: '24px', height: '24px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Trash2 size={12} color="white" /></button>
                                                </>
                                            ) : <span style={{ color: 'rgba(255,255,255,0.5)' }}>Slot {i + 1}</span>}
                                        </div>
                                    );
                                })}
                            </div>
                        </Window>
                        <Window title="➕ Adicionar Cartas da Coleção">
                            {collection.length === 0 ? <p className="text-center">Nenhuma carta na coleção.</p> : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-sm">
                                    {collection.map(card => (
                                        <div key={card.id} className="card" style={{ padding: 'var(--spacing-sm)' }}>
                                            <img src={card.cardImage} alt={card.cardName} style={{ height: '80px', objectFit: 'contain', width: '100%' }} />
                                            <p className="text-xs text-center mt-sm">{card.cardName}</p>
                                            <div className="flex flex-wrap gap-sm mt-sm justify-center">
                                                {Array.from({ length: layout.slots }).map((_, i) => (
                                                    <button key={i} onClick={() => addCardToSlot(card, i)} className="retro-btn retro-btn--small" style={{ padding: '2px 6px', fontSize: '10px' }}>{i + 1}</button>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </Window>
                    </>
                )}
            </div>
        </Layout>
    );
}
