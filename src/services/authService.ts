import {
  DEFAULT_AVATAR_URL,
  DEFAULT_USER_PROFILE,
  DEFAULT_USER_SETTINGS,
} from '../data/mockProjects';
import { UserProfile, UserSettings } from '../types/scope';

const AUTH_STORAGE_KEY = 'scopelens_phase1_user';
const SETTINGS_STORAGE_KEY = 'scopelens_phase1_settings';

/**
 * Auth Service Abstraction (Phase 1: Local Storage Adapter)
 * Designed to be swapped cleanly with Firebase Authentication in Phase 2
 * without altering UI components.
 */
export const authService = {
  async getCurrentUser(): Promise<UserProfile | null> {
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as UserProfile;
    } catch {
      return null;
    }
  },

  async login(email: string, password: string): Promise<UserProfile> {
    await delay(280);
    if (!email.trim() || !email.includes('@')) {
      throw new Error('Please enter a valid work email address.');
    }
    if (password.trim().length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }

    const user: UserProfile =
      email.toLowerCase() === DEFAULT_USER_PROFILE.email.toLowerCase()
        ? DEFAULT_USER_PROFILE
        : {
            id: `usr-${Date.now()}`,
            fullName: deriveNameFromEmail(email),
            email: email.trim(),
            organization: 'Independent Advisory',
            role: 'Solutions Architect',
            avatarUrl: DEFAULT_AVATAR_URL,
            createdAt: new Date().toISOString(),
          };

    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    return user;
  },

  async register(params: {
    fullName: string;
    email: string;
    organization: string;
    role: string;
    password: string;
  }): Promise<UserProfile> {
    await delay(320);
    if (params.fullName.trim().length < 2) {
      throw new Error('Please enter your full name.');
    }
    if (!params.email.trim() || !params.email.includes('@')) {
      throw new Error('Please enter a valid work email address.');
    }
    if (params.password.length < 8) {
      throw new Error('Password must be at least 8 characters long.');
    }

    const user: UserProfile = {
      id: `usr-${Date.now()}`,
      fullName: params.fullName.trim(),
      email: params.email.trim(),
      organization: params.organization.trim() || 'Product Consultancy',
      role: params.role.trim() || 'Solutions Architect',
      avatarUrl: DEFAULT_AVATAR_URL,
      createdAt: new Date().toISOString(),
    };

    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    return user;
  },

  async loginDemoAccount(): Promise<UserProfile> {
    await delay(200);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(DEFAULT_USER_PROFILE));
    return DEFAULT_USER_PROFILE;
  },

  async logout(): Promise<void> {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  },

  async updateProfile(updates: Partial<UserProfile>): Promise<UserProfile> {
    await delay(180);
    const current = (await this.getCurrentUser()) || DEFAULT_USER_PROFILE;
    const updated: UserProfile = { ...current, ...updates };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  },

  async getSettings(): Promise<UserSettings> {
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (!raw) return DEFAULT_USER_SETTINGS;
      return {
        ...DEFAULT_USER_SETTINGS,
        ...(JSON.parse(raw) as Partial<UserSettings>),
        strictEvidenceMode: true,
      };
    } catch {
      return DEFAULT_USER_SETTINGS;
    }
  },

  async updateSettings(updates: Partial<UserSettings>): Promise<UserSettings> {
    await delay(150);
    const current = await this.getSettings();
    const updated: UserSettings = {
      ...current,
      ...updates,
      strictEvidenceMode: true, // Non-negotiable core product invariant
    };
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  },
};

function deriveNameFromEmail(email: string): string {
  const local = email.split('@')[0] || 'Alex Morgan';
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
