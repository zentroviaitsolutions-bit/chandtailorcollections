"use client"

import { useState, useRef, useEffect } from "react"
import { MessageCircle, X, Send } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

export default function ChatAssistant() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Hello! I'm VaelThor, your Chand Tailor AI assistant. How can I help you find the perfect outfit?" }
  ])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async () => {
    if (!input.trim()) return

    const userMessage = input
    setInput("")
    setMessages((prev) => [...prev, { role: "user", text: userMessage }])
    setLoading(true)

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: userMessage })
      })

      if (!res.ok) {
        throw new Error(`API returned ${res.status}`)
      }

      const data = await res.json()

      // Extract response text from AI response
      let responseText = "I couldn't process your request. Please try again."

      if (data?.data?.choices?.[0]?.message?.content) {
        responseText = data.data.choices[0].message.content
      } else if (data?.result) {
        responseText = data.result
      }

      // Add AI response
      setMessages((prev) => [...prev, { 
        role: "assistant", 
        text: responseText,
        products: data?.products || []
      }])
    } catch (err) {
      console.error("Chat error:", err)
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Let me show you some of our great products!" }
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-[var(--accent)] text-white shadow-lg hover:shadow-xl transition-shadow flex items-center justify-center animate-pulse"
        >
          <MessageCircle size={24} />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-96 h-[600px] bg-[var(--bg-header)] border border-[var(--border-soft)] rounded-2xl shadow-2xl flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-[var(--border-soft)] bg-gradient-to-r from-[var(--accent)] to-[var(--accent)]/80">
            <div>
              <h3 className="font-semibold text-white">VaelThor</h3>
              <p className="text-xs text-white/70">Made by Salman, CEO of Vaelthor Technologies</p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-white/20 p-1 rounded-lg"
            >
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, idx) => (
              <div key={idx}>
                {/* Message Text */}
                <div
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  } mb-3`}
                >
                  <div
                    className={`max-w-xs px-4 py-2 rounded-lg text-sm ${
                      msg.role === "user"
                        ? "bg-[var(--accent)] text-white"
                        : "bg-[var(--border-soft)] text-[var(--text-primary)]"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>

                {/* Product Cards */}
                {msg.products && msg.products.length > 0 && (
                  <div className="space-y-2 mb-4">
                    {msg.products.map((product) => (
                      <Link
                        key={product.id}
                        href={`/product/${product.id}`}
                        className="flex gap-3 p-3 rounded-lg border border-[var(--border-soft)] hover:border-[var(--accent)] transition bg-[var(--bg-header)]/50 hover:bg-[var(--accent)]/5 cursor-pointer"
                      >
                        {/* Product Image */}
                        <div className="relative w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden">
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            className="object-cover"
                          />
                        </div>

                        {/* Product Info */}
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-sm text-[var(--text-primary)] truncate">
                            {product.name}
                          </h4>
                          <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                            {product.description}
                          </p>
                          <p className="text-sm font-bold text-[var(--accent)] mt-1">
                            ₹{product.price.toLocaleString("en-IN")}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-[var(--border-soft)] text-[var(--text-primary)] px-4 py-2 rounded-lg text-sm flex items-center gap-2">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-[var(--accent)] rounded-full animate-bounce" style={{animationDelay: '0s'}}></span>
                    <span className="w-2 h-2 bg-[var(--accent)] rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></span>
                    <span className="w-2 h-2 bg-[var(--accent)] rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></span>
                  </div>
                  <span>VaelThor is thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-[var(--border-soft)] flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSend()}
              type="text"
              placeholder="Ask me anything..."
              className="flex-1 input text-sm"
            />
            <button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="btn-primary p-2.5 disabled:opacity-50"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  )
}
