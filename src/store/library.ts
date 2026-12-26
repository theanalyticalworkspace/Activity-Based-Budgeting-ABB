import type { Project } from '../engine/types';
export interface Saved { id: string; name: string; updatedAt: number; data: Project }
const LK = 'abb-library', CK = 'abb-current-id';
export const loadLib = (): Saved[] => { try { const v = JSON.parse(localStorage.getItem(LK) ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const put = (l: Saved[]) => { try { localStorage.setItem(LK, JSON.stringify(l)); } catch { /* storage full or unavailable */ } };
export const saveNew = (name: string, data: Project): Saved => { const s = { id: crypto.randomUUID(), name: name.trim() || 'Untitled project', updatedAt: Date.now(), data: structuredClone(data) }; put([...loadLib(), s]); return s; };
export const autosave = (id: string, data: Project) => { const l = loadLib(); if (l.some(s => s.id === id)) put(l.map(s => s.id === id ? { ...s, data: structuredClone(data), updatedAt: Date.now() } : s)); };
export const renameSaved = (id: string, name: string) => name.trim() && put(loadLib().map(s => s.id === id ? { ...s, name: name.trim() } : s));
export const removeSaved = (id: string) => put(loadLib().filter(s => s.id !== id));
export const getCurrentId = (): string => { try { const id = localStorage.getItem(CK) ?? ''; return loadLib().some(s => s.id === id) ? id : ''; } catch { return ''; } };
export const setCurrentId = (id: string) => { try { if (id) localStorage.setItem(CK, id); else localStorage.removeItem(CK); } catch { /* ignore */ } };
