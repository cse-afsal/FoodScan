import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import type { DailyValueStandard } from '../lib/nutrition/nutrition'
import {
  DEFAULT_PROFILE,
  type AllergyType,
  type DietType,
  type HealthFocus,
  type UnitSystem,
  type UserProfile,
} from '../types/profile'
import { setDailyValueStandard } from '../utils/storage'

const PROFILE_KEY = 'foodscan_profile_v1'

interface ProfileStore {
  profile: UserProfile
  loaded: boolean
  loadProfile: () => Promise<void>
  setDiet: (diet: DietType) => void
  toggleHealthFocus: (item: HealthFocus) => void
  toggleAllergy: (item: AllergyType) => void
  addCustomAvoid: (term: string) => void
  removeCustomAvoid: (term: string) => void
  setReferenceStandard: (std: DailyValueStandard) => void
  setUnits: (units: UnitSystem) => void
  completeOnboarding: () => void
  reopenOnboarding: () => void
}

async function persistProfile(profile: UserProfile) {
  try {
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
  } catch {
    // Ignore storage errors
  }
}

export const useProfileStore = create<ProfileStore>((set, get) => ({
  profile: DEFAULT_PROFILE,
  loaded: false,

  loadProfile: async () => {
    try {
      const raw = await AsyncStorage.getItem(PROFILE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<UserProfile>
        set({
          profile: { ...DEFAULT_PROFILE, ...parsed },
          loaded: true,
        })
        return
      }
    } catch {
      // Fallback to default
    }
    set({ loaded: true })
  },

  setDiet: (diet) => {
    const next = { ...get().profile, diet }
    set({ profile: next })
    void persistProfile(next)
  },

  toggleHealthFocus: (item) => {
    const current = get().profile.healthFocus
    const healthFocus = current.includes(item)
      ? current.filter((x) => x !== item)
      : [...current, item]
    const next = { ...get().profile, healthFocus }
    set({ profile: next })
    void persistProfile(next)
  },

  toggleAllergy: (item) => {
    const current = get().profile.allergies
    const allergies = current.includes(item)
      ? current.filter((x) => x !== item)
      : [...current, item]
    const next = { ...get().profile, allergies }
    set({ profile: next })
    void persistProfile(next)
  },

  addCustomAvoid: (term) => {
    const cleaned = term.trim()
    if (!cleaned) return
    const current = get().profile.customAvoid
    if (current.some((x) => x.toLowerCase() === cleaned.toLowerCase())) return
    const next = { ...get().profile, customAvoid: [...current, cleaned] }
    set({ profile: next })
    void persistProfile(next)
  },

  removeCustomAvoid: (term) => {
    const next = {
      ...get().profile,
      customAvoid: get().profile.customAvoid.filter((x) => x !== term),
    }
    set({ profile: next })
    void persistProfile(next)
  },

  setReferenceStandard: (referenceStandard) => {
    const next = { ...get().profile, referenceStandard }
    set({ profile: next })
    void persistProfile(next)
    void setDailyValueStandard(referenceStandard)
  },

  setUnits: (units) => {
    const next = { ...get().profile, units }
    set({ profile: next })
    void persistProfile(next)
  },

  completeOnboarding: () => {
    const next = { ...get().profile, onboardingDone: true }
    set({ profile: next })
    void persistProfile(next)
  },

  reopenOnboarding: () => {
    const next = { ...get().profile, onboardingDone: false }
    set({ profile: next })
    void persistProfile(next)
  },
}))
