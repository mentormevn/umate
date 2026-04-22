// app/focus/page.tsx
'use client'
import { useEffect, useRef, useState } from 'react'
import { useStore, calcXP } from '@/lib/store'

const CIRC = 628.3

export default function FocusPage() {
  const { timer, pauseTimer, resumeTimer, tickTimer, addViolation, completeSession, resetTimer } = useStore()
  const [showComplete, setShowComplete] = useState(false)
  const [distractWarning, setDistractWarning] = useState(false)
  const [distractCount, setDistractCount] = useState(10)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const distractRef = useRef<NodeJS.Timeout | null>(null)

  // Main timer tick
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      tickTimer()
      if (useStore.getState().timer.seconds === 0) {
        clearInterval(intervalRef.current!)
        setShowComplete(true)
        completeSession()
      }
    }, 1000)
    return () => clearInterval(intervalRef.current!)
  }, [])

  // Visibility / distraction detection
  useEffect(() => {
    const handler = () => {
      if (document.hidden) {
        addViolation()
        setDistractWarning(true)
        setDistractCount(10)
        distractRef.current = setInterval(() => {
          setDistractCount(prev => {
            if (prev <= 1) {
              clearInterval(distractRef.current!)
              pauseTimer()
              return 0
            }
            return prev - 1
          })
        }, 1000)
      } else {
        clearInterval(distractRef.current!)
        setDistractWarning(false)
      }
    }
    document.addEventListener('visibilitychange', handler)
    return () => document.removeEventListener('visibilitychange', handler)
  }, [])

  const pct = Math.round((timer.totalSeconds - timer.seconds) / timer.totalSeconds * 100)
  const offset = CIRC * (1 - (timer.totalSeconds - timer.seconds) / timer.totalSeconds)
  const m = Math.floor(timer.seconds / 60)
  const s = timer.seconds % 60
  const xpGained = calcXP(timer.totalSeconds - timer.seconds, timer.violations)
  const strokeColor = pct < 50 ? '#21E6C1' : pct < 80 ? '#3B82F6' : '#FF6B35'

  return (
    <div className="relative flex items-center justify-center min-h-full bg-[--bg0] overflow-hidden">
      {/* Background orbs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute w-96 h-96 -top-12 -left-12 rounded-full opacity-20 blur-[80px] animate-pulse"
          style={{ background: 'var(--mint)' }} />
        <div className="absolute w-72 h-72 bottom-12 right-4 rounded-full opacity-10 blur-[80px]"
          style={{ background: 'var(--purple)', animationDelay: '-3s' }} />
      </div>

      {/* Complete overlay */}
      {showComplete && (
        <div className="fixed inset-0 z-50 flex items-center justify-content bg-black/90 backdrop-blur-sm">
          <div className="mx-auto max-w-md w-full p-10 text-center">
            <div className="w-20 h-20 rounded-full mx-auto mb-5 flex items-center justify-center text-4xl"
              style={{ background: 'var(--mint-glow)', border: '2px solid var(--mint)' }}>✓</div>
            <h2 className="text-3xl font-semibold mb-2" style={{ color: 'var(--txt0)' }}>Phiên học hoàn thành!</h2>
            <p className="mb-6" style={{ color: 'var(--txt2)' }}>
              Bạn đã tập trung {Math.floor((timer.totalSeconds - timer.seconds) / 60)} phút 🎉
            </p>
            <p className="text-5xl font-semibold mb-1" style={{ color: 'var(--yellow)' }}>+{xpGained} XP</p>
            <p className="text-xs mb-8" style={{ color: 'var(--txt2)' }}>Kinh nghiệm nhận được</p>
            <div className="grid grid-cols-3 gap-4 p-4 rounded-xl mb-8"
              style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>
              <div>
                <p className="text-xl font-semibold">{m}:{String(s).padStart(2,'0')}</p>
                <p className="text-xs mt-1" style={{ color: 'var(--txt2)' }}>Thời gian</p>
              </div>
              <div>
                <p className="text-xl font-semibold">{timer.violations}</p>
                <p className="text-xs mt-1" style={{ color: 'var(--txt2)' }}>Phạm quy</p>
              </div>
              <div>
                <p className="text-xl font-semibold" style={{ color: 'var(--mint)' }}>#4</p>
                <p className="text-xs mt-1" style={{ color: 'var(--txt2)' }}>Xếp hạng</p>
              </div>
            </div>
            <div className="flex gap-3 justify-center">
              <a href="/" className="px-6 py-2.5 rounded-full font-medium text-sm"
                style={{ background: 'var(--mint)', color: 'var(--bg0)' }}>
                Về Dashboard
              </a>
              <button onClick={() => { setShowComplete(false); resetTimer() }}
                className="px-6 py-2.5 rounded-full text-sm"
                style={{ border: '1px solid var(--border2)', color: 'var(--txt1)' }}>
                Học tiếp
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Focus content */}
      <div className="relative z-10 flex flex-col items-center max-w-lg w-full px-8">
        <p className="text-xs tracking-widest uppercase mb-2" style={{ color: 'var(--txt2)' }}>
          📚 {timer.roomName}
        </p>
        <p className="text-lg mb-10 text-center" style={{ color: 'var(--txt1)' }}>{timer.task}</p>

        {/* Timer ring */}
        <div className="relative w-56 h-56 mb-9">
          <svg className="absolute inset-0 -rotate-90" viewBox="0 0 220 220">
            <circle fill="none" stroke="var(--bg3)" strokeWidth="5" cx="110" cy="110" r="100"/>
            <circle fill="none" strokeWidth="5" strokeLinecap="round"
              cx="110" cy="110" r="100"
              strokeDasharray={CIRC}
              strokeDashoffset={offset}
              stroke={strokeColor}
              style={{ transition: 'stroke-dashoffset 1s linear, stroke .5s ease',
                filter: 'drop-shadow(0 0 8px rgba(33,230,193,.35))' }}/>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-6xl font-light tracking-tighter" style={{ color: 'var(--txt0)' }}>
              {m}:{String(s).padStart(2, '0')}
            </span>
            <span className="text-xs mt-1" style={{ color: 'var(--txt2)' }}>Focus time</span>
            <span className="text-xs mt-1" style={{ color: strokeColor }}>{pct}% hoàn thành</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex gap-2.5 mb-7">
          <button onClick={() => timer.isPaused ? resumeTimer() : pauseTimer()}
            className="px-5 py-2 rounded-full text-sm transition-all"
            style={{ border: '1px solid var(--border2)', background: 'var(--bg2)', color: 'var(--txt1)' }}>
            {timer.isPaused ? '▶ Tiếp tục' : '⏸ Tạm dừng'}
          </button>
          <button onClick={resetTimer}
            className="px-5 py-2 rounded-full text-sm transition-all"
            style={{ border: '1px solid var(--border2)', background: 'var(--bg2)', color: 'var(--txt1)' }}>
            ↺ Bắt đầu lại
          </button>
          <button onClick={() => { completeSession(); setShowComplete(true) }}
            className="px-5 py-2 rounded-full text-sm transition-all"
            style={{ border: '1px solid rgba(239,68,68,.25)', color: 'var(--red)' }}>
            ✕ Kết thúc
          </button>
        </div>

        {/* Distraction warning */}
        {distractWarning && (
          <div className="rounded-lg px-4 py-2 text-sm mb-4 text-center"
            style={{ background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.25)', color: 'var(--red)' }}>
            ⚠ Bạn rời khỏi màn hình — đồng hồ dừng sau <strong>{distractCount}</strong> giây
          </div>
        )}

        {/* Peers studying */}
        <div className="flex gap-4 items-center">
          {[
            { i:'NH', c:'#6366F1', n:'Nguyễn Hoa' },
            { i:'LM', c:'#EC4899', n:'Lê Minh' },
            { i:'PK', c:'#F59E0B', n:'+5 người' },
          ].map(p => (
            <div key={p.i} className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--txt2)' }}>
              <div className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-semibold text-white"
                style={{ background: p.c }}>
                {p.i}
              </div>
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--green)', animation: 'pulse 2s infinite' }}/>
              {p.n}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
