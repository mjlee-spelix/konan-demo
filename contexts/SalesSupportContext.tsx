'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { User, UserRole, UserPermissions, SystemConfig, Prospect, SavedSession } from '@/types/sales-support';
import {
  cancelSearch,
  createSessionApi,
  createUser,
  deleteSessionApi,
  deleteUserApi,
  findAluminumProspects,
  loadBootstrap,
  touchUserLogin,
  updateSessionApi,
  updateSystemConfigApi,
  updateUserApi,
} from '@/services/sales-support-api';

interface SalesSupportContextType {
  currentUser: User | null;
  allUsers: User[];
  systemConfig: SystemConfig;
  prospects: Prospect[];
  setProspects: React.Dispatch<React.SetStateAction<Prospect[]>>;
  isSearching: boolean;
  searchProgress: number;
  error: string | null;
  currentSearchInfo: { segment: string; location: string };
  selectedIds: Set<string>;
  savedSessions: SavedSession[];
  login: (user: User) => Promise<void>;
  register: (name: string, role: UserRole) => Promise<User>;
  logout: () => void;
  updateSystemConfig: (config: SystemConfig) => void;
  updateUser: (user: User) => void;
  deleteUser: (userId: string) => void;
  handleSearch: (segment: string, location: string, count: number) => Promise<void>;
  toggleSelect: (id: string) => void;
  clearSelection: () => void;
  saveSelected: () => void;
  saveSessionUpdates: (sessionId: string, prospects: Prospect[]) => void;
  deleteSession: (id: string) => void;
}

const SalesSupportContext = createContext<SalesSupportContextType | null>(null);

export function useSalesSupport() {
  const ctx = useContext(SalesSupportContext);
  if (!ctx) throw new Error('useSalesSupport must be used within SalesSupportProvider');
  return ctx;
}

export function SalesSupportProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, _setCurrentUser] = useState<User | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const saved = localStorage.getItem('currentUser');
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });
  const setCurrentUser = useCallback((user: User | null | ((prev: User | null) => User | null)) => {
    _setCurrentUser((prev) => {
      const next = typeof user === 'function' ? user(prev) : user;
      if (next) { localStorage.setItem('currentUser', JSON.stringify(next)); }
      else { localStorage.removeItem('currentUser'); }
      return next;
    });
  }, []);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [systemConfig, setSystemConfig] = useState<SystemConfig>({
    defaultSegment: '자동차 부품 (EV 배터리 케이스 등)',
    defaultLocation: '대한민국, 유럽, 북미',
  });
  const [prospects, _setProspects] = useState<Prospect[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem('cachedProspects');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const setProspects = useCallback((value: React.SetStateAction<Prospect[]>) => {
    _setProspects((prev) => {
      const next = typeof value === 'function' ? value(prev) : value;
      if (next.length > 0) {
        localStorage.setItem('cachedProspects', JSON.stringify(next));
      } else {
        localStorage.removeItem('cachedProspects');
      }
      return next;
    });
  }, []);
  const [isSearching, setIsSearching] = useState(false);
  const [searchProgress, setSearchProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [savedSessions, setSavedSessions] = useState<SavedSession[]>([]);
  const [currentSearchInfo, _setCurrentSearchInfo] = useState<{ segment: string; location: string }>(() => {
    if (typeof window === 'undefined') return { segment: '', location: '' };
    try {
      const saved = localStorage.getItem('cachedSearchInfo');
      return saved ? JSON.parse(saved) : { segment: '', location: '' };
    } catch { return { segment: '', location: '' }; }
  });
  const setCurrentSearchInfo = useCallback((info: { segment: string; location: string }) => {
    _setCurrentSearchInfo(info);
    if (info.segment || info.location) {
      localStorage.setItem('cachedSearchInfo', JSON.stringify(info));
    } else {
      localStorage.removeItem('cachedSearchInfo');
    }
  }, []);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let isMounted = true;
    loadBootstrap()
      .then(({ users, systemConfig: config, savedSessions: sessions }) => {
        if (!isMounted) return;
        console.log(`[bootstrap] OK: ${users.length} users, ${sessions.length} sessions`);
        setAllUsers(users);
        setSystemConfig(config);
        setSavedSessions(sessions);
      })
      .catch((e) => {
        console.error('[bootstrap] FAILED:', e);
      })
      .finally(() => {
        if (isMounted) setHydrated(true);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const isSearchingRef = useRef(false);
  useEffect(() => {
    isSearchingRef.current = isSearching;
  }, [isSearching]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isSearchingRef.current) {
        e.preventDefault();
        e.returnValue = '검색이 진행 중입니다. 페이지를 떠나면 결과가 사라집니다.';
        return e.returnValue;
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (isSearching) {
      setSearchProgress(0);
      interval = setInterval(() => {
        setSearchProgress((prev) => {
          const increment = Math.random() * 10;
          if (prev + increment >= 100) return 99;
          return prev + increment;
        });
      }, 700);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isSearching]);

  const login = useCallback(async (user: User) => {
    try {
      const updatedUser = await touchUserLogin(user.id);
      setCurrentUser(updatedUser);
      setAllUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
    } catch (e) {
      console.error('[login] failed:', e);
      setCurrentUser(user);
    }
  }, []);

  const register = useCallback(async (name: string, role: UserRole): Promise<User> => {
    const user = await createUser(name.trim(), role);
    if (!user || !user.name) {
      throw new Error('사용자 생성에 실패했습니다. 서버 응답이 올바르지 않습니다.');
    }
    setAllUsers((prev) => [...prev, user]);
    return user;
  }, []);

  const logout = useCallback(() => {
    cancelSearch();
    setCurrentUser(null);
    setProspects([]);
    setSelectedIds(new Set());
    setIsSearching(false);
    setError(null);
  }, []);

  const updateSystemConfig = useCallback((config: SystemConfig) => {
    setSystemConfig(config);
    updateSystemConfigApi(config).catch((e) => {
      console.error('[updateSystemConfig] failed:', e);
      alert('시스템 설정 저장 중 오류가 발생했습니다.');
    });
  }, []);

  const updateUser = useCallback((updatedUser: User) => {
    setAllUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
    setCurrentUser((prev) => (prev?.id === updatedUser.id ? updatedUser : prev));
    updateUserApi(updatedUser).catch((e) => {
      console.error('[updateUser] failed:', e);
      alert('사용자 업데이트 중 오류가 발생했습니다.');
    });
  }, []);

  const deleteUser = useCallback(
    (userId: string) => {
      if (userId === currentUser?.id) {
        alert('본인 계정은 삭제할 수 없습니다.');
        return;
      }
      if (window.confirm('이 사용자를 시스템에서 완전히 삭제하시겠습니까?')) {
        setAllUsers((prev) => prev.filter((u) => u.id !== userId));
        setSavedSessions((prev) => prev.filter((s) => s.userId !== userId));
        deleteUserApi(userId).catch((e) => {
          console.error('[deleteUser] failed:', e);
          alert('사용자 삭제 중 오류가 발생했습니다.');
        });
      }
    },
    [currentUser]
  );

  const handleSearch = useCallback(
    async (segment: string, location: string, count: number) => {
      if (!currentUser?.permissions.canSearch) {
        alert('잠재 고객 발굴 권한이 없습니다. 관리자에게 문의하세요.');
        return;
      }
      setIsSearching(true);
      setCurrentSearchInfo({ segment, location });
      setError(null);
      setSelectedIds(new Set());
      try {
        const results = await findAluminumProspects(segment, location, count);
        setProspects(results);
      } catch (err: any) {
        const msg = err?.message || '알 수 없는 오류';
        console.error('[handleSearch] 에러:', msg);
        setError(`분석 중 오류: ${msg}`);
      } finally {
        setIsSearching(false);
        setSearchProgress(100);
      }
    },
    [currentUser]
  );

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const clearSelection = useCallback(() => setSelectedIds(new Set()), []);

  const saveSelected = useCallback(() => {
    if (!currentUser?.permissions.canSave) {
      alert('DB 저장 권한이 없습니다.');
      return;
    }
    if (selectedIds.size === 0 || !currentUser) return;

    const selectedProspects = prospects.filter((p) => selectedIds.has(p.id));
    const newSession: SavedSession = {
      id: `session-${Date.now()}`,
      userId: currentUser.id,
      timestamp: new Date().toISOString(),
      segment: currentSearchInfo.segment || '임시 캠페인',
      location: currentSearchInfo.location || '전체 지역',
      prospects: selectedProspects,
    };

    setSavedSessions((prev) => [newSession, ...prev]);
    setSelectedIds(new Set());

    createSessionApi(newSession)
      .then((saved) => {
        setSavedSessions((prev) => [saved, ...prev.filter((s) => s.id !== saved.id)]);
      })
      .catch((e) => {
        console.error('[saveSelected] failed:', e);
        alert('DB 저장에 실패했습니다.');
      });
  }, [currentUser, selectedIds, prospects, currentSearchInfo]);

  const saveSessionUpdates = useCallback((sessionId: string, updatedProspects: Prospect[]) => {
    setSavedSessions((prev) => prev.map((s) => (s.id === sessionId ? { ...s, prospects: updatedProspects } : s)));
    updateSessionApi(sessionId, updatedProspects).catch((e) => {
      console.error('[saveSessionUpdates] failed:', e);
      alert('캠페인 업데이트에 실패했습니다.');
    });
  }, []);

  const deleteSession = useCallback(
    (id: string) => {
      if (!currentUser?.permissions.canManageHistory) {
        alert('캠페인 이력 삭제 권한이 없습니다.');
        return;
      }
      if (window.confirm('이 이력을 삭제하시겠습니까?')) {
        setSavedSessions((prev) => prev.filter((s) => s.id !== id));
        deleteSessionApi(id).catch((e) => {
          console.error('[deleteSession] failed:', e);
          alert('캠페인 삭제에 실패했습니다.');
        });
      }
    },
    [currentUser]
  );

  if (!hydrated) return null;

  return (
    <SalesSupportContext.Provider
      value={{
        currentUser,
        allUsers,
        systemConfig,
        prospects,
        setProspects,
        isSearching,
        searchProgress,
        error,
        currentSearchInfo,
        selectedIds,
        savedSessions,
        login,
        register,
        logout,
        updateSystemConfig,
        updateUser,
        deleteUser,
        handleSearch,
        toggleSelect,
        clearSelection,
        saveSelected,
        saveSessionUpdates,
        deleteSession,
      }}
    >
      {children}
    </SalesSupportContext.Provider>
  );
}
