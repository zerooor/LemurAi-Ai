import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowUp, Bot, BrainCircuit, FileText, Image, Languages, Menu, Plus, Sparkles, WandSparkles } from 'lucide-react';
import './style.css';

const suggestions = [
  { icon: FileText, title: 'Написать текст', detail: 'Посты, письма и идеи', prompt: 'Помоги написать качественный текст' },
  { icon: BrainCircuit, title: 'Подумать вместе', detail: 'Разобрать сложную задачу', prompt: 'Помоги разобраться со сложной задачей' },
  { icon: Languages, title: 'Перевести', detail: 'На любой нужный язык', prompt: 'Переведи следующий текст на английский: ' },
  { icon: Image, title: 'Создать идею', detail: 'Визуальные концепции', prompt: 'Помоги придумать визуальную концепцию для ' },
];

function App() {
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [activeTab, setActiveTab] = useState('Chat');
  const [busy, setBusy] = useState(false);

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

  const sendMessage = async (value = message) => {
    const text = value.trim();
    if (!text || busy) return;
    const history = [...messages, { role: 'user', text }];
    setMessages(history);
    setMessage('');
    setBusy(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: messages.slice(-12).map(({ role, text }) => ({ role, content: text })),
          initData: window.Telegram?.WebApp?.initData || ''
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Не удалось получить ответ.');
      setMessages((items) => [...items, { role: 'assistant', text: data.reply }]);
    } catch (error) {
      setMessages((items) => [...items, { role: 'assistant', text: error.message || 'Ошибка соединения с сервером.' }]);
    } finally {
      setBusy(false);
    }
  };

  const displayName = user?.first_name || 'друг';

  return (
    <main className="app-shell">
      <header className="topbar">
        <button className="icon-button" aria-label="Меню"><Menu size={21} /></button>
        <div className="brand"><div className="brand-mark"><Sparkles size={17} /></div><span>LEMUR<span className="brand-light"> AI</span></span></div>
        <button className="pro-button" onClick={() => setActiveTab('Premium')}>PRO <Sparkles size={12} /></button>
      </header>

      {activeTab === 'Chat' ? <>
        <section className="welcome">
          <div className="eyebrow"><span className="status-dot" /> ТВОЁ ПРОСТРАНСТВО AI</div>
          <h1>Привет,<br /><span>{displayName}.</span></h1>
          <p>Что будем создавать сегодня?</p>
          <div className="orb-wrap" aria-hidden="true"><div className="orb-halo" /><div className="orb"><div className="orb-core"><Sparkles size={27} /></div></div></div>
        </section>
        <section className="workspace">
          {messages.length === 0 ? <>
            <div className="section-heading"><span>Возможности LEMUR</span><span className="muted">4 инструмента</span></div>
            <div className="tool-grid">{suggestions.map(({ icon: Icon, title, detail, prompt }) => (
              <button className="tool-card" key={title} onClick={() => { setMessage(prompt); document.querySelector('.message-input')?.focus(); }}>
                <span className="tool-icon"><Icon size={19} /></span><strong>{title}</strong><small>{detail}</small>
              </button>
            ))}</div>
          </> : <div className="conversation" aria-live="polite">
            {messages.map((item, index) => <div className={'message ' + item.role} key={index}>
              {item.role === 'assistant' && <span className="message-avatar"><Bot size={15} /></span>}<p>{item.text}</p>
            </div>)}
            {busy && <div className="message assistant"><span className="message-avatar"><Bot size={15} /></span><p className="typing">LEMUR думает…</p></div>}
          </div>}
        </section>
        <section className="composer-wrap">
          <div className="composer">
            <button className="add-button" aria-label="Вложения" disabled><Plus size={19} /></button>
            <input className="message-input" value={message} onChange={(e) => setMessage(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendMessage()} placeholder="Спроси LEMUR о чём угодно..." aria-label="Сообщение" />
            <button className="send-button" onClick={() => sendMessage()} disabled={busy || !message.trim()} aria-label="Отправить"><ArrowUp size={19} /></button>
          </div>
          <p className="disclaimer">LEMUR AI может ошибаться. Проверяй важную информацию.</p>
        </section>
      </> : <section className="placeholder-panel"><div className="tool-icon"><Sparkles size={22} /></div><h2>{activeTab === 'Premium' ? 'LEMUR PRO' : activeTab}</h2><p>{activeTab === 'Premium' ? 'Премиум-функции появятся на следующем этапе.' : 'Этот раздел находится в разработке.'}</p><button className="back-button" onClick={() => setActiveTab('Chat')}>Вернуться в чат</button></section>}

      <nav className="bottom-nav">
        {['Chat', 'Agents', 'Tools', 'Profile'].map((tab) => <button key={tab} className={activeTab === tab ? 'nav-item active' : 'nav-item'} onClick={() => setActiveTab(tab)}>
          {tab === 'Chat' ? <Bot size={19} /> : tab === 'Agents' ? <BrainCircuit size={19} /> : tab === 'Tools' ? <WandSparkles size={19} /> : <span className="profile-dot">{displayName.slice(0,1).toUpperCase()}</span>}
          <span>{tab === 'Chat' ? 'Чат' : tab === 'Agents' ? 'Агенты' : tab === 'Tools' ? 'Инструменты' : 'Профиль'}</span>
        </button>)}
      </nav>
      <div className="safe-area" />
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
