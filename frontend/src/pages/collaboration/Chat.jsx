import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send } from 'lucide-react';

const Chat = ({ projectName, user, messages = [], onSendMessage }) => {
  const [typedMessage, setTypedMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const chatHistoryRef = useRef(null);

  useEffect(() => {
    if (chatHistoryRef.current) {
      chatHistoryRef.current.scrollTop = chatHistoryRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (isSending) return;

    const textToSend = typedMessage.trim();
    if (!textToSend) return;

    setIsSending(true);
    setTypedMessage('');

    try {
      await onSendMessage(textToSend);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="chat-container">
      {/* Header */}
      <div
        style={{
          padding: '16px 20px',
          background: 'var(--chat-input-bar-bg)',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          gap: 10
        }}
      >
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: 'var(--color-success)',
            boxShadow: '0 0 10px var(--color-success)'
          }}
        />
        <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
          {projectName} Chatroom
        </span>
      </div>

      {/* History */}
      <div className="chat-history" ref={chatHistoryRef}>
        {messages.length === 0 ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              color: 'var(--text-dim)',
              textAlign: 'center'
            }}
          >
            <MessageSquare size={36} style={{ opacity: 0.3, marginBottom: 8 }} />
            <p>No messages in this project room yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = Boolean(user && msg.senderId === user.id);
            return (
              <div key={msg.id} className={`chat-bubble ${isMe ? 'sent' : 'received'}`}>
                {!isMe && (
                  <div className="chat-sender">
                    {msg.senderName} {msg.role ? `(${msg.role})` : ''}
                  </div>
                )}
                <div>{msg.messageText}</div>
                <div className="chat-meta">
                  <span />
                  <span>
                    {msg.createdAt
                      ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : ''}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Typing Bar */}
      <form onSubmit={handleSend} className="chat-input-bar">
        <input
          type="text"
          className="form-input"
          placeholder="Type your project update here..."
          value={typedMessage}
          onChange={(e) => setTypedMessage(e.target.value)}
          style={{ background: 'var(--input-bg, rgba(255,255,255,0.02))' }}
        />
        <button
          type="submit"
          className="btn btn-primary"
          style={{ padding: '0 18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          disabled={!typedMessage.trim() || isSending}
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
};

export default Chat;
