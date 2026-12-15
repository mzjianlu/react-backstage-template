import { create } from 'zustand'
import { getFounder } from '@/services/init'
import type { Founder } from '@/types/init'

type InitStatus = 'idle' | 'loading' | 'ready' | 'error'

interface InitState {
  status: InitStatus
  founder: Founder | null
  load: () => Promise<void>
  setFounder: (founder: Founder) => void
}

export const useInitStore = create<InitState>((set, get) => ({
  status: 'idle',
  founder: null,
  async load() {
    const { status } = get()
    if (status === 'loading' || status === 'ready') {
      return
    }
    set({ status: 'loading' })
    try {
      const founder = await getFounder()
      set({ founder: founder ?? null, status: 'ready' })
    } catch {
      set({ status: 'error' })
    }
  },
  setFounder(founder) {
    set({ founder, status: 'ready' })
  },
}))
