import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowUp, Bot, BrainCircuit, FileText, Image, Languages, Menu, Plus, Sparkles, WandSparkles } from 'lucide-react';
import './style.css';

const suggestions = [
  { icon: FileText, title: 'Write anything', detail: 'Posts, emails and ideas' },
  { icon: BrainCircuit, title: 'Think with AI', detail: 'Explore and solve problems' },
  { icon: Languages, title: 'Translate', detail: 'Across  languages' },
  { icon: Image, title: 'Create visuals', detail: 'Turn ideas into images' },
];

function App() {
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [activeTab, setActiveTab] = useState('Chat');

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (tg) {
      tg.ready();
      tg.expand();
      tg.setHeaderColor?.('#090d18');
      tg.setBackgroundColor?.('#090d18');
      setUser(tg.initDataUnsafe?.user || null);
    }
  }, []);

  const sendMessage = () => {
    const value = message.trim();
    if (!value) return;
    setMessages((items) => [...items, { role: 'user', text: value }]);
    setMessage('');
    // Prototype response only. Connect a secured AI backend before production.
    window.setTimeout(() => {
      setMessages((items) => [...items, {
        role: 'assistant',
        text: 'I’m ready to help. The AI engine will be connected in the next development stage. Your message is saved in this prototype session.'
      }]);
    }, 450);
  };

  const displayName = user?.first_name || 'there';

  return (
    <main className="app-shell">
      <header className="topbar">
        <button className="icon-button" aria-label="Open menu"><Menu size={21} /></button>
        <div className="brand">
          <div className="brand-mark"><Sparkles size={17} /></div>
          <span>LEMUR<span className="brand-light"> AI</span></span>
        </div>
        <button className="pro-button" onClick={() => setActiveTab('Premium')}>PRO <Sparkles size={12} /></button>
      </header>

      <section className="welcome">
        <div className="eyebrow"><span className="status-dot" /> YOUR AI WORKSPACE</div>
        <h1>Good day,<br /><span>{displayName}.</span></h1>
        <p>What would you like to create today?</p>
        <div className="orb-wrap" aria-hidden="true">
          <div className="orb-halo"></div><div className="orb"><div className="orb-core"><Sparkles size={27} /></div></div>
        </div>
      </section>

      <section className="workspace">
        {messages.length === 0 ? (
          <>
            <div className="section-heading"><span>Explore your AI</span><span className="muted">４ tools</span></div>
            <div className="tool-grid">
              {suggestions.map(({ icon: Icon, title, detail }) => (
                <button className="tool-card" key={title} onClick={() => setMessage(title + ': ')}>
                  <span className="tool-icon"><Icon size={19} /></span>
                  <strong>{title}</strong><small>{detail}</small>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="conversation" aria-live="polite">
            {messages.map((item, index) => (
              <div className={'message ' + item.role} key={index}>
                {item.role === 'assistant' && <span className="message-avatar"><Bot size={15} /></span>}
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="composer-wrap">
        <div className="composer">
          <button className="add-button" aria-label="Add attachment"><Plus size={19} /></button>
          <input value={message} onChange={(e) => setMessage(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendMessage()} placeholder="Ask LEMUR anything..." aria-label="Message LEMUR AI" />
          <button className="send-button" onClick={sendMessage} aria-label="Send message"><ArrowUp size={19} /></button>
        </div>
        <p className="disclaimer">LEMUR AI can make mistakes. Check important information.</p>
      </section>

      <nav className="bottom-nav">
        {['Chat', 'Agents', 'Tools', 'Profile'].map((tab) => (
          <button key={tab} className={activeTab === tab ? 'nav-item active' : 'nav-item'} onClick={() => setActiveTab(tab)}>
            {tab === 'Chat' ? <Bot size={19} /> : tab === 'Agents' ? <BrainCircuit size={19} /> : tab === 'Tools' ? <WandSparkles size={19} /> : <span className="profile-dot">{displayName.slice(0,1).toUpperCase()}</span>}
            <span>{tab}</span>
          </button>
        ))}
      </nav>
      <div className="safe-area" />
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);