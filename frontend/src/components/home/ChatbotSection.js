import React from 'react';

const ChatbotSection = ({ user, chatHistory, chatMessage, setChatMessage, handleChatSubmit }) => {
  return (
    <section style={localStyles.sectionAlt}>
      <div style={localStyles.sectionContainer}>
        <h2 style={localStyles.sectionTitle}>Assistant Intelligent</h2>
        <div style={localStyles.chatbotBox}>
          <div style={localStyles.chatbotHeader}>
            <div style={localStyles.chatbotTitle}>
              <span>🤖</span><span>BioScan Assistant</span>
            </div>
            <span style={localStyles.onlineStatus}>● En ligne</span>
          </div>
          <div style={localStyles.chatMessages}>
            {chatHistory.map((msg, idx) => (
              <div key={idx} style={msg.sender === 'bot' ? localStyles.botMsg : localStyles.userMsg}>
                {msg.text}
              </div>
            ))}
          </div>
          <form onSubmit={handleChatSubmit} style={localStyles.chatInputBox}>
            <input
              type="text"
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              placeholder={user ? 'Posez votre question...' : 'Connectez-vous pour chatter'}
              style={localStyles.chatInput}
              disabled={!user}
            />
            <button
              type="submit"
              style={{
                ...localStyles.chatSendBtn,
                opacity: !user ? 0.5 : 1,
                cursor: !user ? 'not-allowed' : 'pointer'
              }}
              disabled={!user}
            >
              ➤
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

const localStyles = {
  sectionAlt: { padding: '4rem 2rem', backgroundColor: '#f9fafb' },
  sectionContainer: { maxWidth: '1200px', margin: '0 auto' },
  sectionTitle: { fontSize: '2rem', fontWeight: '700', color: '#1f2937', textAlign: 'center', marginBottom: '3rem' },
  chatbotBox: { maxWidth: '600px', margin: '0 auto', backgroundColor: 'white', borderRadius: '1rem', border: '1px solid #e5e7eb', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' },
  chatbotHeader: { padding: '1rem 1.25rem', backgroundColor: '#16a34a', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  chatbotTitle: { display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '600' },
  onlineStatus: { fontSize: '0.75rem', opacity: 0.9 },
  chatMessages: { padding: '1.25rem', minHeight: '250px', backgroundColor: '#f9fafb', display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  botMsg: { backgroundColor: 'white', padding: '0.875rem 1rem', borderRadius: '1rem', alignSelf: 'flex-start', maxWidth: '80%', fontSize: '0.875rem', color: '#374151', border: '1px solid #e5e7eb' },
  userMsg: { backgroundColor: '#16a34a', color: 'white', padding: '0.875rem 1rem', borderRadius: '1rem', alignSelf: 'flex-end', maxWidth: '80%', fontSize: '0.875rem' },
  chatInputBox: { display: 'flex', padding: '1rem', gap: '0.75rem', borderTop: '1px solid #e5e7eb' },
  chatInput: { flex: 1, padding: '0.75rem 1rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', outline: 'none', fontSize: '0.875rem' },
  chatSendBtn: { padding: '0.75rem 1.25rem', backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '0.5rem', fontWeight: '600' }
};

export default ChatbotSection;
