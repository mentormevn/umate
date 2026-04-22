// lib/store.ts
import { create } from 'zustand'

interface User {
  id: string
  name: string
  initials: string
  level: number
  levelName: string
  xp: number
  xpToNext: number
  streak: number
  totalHours: number
}

interface TimerState {
  seconds: number
  totalSeconds: number
  isRunning: boolean
  isPaused: boolean
  violations: number
  subject: string
  task: string
  roomName: string
}

interface AppState {
  user: User
  timer: TimerState
  currentPage: string

  // Actions
  setPage: (page: string) => void
  startTimer: (subject: string, task: string, duration: number) => void
  tickTimer: () => void
  pauseTimer: () => void
  resumeTimer: () => void
  resetTimer: () => void
  addViolation: () => void
  completeSession: () => void
}

const DEFAULT_USER: User = {
  id: '1',
  name: 'Trần Anh',
  initials: 'TA',
  level: 7,
  levelName: 'Scholar',
  xp: 2840,
  xpToNext: 4200,
  streak: 3,
  totalHours: 142,
}

export const useStore = create<AppState>((set, get) => ({
  user: DEFAULT_USER,
  timer: {
    seconds: 25 * 60,
    totalSeconds: 25 * 60,
    isRunning: false,
    isPaused: false,
    violations: 0,
    subject: 'Toán',
    task: 'Làm bài tập Giải tích chương 3',
    roomName: 'Nhóm ôn thi UEB',
  },
  currentPage: 'dashboard',

  setPage: (page) => set({ currentPage: page }),

  startTimer: (subject, task, duration) => set((state) => ({
    timer: {
      ...state.timer,
      seconds: duration * 60,
      totalSeconds: duration * 60,
      isRunning: true,
      isPaused: false,
      violations: 0,
      subject,
      task,
    }
  })),

  tickTimer: () => set((state) => {
    if (state.timer.isPaused || !state.timer.isRunning) return state
    const newSec = state.timer.seconds - 1
    return { timer: { ...state.timer, seconds: Math.max(0, newSec) } }
  }),

  pauseTimer: () => set((state) => ({
    timer: { ...state.timer, isPaused: true }
  })),

  resumeTimer: () => set((state) => ({
    timer: { ...state.timer, isPaused: false }
  })),

  resetTimer: () => set((state) => ({
    timer: {
      ...state.timer,
      seconds: state.timer.totalSeconds,
      isRunning: false,
      isPaused: false,
      violations: 0,
    }
  })),

  addViolation: () => set((state) => ({
    timer: { ...state.timer, violations: state.timer.violations + 1 }
  })),

  completeSession: () => set((state) => {
    const secondsStudied = state.timer.totalSeconds - state.timer.seconds
    const xpGained = Math.round(secondsStudied / 60 * 4.5) + (state.timer.violations === 0 ? 25 : 0)
    return {
      user: {
        ...state.user,
        xp: state.user.xp + xpGained,
      },
      timer: {
        ...state.timer,
        isRunning: false,
        isPaused: false,
      }
    }
  }),
}))

// XP calculation helper
export function calcXP(secondsStudied: number, violations: number): number {
  return Math.round(secondsStudied / 60 * 4.5) + (violations === 0 ? 25 : 0)
}

// Mock data
export const MOCK_FRIENDS = [
  { id: '2', name: 'Nguyễn Hoa', initials: 'NH', color: '#6366F1', status: 'Đang học Toán · 23ph', online: true },
  { id: '3', name: 'Lê Minh', initials: 'LM', color: '#EC4899', status: 'Focus · 1h 12ph', online: true },
  { id: '4', name: 'Phạm Kim', initials: 'PK', color: '#F59E0B', status: 'Ôn thi Lý', online: true },
]

export const MOCK_LEADERBOARD = [
  { rank: 1, name: 'Nguyễn Hoa', initials: 'NH', color: '#6366F1', level: 9, levelName: 'Master', xp: 4200, time: '21h 30m', streak: 7 },
  { rank: 2, name: 'Lê Minh', initials: 'LM', color: '#EC4899', level: 8, levelName: 'Expert', xp: 3580, time: '18h 10m', streak: 7 },
  { rank: 3, name: 'Phạm Kim', initials: 'PK', color: '#F59E0B', level: 8, levelName: 'Expert', xp: 3120, time: '15h 45m', streak: 5 },
  { rank: 4, name: 'Trần Anh', initials: 'TA', color: 'gradient', level: 7, levelName: 'Scholar', xp: 2840, time: '14h 20m', streak: 3, isMe: true },
  { rank: 5, name: 'Bùi Tuấn', initials: 'BT', color: '#10B981', level: 6, levelName: 'Learner', xp: 2210, time: '11h 05m', streak: 2 },
  { rank: 6, name: 'Kim Anh', initials: 'KA', color: '#F43F5E', level: 5, levelName: 'Student', xp: 1980, time: '10h 00m', streak: 4 },
  { rank: 7, name: 'Võ Đức', initials: 'VD', color: '#8B5CF6', level: 5, levelName: 'Student', xp: 1650, time: '8h 20m', streak: 1 },
]

export const MOCK_ROOMS = [
  { id: '1', name: 'Nhóm ôn thi UEB', subject: 'Kinh tế', emoji: '📚', members: 8, active: true, avatars: ['NH','LM','PK','BT'], colors: ['#6366F1','#EC4899','#F59E0B','#10B981'] },
  { id: '2', name: 'Cày Lập trình', subject: 'CS · Thuật toán', emoji: '💻', members: 5, active: true, avatars: ['KA','VD'], colors: ['#F43F5E','#8B5CF6'] },
  { id: '3', name: 'Hóa hữu cơ siêu cấp', subject: 'Hóa học · Lớp 12', emoji: '🧪', members: 3, active: true, avatars: ['MN','DH'], colors: ['#F59E0B','#3B82F6'] },
  { id: '4', name: 'IELTS Speaking Club', subject: 'Tiếng Anh', emoji: '📖', members: 9, active: false, avatars: ['TH'], colors: ['#6366F1'] },
]
