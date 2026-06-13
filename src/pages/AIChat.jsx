import { useEffect, useState, useRef } from 'react';
import toast from 'react-hot-toast';
import { Send, Bot, Mic, Square, Loader2, Volume2, VolumeX, HeartHandshake } from 'lucide-react';
import { getChatHistory, sendChatMessage, sendVoiceMessage, getChildren } from '../api';

const SpeechRecognitionImpl =
  typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);

// Персонаж подбирается по возрасту выбранного ребёнка
function getPersona(child) {
  if (!child) {
    return {
      emoji: '🧠',
      name: 'GAIA Pro',
      subtitle: 'Умный наставник для родителей и взрослых',
      greeting: 'Здравствуйте! Я GAIA Pro — ваш AI-наставник',
      greetingSub: 'Спрашивайте о воспитании, заданиях, GreenPoints и развитии ребёнка.',
      suggestions: [
        'Как мотивировать ребёнка?',
        'Какие задания подойдут новичку?',
        'Как работает система уровней?',
        'Как улучшить серию дней?',
      ],
    };
  }
  if (child.age <= 12) {
    return {
      emoji: '🐉',
      name: 'Жашыл',
      subtitle: 'Добрый зелёный дракончик — друг и наставник',
      greeting: `Привет! Я Жашыл — твой зелёный друг! 🐉`,
      greetingSub: 'Расскажи, что хорошего ты сделал сегодня, или спроси меня о природе!',
      suggestions: [
        'Почему нельзя мусорить?',
        'Какое доброе дело сделать сегодня?',
        'Расскажи историю про природу',
        'Как помочь птицам зимой?',
      ],
    };
  }
  return {
    emoji: '⚡',
    name: 'GAIA',
    subtitle: 'Твой AI-собеседник — на равных, без занудства',
    greeting: 'Привет! Я GAIA ⚡',
    greetingSub: 'Поговорим про эко-дела, учёбу, мотивацию — без нравоучений.',
    suggestions: [
      'Зачем вообще сдавать батарейки?',
      'Как перестать залипать в телефон?',
      'Идеи для эко-проекта в школе',
      'Как заработать больше GreenPoints?',
    ],
  };
}

const PSYCHOLOGIST_MODE = {
  emoji: '💚',
  name: 'Личный психолог',
  subtitle: 'Мягкая поддержка для детей и родителей',
  greeting: 'Здравствуйте! Я ваш личный AI-психолог',
  greetingSub: 'Поговорим о стрессе, тревоге, мотивации, учёбе или отношениях — мягко и спокойно.',
  suggestions: [
    'Ребёнок сильно устаёт, что делать?',
    'Как справиться с тревогой?',
    'Ребёнок не хочет учиться',
    'Как развить концентрацию у ребёнка?',
  ],
};

export default function AIChat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [children, setChildren] = useState([]);
  const [childId, setChildId] = useState('');
  const [mode, setMode] = useState('assistant');
  const [voiceState, setVoiceState] = useState('idle'); // idle | recording | processing
  const [speakingId, setSpeakingId] = useState(null);
  const bottomRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    getChildren().then(r => {
      const list = r.data.results || r.data;
      setChildren(list);
    });
  }, []);

  useEffect(() => {
    getChatHistory(childId || null)
      .then(r => setMessages(r.data))
      .catch(() => {});
  }, [childId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Остановить запись и озвучку при уходе со страницы
  useEffect(() => {
    return () => {
      recognitionRef.current?.abort?.();
      window.speechSynthesis?.cancel();
    };
  }, []);

  const sendText = async (text, viaVoice = false) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setMessages(prev => [...prev, { id: Date.now(), role: 'user', message: trimmed }]);
    setLoading(true);
    try {
      let answer;
      if (viaVoice) {
        const { data } = await sendVoiceMessage(trimmed, childId || null, mode);
        answer = data.text;
      } else {
        const { data } = await sendChatMessage(trimmed, childId || null, mode);
        answer = data.response;
      }
      setMessages(prev => [...prev, { id: Date.now() + 1, role: 'assistant', message: answer }]);
    } catch {
      toast.error('Ошибка AI чата');
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setLoading(false);
      setVoiceState('idle');
    }
  };

  const send = () => {
    if (!input.trim()) return;
    const text = input;
    setInput('');
    sendText(text);
  };

  // ── Голосовой ввод ──
  const toggleRecording = () => {
    if (!SpeechRecognitionImpl) {
      toast.error('Ваш браузер не поддерживает голосовой ввод');
      return;
    }
    if (voiceState === 'recording') {
      recognitionRef.current?.stop();
      return;
    }
    if (voiceState === 'processing' || loading) return;

    const rec = new SpeechRecognitionImpl();
    rec.lang = 'ru-RU';
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onresult = (e) => {
      const transcript = e.results[0][0].transcript.trim();
      if (transcript) {
        setVoiceState('processing');
        sendText(transcript, true);
      } else {
        setVoiceState('idle');
      }
    };
    rec.onerror = (e) => {
      setVoiceState('idle');
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        toast.error('Разрешите доступ к микрофону');
      } else if (e.error === 'no-speech') {
        toast('🎙️ Речь не распознана, попробуйте ещё раз');
      } else if (e.error !== 'aborted') {
        toast.error('Не удалось распознать речь');
      }
    };
    rec.onend = () => {
      setVoiceState(s => (s === 'recording' ? 'idle' : s));
    };

    recognitionRef.current = rec;
    setVoiceState('recording');
    rec.start();
  };

  // ── Озвучка ответа ──
  const toggleSpeak = (msg) => {
    if (!window.speechSynthesis) {
      toast.error('Ваш браузер не поддерживает озвучку');
      return;
    }
    if (speakingId === msg.id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(msg.message);
    utterance.lang = 'ru-RU';
    utterance.rate = 1;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(msg.id);
    window.speechSynthesis.speak(utterance);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const selectedChild = children.find(c => String(c.id) === String(childId));
  const m = mode === 'psychologist' ? PSYCHOLOGIST_MODE : getPersona(selectedChild);

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <h1 className="page-title">{m.emoji} {m.name}</h1>
          <p className="page-subtitle">{m.subtitle}</p>
        </div>
        {children.length > 0 && (
          <select className="form-select" style={{ width: 'auto' }} value={childId} onChange={e => setChildId(e.target.value)}>
            <option value="">Без контекста ребёнка</option>
            {children.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        )}
      </div>

      <div className="mode-toggle">
        <button
          className={`mode-btn ${mode === 'assistant' ? 'active' : ''}`}
          onClick={() => setMode('assistant')}
        >
          <Bot size={16} /> Обычный помощник
        </button>
        <button
          className={`mode-btn psychologist ${mode === 'psychologist' ? 'active' : ''}`}
          onClick={() => setMode('psychologist')}
        >
          <HeartHandshake size={16} /> Личный психолог
        </button>
      </div>

      {mode === 'psychologist' && (
        <div className="psy-disclaimer">
          💚 AI-психолог не заменяет настоящего врача или психолога. В сложной ситуации обратитесь к специалисту или в экстренную службу (112).
        </div>
      )}

      <div className="chat-container">
        <div className="chat-messages">
          {messages.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              {mode === 'psychologist'
                ? <HeartHandshake size={48} color="var(--green)" style={{ margin: '0 auto 16px' }} />
                : <Bot size={48} color="var(--green)" style={{ margin: '0 auto 16px' }} />}
              <p style={{ fontWeight: 600, marginBottom: 8 }}>{m.greeting}</p>
              <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 24 }}>
                {m.greetingSub}
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                {m.suggestions.map(s => (
                  <button key={s} className="btn btn-secondary btn-sm" onClick={() => setInput(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <div key={msg.id} className={`message ${msg.role}`}>
              {msg.role === 'assistant' && (
                <div className="avatar-circle" style={{ width: 32, height: 32, fontSize: 16, flexShrink: 0 }}>
                  {m.emoji}
                </div>
              )}
              <div className="message-bubble">{msg.message}</div>
              {msg.role === 'assistant' && (
                <button
                  className={`speak-btn ${speakingId === msg.id ? 'speaking' : ''}`}
                  onClick={() => toggleSpeak(msg)}
                  title={speakingId === msg.id ? 'Остановить' : 'Прослушать'}
                >
                  {speakingId === msg.id ? <VolumeX size={15} /> : <Volume2 size={15} />}
                </button>
              )}
            </div>
          ))}

          {loading && (
            <div className="message assistant">
              <div className="avatar-circle" style={{ width: 32, height: 32, fontSize: 16, flexShrink: 0 }}>
                {m.emoji}
              </div>
              <div className="message-bubble" style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>⏳</span> Думаю...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {voiceState === 'recording' && (
          <div className="voice-hint">
            <span className="rec-dot" /> Говорите...
          </div>
        )}
        {voiceState === 'processing' && (
          <div className="voice-hint">
            <Loader2 size={14} className="spin-icon" /> Обработка...
          </div>
        )}

        <div className="chat-input-area">
          <input
            className="chat-input"
            placeholder={voiceState === 'recording' ? '🎙️ Говорите...' : 'Напишите вопрос...'}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            disabled={loading || voiceState === 'recording'}
          />
          <button
            className={`mic-btn ${voiceState}`}
            onClick={toggleRecording}
            disabled={loading && voiceState !== 'recording'}
            title={voiceState === 'recording' ? 'Остановить запись' : 'Голосовой ввод'}
          >
            {voiceState === 'recording'
              ? <Square size={15} fill="currentColor" />
              : voiceState === 'processing'
                ? <Loader2 size={17} className="spin-icon" />
                : <Mic size={17} />}
          </button>
          <button className="btn btn-primary" onClick={send} disabled={loading || !input.trim()}>
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
