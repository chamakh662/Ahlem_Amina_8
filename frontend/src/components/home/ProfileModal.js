import React from 'react';

const ProfileModal = ({
  showProfile,
  user,
  setShowProfile,
  profileForm,
  setProfileForm,
  handleProfileUpdate
}) => {
  if (!showProfile || !user) return null;

  return (
    <div style={localStyles.modalOverlay} onClick={() => setShowProfile(false)}>
      <div style={localStyles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div style={localStyles.modalHeader}>
          <h2 style={localStyles.modalTitle}>👤 Mon Profil</h2>
          <button onClick={() => setShowProfile(false)} style={localStyles.closeBtn}>✕</button>
        </div>
        <form onSubmit={handleProfileUpdate} style={localStyles.profileForm}>
          <div style={localStyles.formGroup}>
            <label style={localStyles.formLabel}>Prenom</label>
            <input
              type="text"
              value={profileForm.prenom}
              onChange={(e) => setProfileForm({ ...profileForm, prenom: e.target.value })}
              style={localStyles.formInput}
              required
            />
          </div>
          <div style={localStyles.formGroup}>
            <label style={localStyles.formLabel}>Nom</label>
            <input
              type="text"
              value={profileForm.nom}
              onChange={(e) => setProfileForm({ ...profileForm, nom: e.target.value })}
              style={localStyles.formInput}
              required
            />
          </div>
          <div style={localStyles.formGroup}>
            <label style={localStyles.formLabel}>Email</label>
            <input
              type="email"
              value={profileForm.email}
              onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
              style={localStyles.formInput}
              required
            />
          </div>
          {(user.role === 'consommateur' || user.role === 'agent') && (
            <div style={localStyles.formGroup}>
              <label style={localStyles.formLabel}>Adresse</label>
              <input
                type="text"
                value={profileForm.adresse}
                onChange={(e) => setProfileForm({ ...profileForm, adresse: e.target.value })}
                style={localStyles.formInput}
                placeholder="Votre adresse"
              />
            </div>
          )}
          <div style={localStyles.profileInfo}>
            <p><strong>Role:</strong> {user.role}</p>
            <p><strong>Membre depuis:</strong> {new Date().toLocaleDateString()}</p>
          </div>
          <button type="submit" style={localStyles.btnSave}>
            💾 Enregistrer
          </button>
        </form>
      </div>
    </div>
  );
};

const localStyles = {
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modalContent: { backgroundColor: 'white', borderRadius: '1rem', padding: '2rem', width: '90%', maxWidth: '500px', maxHeight: '80vh', overflowY: 'auto' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  modalTitle: { fontSize: '1.5rem', fontWeight: '700', color: '#1f2937', margin: 0 },
  closeBtn: { background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#6b7280' },
  profileForm: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  formLabel: { fontSize: '0.875rem', fontWeight: '500', color: '#374151' },
  formInput: { padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', fontSize: '0.875rem', outline: 'none' },
  profileInfo: { padding: '1rem', backgroundColor: '#f9fafb', borderRadius: '0.5rem', fontSize: '0.875rem', color: '#6b7280' },
  btnSave: { padding: '0.875rem', backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: '600', fontSize: '1rem' }
};

export default ProfileModal;
