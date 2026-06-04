import { useState, useRef, useCallback } from 'react'
import { useStore } from '../store'

export default function MessageInput() {
  const { sendMessage, sendTyping } = useStore()
  const [text, setText] = useState('')
  const typingRef = useRef(false)
  const stopTimer = useRef(null)

  const handleChange = useCallback((e) => {
    setText(e.target.value)
    if (!typingRef.current) {
      typingRef.current = true
      sendTyping(true)
    }
    clearTimeout(stopTimer.current)
    stopTimer.current = setTimeout(() => {
      typingRef.current = false
      sendTyping(false)
    }, 2000)
  }, [sendTyping])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    sendMessage(text.trim())
    setText('')
    clearTimeout(stopTimer.current)
    if (typingRef.current) {
      typingRef.current = false
      sendTyping(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  return (
    <div className="px-4 py-3 border-t border-gray-800">
      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        <textarea
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder="Message..."
          className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 resize-none leading-5 max-h-32 overflow-y-auto"
          style={{ height: 'auto' }}
          onInput={e => {
            e.target.style.height = 'auto'
            e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px'
          }}
        />
        <button type="submit" disabled={!text.trim()}
          className="w-10 h-10 chat-gradient rounded-xl flex items-center justify-center disabled:opacity-30 transition-opacity flex-shrink-0">
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        </button>
      </form>
    </div>
  )
}
