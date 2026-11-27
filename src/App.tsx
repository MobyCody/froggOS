import { useEffect, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import { commands, execute, initialState, welcome, type TerminalState } from './terminal'
import './App.css'

function App() {
  const [terminal, setTerminal] = useState<TerminalState>(initialState)
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState<number | null>(null)
  const [draft, setDraft] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const priorAchievements = useRef(terminal.achievements.length)
  const wasRaining = useRef(false)
  const suggestions = !terminal.passwordPrompt && !terminal.raining && input.trim() && !input.trim().includes(' ')
    ? commands.filter((command) => command.startsWith(input.trim().toLowerCase()) && command !== input.trim().toLowerCase())
    : []

  useEffect(() => {
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) inputRef.current?.focus()
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'nearest' })
  }, [terminal.lines, terminal.raining, suggestions.length])

  useEffect(() => {
    if (!terminal.raining && wasRaining.current) inputRef.current?.focus()
    wasRaining.current = terminal.raining
  }, [terminal.raining])

  useEffect(() => {
    if (terminal.achievements.length > priorAchievements.current) {
      setToast(terminal.achievements[terminal.achievements.length - 1])
    }
    priorAchievements.current = terminal.achievements.length
  }, [terminal.achievements])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 4500)
    return () => window.clearTimeout(timer)
  }, [toast])

  function submit(event: FormEvent) {
    event.preventDefault()
    if (terminal.raining) return
    if (!terminal.passwordPrompt && input.trim() && !/^\s*login\s+\S/i.test(input)) setHistory((previous) => [...previous, input])
    setTerminal((previous) => execute(previous, input))
    setInput('')
    setHistoryIndex(null)
    setDraft('')
  }

  function stopRain() {
    setTerminal((previous) => ({ ...previous, raining: false }))
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (terminal.passwordPrompt) return
    if (event.key === 'Tab' && suggestions.length > 0) {
      event.preventDefault()
      setInput(suggestions[0])
    } else if (event.key === 'ArrowUp' && history.length) {
      event.preventDefault()
      if (historyIndex === null) setDraft(input)
      const next = historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1)
      setHistoryIndex(next)
      setInput(history[next])
    } else if (event.key === 'ArrowDown' && historyIndex !== null) {
      event.preventDefault()
      const next = historyIndex + 1
      setHistoryIndex(next < history.length ? next : null)
      setInput(next < history.length ? history[next] : draft)
    }
  }

  useEffect(() => {
    if (!terminal.raining) return
    function onKey(event: globalThis.KeyboardEvent) {
      if (event.ctrlKey && event.key.toLowerCase() === 'c') {
        event.preventDefault()
        stopRain()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [terminal.raining])

  return (
    <main className="shell">
      <header className="topbar">
        <span>FROGG<span className="accent">OS</span> <span className="version">/ CAREER TERMINAL</span></span>
        <span className="status"><span className="status-dot" /> SYSTEM ONLINE</span>
      </header>
      <section className="screen" aria-label="froggOS terminal">
        <div className="screen-meta" aria-hidden="true"><span>SESSION 001</span><span>CONNECTED TO THE POND</span></div>
        <div className="terminal-output" aria-live="polite" aria-relevant="additions text">
          {terminal.lines.map((line) => (
            <div className={`line ${line.kind}`} key={line.id}>
              {line.kind === 'link' && line.href ? <a href={line.href} target="_blank" rel="noreferrer">{line.text} ↗</a> : line.text}
            </div>
          ))}
        </div>
        {terminal.raining && (
          <div className="rain-area" aria-label="Frog rain is running">
            <div className="rain-art" aria-hidden="true">{Array.from({ length: 12 }, (_, index) => (
              <span key={index} style={{ '--column': index, '--delay': `${(index % 5) * -0.8}s` } as React.CSSProperties}>{'(o_o)'}</span>
            ))}</div>
            <p>It&apos;s raining frogs! Press Ctrl+C or stop the rain.</p>
            <button type="button" onClick={stopRain}>[ STOP RAIN ]</button>
          </div>
        )}
        {!terminal.raining && (
          <form onSubmit={submit} className="prompt">
            <label htmlFor="command" className="prompt-label">{terminal.passwordPrompt ? 'password:' : `${terminal.cwd} $`}</label>
            <input id="command" ref={inputRef} value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={onKeyDown}
              type={terminal.passwordPrompt ? 'password' : 'text'} autoComplete="off" autoCapitalize="none" spellCheck={false}
              placeholder={terminal.passwordPrompt ? '' : '_'}
              aria-label={terminal.passwordPrompt ? 'Puzzle password' : 'Terminal command'} />
          </form>
        )}
        {suggestions.length > 0 && (
          <div className="suggestions" aria-label="Command suggestions">
            {suggestions.map((suggestion) => <button key={suggestion} type="button" onClick={() => { setInput(suggestion); inputRef.current?.focus() }}>{suggestion}</button>)}
          </div>
        )}
        <div ref={bottomRef} />
      </section>
      <footer className="footer"><span>TYPE <strong>HELP</strong> TO EXPLORE</span><span>MADE FOR CURIOUS MINDS <span aria-hidden="true">✳</span></span></footer>
      <div className="toast-region" aria-live="polite">{toast && <div className="toast"><span aria-hidden="true">(o_o)</span><div><strong>ACHIEVEMENT UNLOCKED</strong><br />{toast}</div></div>}</div>
      <span className="sr-only">{welcome.accessible}</span>
    </main>
  )
}

export default App
