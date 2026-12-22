import { create } from 'zustand'
import { Founder } from '@/constants/enums'
import { getInitStatus } from '@/services/init'

type InitStatus = 'idle' | 'loading' | 'ready' | 'error'

interface InitState {
  status: InitStatus
  founder: Founder | null
  load: () => Promise<void>
  setFounder: () => void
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
      const payload = await getInitStatus()
      set({ founder: payload.data, status: 'ready' })
    } catch {
      set({ status: 'error' })
    }
  },
  setFounder() {
    set({ founder: Founder.Yes, status: 'ready' })
  },
}))
