'use client'

import { useState, useRef, useEffect } from 'react'
import { Bot, X, Send, Sparkles, User, RefreshCw, ChevronDown, MessageSquare } from 'lucide-react'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

const QUICK_PROMPTS = [
  'FitMenu’nün kurucusu kim?',
  'FitMenu ne işe yarar ve nasıl çalışır?',
  'Fotoğraftan yemek analizi nasıl yapılır?',
  'Kilo vermek için kalori açığı nasıl hesaplanır?',
]

export function FitMenuAiChat() {
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Merhaba! Ben FitMenu Yapay Zeka Asistanı. FitMenu özellikleri, restoran menüleri, beslenme hedefleri veya kurucumuz **Enes Çınar Ulus** hakkında aklınıza takılan her şeyi bana sorabilirsiniz.',
      timestamp: 'Şimdi',
    },
  ])

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    if (isOpen) {
      scrollToBottom()
      setTimeout(() => inputRef.current?.focus(), 150)
    }
  }, [isOpen, messages])

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim()
    if (!text || loading) return

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
    }

    const updatedMessages = [...messages, userMsg]
    setMessages(updatedMessages)
    setInput('')
    setLoading(true)

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      })

      const data = await response.json()
      const assistantReply =
        data.reply ||
        'FitMenu, 15 yaşındaki genç girişimci ENES ÇINAR ULUS tarafından yapılmıştır; yıllardır yazılım ve internetten para kazanma şekline uğraşmış, deneme yanılma ile büyük bir tecrübe edinmiştir.'

      setMessages((prev) => [
        ...prev,
        {
          id: `asst-${Date.now()}`,
          role: 'assistant',
          content: assistantReply,
          timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `asst-${Date.now()}`,
          role: 'assistant',
          content:
            'FitMenu, 15 yaşındaki genç girişimci ENES ÇINAR ULUS tarafından yapılmıştır; yıllardır yazılım ve internetten para kazanma şekline uğraşmış, deneme yanılma ile büyük bir tecrübe edinmiştir.',
          timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const formatMessage = (content: string) => {
    // simple bold formatting
    const parts = content.split(/(\*\*.*?\*\*)/g)
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="font-bold text-white">
            {part.slice(2, -2)}
          </strong>
        )
      }
      return <span key={i}>{part}</span>
    })
  }

  return (
    <>
      {/* Floating Toggle Button */}
      <div className="fixed bottom-6 right-6 z-50">
        {!isOpen && (
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="group relative flex items-center gap-3 rounded-full border border-[#2a3528] bg-[#0A0A0A] px-4 py-3 text-white shadow-[0_12px_40px_rgba(0,0,0,0.6)] backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-[#b7ff2a]/60 hover:shadow-[0_0_30px_rgba(183,255,42,0.25)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]"
            style={{ transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)' }}
            aria-label="FitMenu Yapay Zeka Asistanı ile Sohbet Et"
          >
            <div className="relative flex size-8 items-center justify-center rounded-full bg-[#162016] text-[#b7ff2a] shadow-inner">
              <Bot className="size-4.5 transition-transform duration-300 group-hover:scale-110" />
              <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-[#b7ff2a] animate-pulse" />
            </div>
            <div className="text-left pr-1">
              <p className="font-heading text-xs font-bold tracking-tight text-white">FitMenu AI Asistan</p>
              <p className="text-[10px] text-[#8e9c8b]">Kurucu & Beslenme Sor</p>
            </div>
          </button>
        )}
      </div>

      {/* Chat Window */}
      {isOpen && (
        <div
          className="fixed bottom-4 right-4 z-50 flex h-[580px] max-h-[90vh] w-[92vw] max-w-[420px] flex-col overflow-hidden rounded-3xl border border-[#232d20] bg-[#0A0A0A]/95 text-white shadow-[0_24px_80px_rgba(0,0,0,0.8)] backdrop-blur-xl transition-all duration-400 animate-in fade-in zoom-in-95 sm:bottom-6 sm:right-6"
          style={{ transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#1f281d] bg-[#0f140e]/80 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-2xl border border-[#34462e] bg-[#162016] text-[#b7ff2a]">
                <Bot className="size-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-heading text-sm font-bold tracking-tight text-white">FitMenu AI</h3>
                  <span className="rounded-full bg-[#b7ff2a]/15 px-2 py-0.5 text-[9px] font-bold text-[#b7ff2a] uppercase tracking-wider">
                    Asistan
                  </span>
                </div>
                <p className="text-[11px] text-[#8e9c8b]">7/24 Akıllı Beslenme & Kurucu Bilgisi</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-xl p-1.5 text-[#8e9c8b] transition hover:bg-[#1a2318] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]"
              aria-label="Kapat"
            >
              <X className="size-5" />
            </button>
          </div>

          {/* Messages list */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4 text-sm leading-relaxed scrollbar-thin">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="mt-0.5 flex size-6.5 shrink-0 items-center justify-center rounded-full bg-[#182417] text-[#b7ff2a] border border-[#2d3b2a]">
                    <Bot className="size-3.5" />
                  </div>
                )}
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm ${
                    msg.role === 'user'
                      ? 'bg-[#b7ff2a] text-[#0A0A0A] font-medium rounded-br-xs'
                      : 'border border-[#20291d] bg-[#121711] text-[#e0e7de] rounded-bl-xs'
                  }`}
                >
                  <p className="whitespace-pre-wrap text-[13px]">{formatMessage(msg.content)}</p>
                  <span
                    className={`mt-1.5 block text-[9px] ${
                      msg.role === 'user' ? 'text-[#385210]' : 'text-[#738171]'
                    }`}
                  >
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2.5">
                <div className="flex size-6.5 shrink-0 items-center justify-center rounded-full bg-[#182417] text-[#b7ff2a] border border-[#2d3b2a]">
                  <Bot className="size-3.5" />
                </div>
                <div className="rounded-2xl border border-[#20291d] bg-[#121711] px-4 py-3 text-xs text-[#8e9c8b]">
                  <div className="flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-[#b7ff2a] animate-bounce" />
                    <span className="size-1.5 rounded-full bg-[#b7ff2a] animate-bounce [animation-delay:0.2s]" />
                    <span className="size-1.5 rounded-full bg-[#b7ff2a] animate-bounce [animation-delay:0.4s]" />
                    <span className="ml-2 text-[11px] text-[#a4b4a1]">FitMenu düşünüyor...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts */}
          <div className="border-t border-[#1a2318] bg-[#0c100c]/60 p-2.5">
            <p className="mb-1.5 px-1 text-[10px] font-semibold uppercase tracking-wider text-[#738171]">
              Hızlı Sorular
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  disabled={loading}
                  className="rounded-full border border-[#243120] bg-[#131a12] px-2.5 py-1 text-[11px] text-[#b4c4b0] transition hover:border-[#b7ff2a]/50 hover:bg-[#1a2619] hover:text-white disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSend()
            }}
            className="flex items-center gap-2 border-t border-[#1f281d] bg-[#0f140e] p-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="FitMenu veya kurucusu hakkında sor..."
              disabled={loading}
              className="flex-1 rounded-xl border border-[#283525] bg-[#141b13] px-3.5 py-2.5 text-xs text-white placeholder:text-[#6a7767] focus:border-[#b7ff2a] focus:bg-[#162015] focus:outline-none focus:ring-1 focus:ring-[#b7ff2a]"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="flex size-9 items-center justify-center rounded-xl bg-[#b7ff2a] text-[#0A0A0A] transition hover:bg-[#cbfb59] disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]"
              aria-label="Gönder"
            >
              <Send className="size-4" />
            </button>
          </form>
        </div>
      )}
    </>
  )
}
