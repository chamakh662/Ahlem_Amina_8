import React from 'react';

const HistoryModal = ({
  showHistory,
  user,
  setShowHistory,
  searchHistory,
  clearAllHistory,
  setSearchQuery,
  removeHistoryItem
}) => {
  if (!showHistory || !user) return null;

  return (
    <div style={localStyles.modalOverlay} onClick={() => setShowHistory(false)}>
      <div style={localStyles.historyModalContent} onClick={(e) => e.stopPropagation()}>
        <div style={localStyles.modalHeader}>
          <h2 style={localStyles.modalTitle}>📋 Mon Historique</h2>
          <button onClick={() => setShowHistory(false)} style={localStyles.closeBtn}>✕</button>
        </div>

        {searchHistory.length === 0 ? (
          <div style={localStyles.noHistory}>
            <span style={localStyles.noHistoryIcon}>🕘</span>
            <h3 style={localStyles.noHistoryTitle}>Aucun historique</h3>
            <p style={localStyles.noHistoryText}>
              Faites une recherche ou consultez un produit pour voir l&apos;historique ici.
            </p>
            <button
              onClick={() => {
                setShowHistory(false);
                setTimeout(() => {
                  document.getElementById('search')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 100);
              }}
              style={localStyles.btnBrowseProducts}
            >
              🔍 Rechercher un produit
            </button>
          </div>
        ) : (
          <>
            <div style={localStyles.historyHeader}>
              <span style={localStyles.historyCount}>{searchHistory.length} recherche(s)</span>
              <button onClick={clearAllHistory} style={localStyles.btnClearAll}>
                🗑️ Tout supprimer
              </button>
            </div>

            <div style={localStyles.historyItems}>
              {searchHistory.map((h) => (
                <div key={h.id} style={localStyles.historyItem}>
                  <div style={localStyles.historyItemMain}>
                    <div style={localStyles.historyItemQuery}>{h.query}</div>
                    <div style={localStyles.historyItemDate}>
                      {h.date ? new Date(h.date).toLocaleString('fr-FR') : ''}
                    </div>
                  </div>
                  <div style={localStyles.historyItemActions}>
                    <button
                      onClick={() => {
                        setShowHistory(false);
                        setSearchQuery(h.query);
                        setTimeout(() => {
                          document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });
                        }, 100);
                      }}
                      style={localStyles.btnHistoryUse}
                      title="Relancer la recherche"
                    >
                      🔍
                    </button>
                    <button
                      onClick={() => removeHistoryItem(h.id)}
                      style={localStyles.btnHistoryDelete}
                      title="Supprimer"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const localStyles = {
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  historyModalContent: { backgroundColor: 'white', borderRadius: '1rem', padding: '2rem', width: '90%', maxWidth: '800px', maxHeight: '85vh', overflowY: 'auto' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  modalTitle: { fontSize: '1.5rem', fontWeight: '700', color: '#1f2937', margin: 0 },
  closeBtn: { background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#6b7280' },
  noHistory: { textAlign: 'center', padding: '3rem 2rem', backgroundColor: '#f9fafb', borderRadius: '1rem', border: '2px dashed #e5e7eb', marginTop: '1rem' },
  noHistoryIcon: { fontSize: '4rem', display: 'block', marginBottom: '1rem' },
  noHistoryTitle: { fontSize: '1.5rem', color: '#1f2937', marginBottom: '0.5rem' },
  noHistoryText: { fontSize: '1rem', color: '#6b7280', marginBottom: '1.5rem' },
  btnBrowseProducts: { padding: '0.75rem 1.5rem', backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: '600', fontSize: '1rem' },
  historyHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', padding: '1rem', backgroundColor: '#f0fdf4', borderRadius: '0.5rem' },
  historyCount: { fontSize: '1rem', fontWeight: '600', color: '#16a34a' },
  btnClearAll: { padding: '0.5rem 1rem', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: '500', fontSize: '0.875rem' },
  historyItems: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  historyItem: { padding: '1rem', backgroundColor: '#f9fafb', borderRadius: '0.75rem', border: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' },
  historyItemMain: { display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1, minWidth: 0 },
  historyItemQuery: { fontSize: '1.05rem', fontWeight: '600', color: '#1f2937', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  historyItemDate: { fontSize: '0.875rem', color: '#6b7280' },
  historyItemActions: { display: 'flex', gap: '0.5rem' },
  btnHistoryUse: { width: '2.5rem', height: '2.5rem', borderRadius: '0.5rem', border: '1px solid #d1d5db', backgroundColor: 'white', cursor: 'pointer', fontSize: '1rem' },
  btnHistoryDelete: { width: '2.5rem', height: '2.5rem', borderRadius: '0.5rem', border: '1px solid #fecaca', backgroundColor: '#fef2f2', cursor: 'pointer', fontSize: '1rem' }
};

export default HistoryModal;
