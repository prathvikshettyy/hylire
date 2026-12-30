import React, { useState, useEffect, useRef } from 'react';
import { Hash, MessageSquare, Send } from 'lucide-react';
import { getInitials } from '../../utils/formatters';

const formatDayLabel = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return 'Today';
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const Chat = ({ projectName, user, messages = [], onSendMessage }) => {
  const [typedMessage, setTypedMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const feedRef = useRef(null);

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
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

  let lastDay = '';

  return (
    <section className="col-chat-shell" aria-label={`${projectName} messages`}>
      {/* Channel Header */}
      <header className="col-chat-header">
        <div className="col-chat-title-wrap">
          <span className="col-channel-icon" aria-hidden="true">
            <Hash size={15} strokeWidth={2.2} />
          </span>
          <div style={{ minWidth: 0 }}>
            <h2 className="col-chat-title">{projectName}</h2>
            <div className="col-chat-sub">
              {messages.length} {messages.length === 1 ? 'message' : 'messages'} in channel
            </div>
          </div>
        </div>

        <span className="dash-pill is-success" title="Channel connected">
          <span className="header-status-dot" aria-hidden="true" />
          <span>Active</span>
        </span>
      </header>

      {/* Message Feed */}
      <div className="col-feed" ref={feedRef}>
        {messages.length === 0 ? (
          <div className="dash-empty" style={{ margin: 'auto 0', borderStyle: 'dashed' }}>
            <MessageSquare size={30} strokeWidth={1.5} aria-hidden="true" />
            <p className="dash-empty-title">No messages in {projectName} yet</p>
            <p className="dash-empty-desc">
              Share a site update, inspection note, or schedule announcement below.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = Boolean(user && msg.senderId === user.id);
            const dayLabel = formatDayLabel(msg.createdAt);
            const showDay = dayLabel && dayLabel !== lastDay;
            if (showDay) lastDay = dayLabel;

            const timeStr = msg.createdAt
              ? new Date(msg.createdAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit'
                })
              : '';

            return (
              <React.Fragment key={msg.id}>
                {showDay && <div className="col-date-sep">{dayLabel}</div>}
                <article className={`col-msg ${isMe ? 'is-own' : ''}`}>
                  <span className={`col-avatar ${isMe ? 'is-own' : ''}`} aria-hidden="true">
                    {getInitials(msg.senderName || 'U')}
                  </span>

                  <div className="col-msg-content">
                    <div className="col-msg-head">
                      <div className="col-msg-author">
                        <strong>{isMe ? `${msg.senderName || 'You'} (You)` : msg.senderName}</strong>
                        {msg.role && <span className="col-msg-role">{msg.role}</span>}
                      </div>
                      {timeStr && <time className="col-msg-time">{timeStr}</time>}
                    </div>
                    <p className="col-msg-text">{msg.messageText}</p>
                  </div>
                </article>
              </React.Fragment>
            );
          })
        )}
      </div>

      {/* Composer */}
      <form onSubmit={handleSend} className="col-composer">
        <input
          type="text"
          className="form-input"
          placeholder={`Message ${projectName}...`}
          aria-label={`Message ${projectName}`}
          value={typedMessage}
          onChange={(e) => setTypedMessage(e.target.value)}
        />
        <button
          type="submit"
          className="dash-btn-copper"
          style={{ minHeight: 42, padding: '0 16px', flexShrink: 0 }}
          disabled={!typedMessage.trim() || isSending}
          aria-label="Send message"
        >
          <Send size={15} aria-hidden="true" />
          <span>{isSending ? 'Sending…' : 'Send'}</span>
        </button>
      </form>
    </section>
  );
};

export default Chat;
