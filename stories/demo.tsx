import {
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { sheetDepth, useBackClose } from '../src/history'

const EXIT_MS = 220

function subscribeToHistory(onChange: () => void) {
  let frame = 0
  const tick = () => {
    onChange()
    frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(frame)
}

/** The number of sheet entries on top of the page's own history entry. */
export function useSheetDepth(): number {
  return useSyncExternalStore(
    subscribeToHistory,
    () => sheetDepth(window.history.state),
    () => 0,
  )
}

/** Keeps a closing sheet on screen while it slides away. */
function usePresence(open: boolean): 'open' | 'closing' | 'closed' {
  const [state, setState] = useState<'open' | 'closing' | 'closed'>(
    open ? 'open' : 'closed',
  )
  useEffect(() => {
    if (open) {
      setState('open')
      return
    }
    setState((current) => (current === 'closed' ? 'closed' : 'closing'))
    const timer = setTimeout(() => setState('closed'), EXIT_MS)
    return () => clearTimeout(timer)
  }, [open])
  return state
}

export function Phone({
  children,
  history,
}: {
  children: ReactNode
  history: readonly string[]
}) {
  const depth = useSheetDepth()
  const [pressed, setPressed] = useState(false)

  const back = () => {
    setPressed(true)
    setTimeout(() => setPressed(false), 260)
    window.history.back()
  }

  return (
    <div className="demo-capture" data-capture="hero">
      <div className="demo-phone">
        <div className="demo-browser">
          <button
            type="button"
            className="demo-back"
            data-pressed={pressed || undefined}
            onClick={back}
            aria-label="Back"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <span className="demo-url">mail.example/inbox</span>
        </div>
        <div className="demo-screen">{children}</div>
      </div>
      <ol className="demo-history" aria-label="History entries">
        {history.slice(0, depth + 1).map((label, index) => (
          <li
            // biome-ignore lint/suspicious/noArrayIndexKey: entries are positional
            key={index}
            aria-current={index === depth ? 'step' : undefined}
          >
            {label}
          </li>
        ))}
      </ol>
    </div>
  )
}

export function Sheet({
  open,
  onClose,
  title,
  children,
  isDirty,
  onDirtyBack,
  level = 1,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  isDirty?: () => boolean
  onDirtyBack?: () => void
  level?: 1 | 2
}) {
  useBackClose({ open, onClose, isDirty, onDirtyBack })
  const presence = usePresence(open)
  const titleId = useId()
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (open) headingRef.current?.focus()
  }, [open])

  if (presence === 'closed') return null

  return (
    <div className="demo-sheet-layer" data-state={presence} data-level={level}>
      <button
        type="button"
        className="demo-backdrop"
        aria-label={`Close ${title}`}
        tabIndex={-1}
        onClick={onClose}
      />
      <div
        className="demo-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="demo-grabber" aria-hidden="true" />
        <h2 id={titleId} ref={headingRef} tabIndex={-1}>
          {title}
        </h2>
        {children}
      </div>
    </div>
  )
}

export const MESSAGES = [
  { from: 'Ana', subject: 'Photos from Saturday', photos: 4 },
  { from: 'Sam', subject: 'Rack night is on', photos: 0 },
  { from: 'Lee', subject: 'Draft for Monday', photos: 0 },
  { from: 'Kai', subject: 'Table 6 is free', photos: 0 },
] as const

export function Inbox({
  onOpen,
}: {
  onOpen: (message: (typeof MESSAGES)[number]) => void
}) {
  return (
    <div className="demo-page">
      <h1>Inbox</h1>
      <ul className="demo-list">
        {MESSAGES.map((message) => (
          <li key={message.subject}>
            <button
              type="button"
              data-row={message.from}
              onClick={() => onOpen(message)}
            >
              <span className="demo-avatar" aria-hidden="true">
                {message.from[0]}
              </span>
              <span className="demo-row-text">
                <strong>{message.from}</strong>
                <span className="demo-row-subject">{message.subject}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
