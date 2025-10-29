import React, { useState, useRef, useEffect } from 'react';

export default function Chatbot() {
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hi — I am your AI FAQ bot. Ask me anything.' }
  ]);
  const [input, setInput] = useState('');
  const boxRef = useRef(null);

  useEffect(() => {
    if (boxRef.current) boxRef.current.scrollTop = boxRef.current.scrollHeight;
  }, [messages]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text) return;
    setMessages(prev => [...prev, { sender: 'user', text }]);
    setInput('');
    try {
      const res = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
      });
      const data = await res.json();
      setMessages(prev => [...prev, { sender: 'bot', text: data.reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { sender: 'bot', text: 'Network error. Is the backend running?' }]);
    }
  };

  const onKeyDown = (e) => { if (e.key === 'Enter') sendMessage(); };

  return (
    <div className="chat-container">
      <h2 className="chat-title">AI FAQ Chatbot</h2>
      <div className="chat-box" ref={boxRef}>
        {messages.map((m, i) => (
          <div key={i} className={`message ${m.sender}`}>
            {m.text}
          </div>
        ))}
      </div>
      <div className="input-area">
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={onKeyDown} placeholder="Ask something..." />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}
