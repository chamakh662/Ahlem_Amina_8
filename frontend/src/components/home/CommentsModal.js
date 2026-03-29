import React from 'react';

const CommentsModal = ({
  showCommentsModal,
  selectedProduct,
  setShowCommentsModal,
  getAverageRating,
  renderStars,
  getProductComments,
  user,
  newRating,
  setNewRating,
  newComment,
  setNewComment,
  handleAddComment,
  editingCommentId,
  editCommentText,
  setEditCommentText,
  handleSaveEdit,
  setEditingCommentId,
  handleEditComment,
  handleDeleteComment
}) => {
  if (!showCommentsModal || !selectedProduct) return null;

  const productComments = getProductComments(selectedProduct.id_produit);

  return (
    <div style={localStyles.modalOverlay} onClick={() => setShowCommentsModal(false)}>
      <div style={localStyles.commentsModalContent} onClick={(e) => e.stopPropagation()}>
        <div style={localStyles.modalHeader}>
          <h2 style={localStyles.modalTitle}>
            💬 Commentaires - {selectedProduct.nom}
          </h2>
          <button onClick={() => setShowCommentsModal(false)} style={localStyles.closeBtn}>✕</button>
        </div>
        <div style={localStyles.averageRating}>
          <span style={localStyles.averageScore}>{getAverageRating(selectedProduct.id_produit)}</span>
          {renderStars(Math.round(getAverageRating(selectedProduct.id_produit)))}
          <span style={localStyles.totalComments}>
            ({productComments.length} avis)
          </span>
        </div>

        {user && user.role === 'consommateur' && (
          <div style={localStyles.addCommentForm}>
            <h3 style={localStyles.formTitle}>Ajouter un commentaire</h3>
            <div style={localStyles.ratingSelector}>
              <label>Votre note : </label>
              {renderStars(newRating, true, setNewRating)}
            </div>
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Partagez votre experience sur ce produit..."
              style={localStyles.commentTextarea}
              rows="3"
            />
            <button
              onClick={() => handleAddComment(selectedProduct.id_produit, selectedProduct.nom)}
              style={localStyles.btnSubmitComment}
            >
              Publier mon avis
            </button>
          </div>
        )}

        <div style={localStyles.commentsList}>
          <h3 style={localStyles.formTitle}>
            {productComments.length} commentaire(s)
          </h3>
          {productComments.length === 0 ? (
            <p style={localStyles.noComment}>Soyez le premier a donner votre avis !</p>
          ) : (
            productComments
              .sort((a, b) => new Date(b.date) - new Date(a.date))
              .map((comment) => (
                <div key={comment.id} style={localStyles.commentCard}>
                  <div style={localStyles.commentHeader}>
                    <div style={localStyles.commentAuthor}>
                      <span style={localStyles.authorName}>{comment.nom_utilisateur}</span>
                      {renderStars(comment.note)}
                    </div>
                    <div style={localStyles.commentDate}>
                      {new Date(comment.date).toLocaleDateString('fr-FR')}
                      {comment.dateModification && (
                        <span style={localStyles.editedBadge}> (modifie)</span>
                      )}
                    </div>
                  </div>
                  <p style={localStyles.commentText}>
                    {editingCommentId === comment.id ? (
                      <textarea
                        value={editCommentText}
                        onChange={(e) => setEditCommentText(e.target.value)}
                        style={localStyles.editTextarea}
                        rows="2"
                      />
                    ) : (
                      comment.texte
                    )}
                  </p>
                  {editingCommentId === comment.id ? (
                    <div style={localStyles.commentActions}>
                      <button
                        onClick={() => handleSaveEdit(comment.id)}
                        style={localStyles.btnSaveEdit}
                      >
                        ✓ Enregistrer
                      </button>
                      <button
                        onClick={() => setEditingCommentId(null)}
                        style={localStyles.btnCancelEdit}
                      >
                        ✕ Annuler
                      </button>
                    </div>
                  ) : (
                    user && (comment.id_utilisateur === user.id || user.role === 'administrateur') && (
                      <div style={localStyles.commentActions}>
                        <button
                          onClick={() => handleEditComment(comment.id)}
                          style={localStyles.btnEdit}
                        >
                          ✏️ Modifier
                        </button>
                        <button
                          onClick={() => handleDeleteComment(comment.id)}
                          style={localStyles.btnDelete}
                        >
                          🗑️ Supprimer
                        </button>
                      </div>
                    )
                  )}
                </div>
              ))
          )}
        </div>
      </div>
    </div>
  );
};

const localStyles = {
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  commentsModalContent: { backgroundColor: 'white', borderRadius: '1rem', padding: '2rem', width: '90%', maxWidth: '700px', maxHeight: '85vh', overflowY: 'auto' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  modalTitle: { fontSize: '1.5rem', fontWeight: '700', color: '#1f2937', margin: 0 },
  closeBtn: { background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#6b7280' },
  averageRating: { display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', backgroundColor: '#f9fafb', borderRadius: '0.5rem', marginBottom: '1.5rem' },
  averageScore: { fontSize: '2.5rem', fontWeight: '700', color: '#fbbf24' },
  totalComments: { fontSize: '0.875rem', color: '#6b7280' },
  addCommentForm: { padding: '1.5rem', backgroundColor: '#f0fdf4', borderRadius: '0.5rem', marginBottom: '1.5rem' },
  formTitle: { fontSize: '1.125rem', fontWeight: '600', color: '#1f2937', marginBottom: '1rem' },
  ratingSelector: { marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' },
  commentTextarea: { width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', fontSize: '0.875rem', resize: 'vertical', marginBottom: '0.75rem', outline: 'none' },
  btnSubmitComment: { padding: '0.75rem 1.5rem', backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: '600' },
  commentsList: { marginTop: '1rem' },
  noComment: { textAlign: 'center', color: '#6b7280', padding: '2rem', fontStyle: 'italic' },
  commentCard: { padding: '1.25rem', backgroundColor: '#f9fafb', borderRadius: '0.5rem', marginBottom: '1rem', border: '1px solid #e5e7eb' },
  commentHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' },
  commentAuthor: { display: 'flex', flexDirection: 'column', gap: '0.25rem' },
  authorName: { fontWeight: '600', color: '#1f2937' },
  commentDate: { fontSize: '0.75rem', color: '#6b7280' },
  editedBadge: { fontStyle: 'italic', fontSize: '0.7rem' },
  commentText: { fontSize: '0.875rem', color: '#374151', lineHeight: '1.6', marginBottom: '0.75rem' },
  editTextarea: { width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.375rem', fontSize: '0.875rem', resize: 'vertical' },
  commentActions: { display: 'flex', gap: '0.5rem' },
  btnEdit: { padding: '0.375rem 0.75rem', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '0.375rem', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '500' },
  btnDelete: { padding: '0.375rem 0.75rem', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '0.375rem', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '500' },
  btnSaveEdit: { padding: '0.375rem 0.75rem', backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '0.375rem', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '500' },
  btnCancelEdit: { padding: '0.375rem 0.75rem', backgroundColor: '#6b7280', color: 'white', border: 'none', borderRadius: '0.375rem', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '500' }
};

export default CommentsModal;
