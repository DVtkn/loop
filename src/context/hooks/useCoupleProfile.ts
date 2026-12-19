import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import {
  UserAccount,
  PartnerId,
  CoupleProfile,
} from '../../types.ts';
import {
  initialCoupleProfile,
  initialPulseHistory,
  initialChallenges,
  initialTests,
  initialMoodHistory,
  createFreshCoupleProfile,
  getFreshTests,
  getFreshChallenges,
} from '../../data/questionBank.ts';
import { safeGetStorage, safeSetStorage, getUserStorageKey } from '../../utils/safeStorage.ts';
import { getPartnerStatusDetails } from '../../components/dashboard/PartnerStatusCard.tsx';

interface UseCoupleProfileParams {
  currentUser: UserAccount | null;
  accountsDb: Record<string, UserAccount & { password?: string }>;
  setIsOnboarded: (val: boolean) => void;
  triggerConfetti: () => void;
  setTests: (tests: any) => void;
  setChallenges: (challenges: any) => void;
  setPulseHistory: (pulse: any) => void;
  setDateInvites: (invites: any) => void;
  setWishlist: (wishlist: any) => void;
  setSmallCravings: (cravings: any) => void;
  setQuestionAnswer: (ans: string | null) => void;
  setMoodHistory: (mood: any) => void;
}

export function useCoupleProfile({
  currentUser,
  accountsDb,
  setIsOnboarded,
  triggerConfetti,
  setTests,
  setChallenges,
  setPulseHistory,
  setDateInvites,
  setWishlist,
  setSmallCravings,
  setQuestionAnswer,
  setMoodHistory,
}: UseCoupleProfileParams) {
  const profileStorageKey = getUserStorageKey('together_couple_profile', currentUser?.login);
  const loadedKeyRef = useRef<string>(profileStorageKey);

  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);

  const [coupleProfile, setCoupleProfile] = useState<CoupleProfile>(() => {
    return safeGetStorage(profileStorageKey, initialCoupleProfile);
  });

  useEffect(() => {
    if (loadedKeyRef.current !== profileStorageKey) {
      loadedKeyRef.current = profileStorageKey;
      if (!currentUser?.login) {
        setCoupleProfile(initialCoupleProfile);
      } else {
        setCoupleProfile(safeGetStorage(profileStorageKey, initialCoupleProfile));
      }
      return;
    }
    safeSetStorage(profileStorageKey, coupleProfile);
  }, [coupleProfile, profileStorageKey, currentUser?.login]);

  // Determine current partner ID deterministically so BOTH partners agree on partner1 vs partner2
  const currentPartnerId = useMemo<PartnerId>(() => {
    if (!currentUser) return 'partner1';
    const myLogin = currentUser.login?.toLowerCase().trim().replace(/^@/, '') || '';
    const partnerLogin = currentUser.partnerLogin?.toLowerCase().trim().replace(/^@/, '') || '';
    if (myLogin && partnerLogin) {
      const sorted = [myLogin, partnerLogin].sort();
      return sorted[0] === myLogin ? 'partner1' : 'partner2';
    }
    const p2Login = coupleProfile?.partner2?.login?.toLowerCase().trim().replace(/^@/, '');
    if (p2Login && myLogin === p2Login) return 'partner2';
    return 'partner1';
  }, [currentUser, coupleProfile]);

  const otherPartner = useMemo(() => {
    return currentPartnerId === 'partner1' ? coupleProfile?.partner2 : coupleProfile?.partner1;
  }, [currentPartnerId, coupleProfile]);

  const partnerStatusDetails = useMemo(() => {
    const isPaired = !!currentUser?.partnerLogin;
    const safeOther = otherPartner || {
      id: currentPartnerId === 'partner1' ? 'partner2' : 'partner1',
      name: isPaired ? (currentUser?.partnerLogin || 'Партнёр') : 'Партнёр не подключён',
      avatar: 'heart',
      login: currentUser?.partnerLogin || '',
      gender: 'unknown' as any,
      lastActiveAt: new Date().toISOString(),
    };
    const partnerName =
      safeOther.name && safeOther.name !== 'Партнёр не подключён' && safeOther.name !== 'Партнёр 1' && safeOther.name !== 'Партнёр 2'
        ? safeOther.name
        : currentUser?.partnerLogin || safeOther.login || (isPaired ? 'Партнёр' : 'Партнёр не подключён');

    return getPartnerStatusDetails({
      name: partnerName,
      lastActiveAt: safeOther.lastActiveAt,
      gender: safeOther.gender,
      login: safeOther.login,
    });
  }, [otherPartner, currentPartnerId, currentUser]);

  const isPartnerOnline = partnerStatusDetails.isOnline;

  const setCurrentPartnerId = useCallback((_id: PartnerId) => {
    // No-op in real backend mode
  }, []);

  // Synchronization with currentUser in accountsDb (deterministic partner1/partner2 slots)
  useEffect(() => {
    if (!currentUser || isDemoMode) return;
    const cleanLogin = currentUser.login.toLowerCase().trim().replace(/^@/, '');
    const userInDb = accountsDb[cleanLogin];
    if (!userInDb) return;

    const partnerLogin = (userInDb.partnerLogin || currentUser.partnerLogin || '').toLowerCase().trim().replace(/^@/, '');
    const partnerInDb = partnerLogin ? accountsDb[partnerLogin] : null;
    const mySlot: PartnerId = partnerLogin && [cleanLogin, partnerLogin].sort()[1] === cleanLogin ? 'partner2' : 'partner1';

    const buildMe = (prevSlot: CoupleProfile['partner1'], slotId: PartnerId) => ({
      ...prevSlot,
      id: slotId,
      name: userInDb.name || currentUser.name,
      login: userInDb.login || currentUser.login,
      gender: userInDb.gender || currentUser.gender,
      avatar: userInDb.avatarEmoji || currentUser.avatarEmoji || 'sparkles',
      loveLanguage: userInDb.loveLanguage || currentUser.loveLanguage || prevSlot.loveLanguage || 'Пройдите тест',
      attachmentStyle: userInDb.attachmentStyle || currentUser.attachmentStyle || prevSlot.attachmentStyle || 'Пройдите тест',
      currentMood: userInDb.currentMood || currentUser.currentMood || prevSlot.currentMood,
      lastActiveAt: userInDb.lastActiveAt || currentUser.lastActiveAt,
    });

    const buildOther = (prevSlot: CoupleProfile['partner2'], slotId: PartnerId) => {
      const prevBelongsToMe =
        (prevSlot?.login || '').toLowerCase().trim().replace(/^@/, '') === cleanLogin;
      const safePrev = prevBelongsToMe ? ({} as Partial<CoupleProfile['partner2']>) : prevSlot;
      return partnerInDb
        ? {
            ...safePrev,
            id: slotId,
            name: partnerInDb.name,
            login: partnerInDb.login,
            gender: partnerInDb.gender,
            avatar: partnerInDb.avatarEmoji || 'sparkles',
            email: safePrev.email || '',
            loveLanguage: partnerInDb.loveLanguage || safePrev.loveLanguage || 'Пройдите тест',
            attachmentStyle: partnerInDb.attachmentStyle || safePrev.attachmentStyle || 'Пройдите тест',
            currentMood: partnerInDb.currentMood || safePrev.currentMood,
            lastActiveAt: partnerInDb.lastActiveAt,
          }
        : partnerLogin
        ? {
            ...safePrev,
            id: slotId,
            name:
              (safePrev.login || '').toLowerCase() === partnerLogin &&
              safePrev.name &&
              safePrev.name !== currentUser.name
                ? safePrev.name
                : partnerLogin,
            login: partnerLogin,
            email: safePrev.email || '',
            gender: safePrev.gender,
            avatar: safePrev.avatar || 'sparkles',
            loveLanguage: safePrev.loveLanguage || 'Пройдите тест',
            attachmentStyle: safePrev.attachmentStyle || 'Пройдите тест',
          }
        : {
            id: slotId,
            name: 'Партнёр',
            login: '',
            email: '',
            avatar: 'user',
            loveLanguage: 'Ожидание',
            attachmentStyle: 'Ожидание',
          };
    };

    setCoupleProfile((prev) => ({
      ...prev,
      status: partnerLogin ? 'ACTIVE' : 'PENDING',
      startDate: userInDb.startDate || currentUser.startDate || prev.startDate,
      city: userInDb.city || currentUser.city || prev.city,
      partner1: mySlot === 'partner1' ? buildMe(prev.partner1, 'partner1') : buildOther(prev.partner1, 'partner1'),
      partner2: mySlot === 'partner2' ? buildMe(prev.partner2, 'partner2') : buildOther(prev.partner2, 'partner2'),
    }));
  }, [currentUser, accountsDb, isDemoMode]);

  const updateCoupleProfile = useCallback((updates: Partial<CoupleProfile>) => {
    setCoupleProfile((prev) => ({ ...prev, ...updates }));
  }, []);

  const getDaysTogether = useCallback(() => {
    try {
      const start = new Date(coupleProfile.startDate);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - start.getTime());
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    } catch {
      return 482;
    }
  }, [coupleProfile.startDate]);

  const getFormattedTimeTogether = useCallback(() => {
    try {
      const start = new Date(coupleProfile.startDate);
      const now = new Date();
      if (now < start) return '0 дней';

      let years = now.getFullYear() - start.getFullYear();
      let months = now.getMonth() - start.getMonth();
      let days = now.getDate() - start.getDate();

      if (days < 0) {
        months -= 1;
        const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        days += prevMonth.getDate();
      }
      if (months < 0) {
        years -= 1;
        months += 12;
      }

      const pluralize = (n: number, forms: [string, string, string]) => {
        const m10 = n % 10;
        const m100 = n % 100;
        if (m10 === 1 && m100 !== 11) return forms[0];
        if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return forms[1];
        return forms[2];
      };

      const parts = [];
      if (years > 0) parts.push(years + ' ' + pluralize(years, ['год', 'года', 'лет']));
      if (months > 0) parts.push(months + ' ' + pluralize(months, ['месяц', 'месяца', 'месяцев']));
      if (days > 0 || parts.length === 0) parts.push(days + ' ' + pluralize(days, ['день', 'дня', 'дней']));

      return parts.join(' ');
    } catch {
      return getDaysTogether() + ' дней';
    }
  }, [coupleProfile.startDate, getDaysTogether]);

  const daysTogether = useMemo(() => getDaysTogether(), [getDaysTogether]);
  const formattedTimeTogether = useMemo(() => getFormattedTimeTogether(), [getFormattedTimeTogether]);

  const createNewCouple = useCallback(
    (partner1Name: string, partner2Name: string, startDate?: string, avatar1?: string, avatar2?: string) => {
      const p1 = partner1Name.trim() || 'Партнёр 1';
      const p2 = partner2Name.trim() || 'Партнёр 2';
      const date = startDate || new Date().toISOString().split('T')[0];

      const freshProfile = createFreshCoupleProfile(p1, p2, date);
      if (avatar1) freshProfile.partner1.avatar = avatar1;
      if (avatar2) freshProfile.partner2.avatar = avatar2;
      setIsDemoMode(false);
      setCoupleProfile(freshProfile);
      safeSetStorage(profileStorageKey, freshProfile);

      setTests(getFreshTests());
      setChallenges(getFreshChallenges());
      setPulseHistory([]);
      setDateInvites([]);
      setWishlist([]);
      setSmallCravings([]);
      setQuestionAnswer(null);

      setIsOnboarded(true);
      triggerConfetti();
    },
    [profileStorageKey, setDateInvites, setIsOnboarded, setQuestionAnswer, setSmallCravings, setWishlist, triggerConfetti, setTests, setChallenges, setPulseHistory]
  );

  const joinCoupleByCode = useCallback(
    (linkCode: string, myName: string) => {
      const trimmedName = myName.trim() || 'Партнёр 2';
      setIsDemoMode(false);
      setCoupleProfile((prev) => {
        const updated: CoupleProfile = {
          ...prev,
          linkCode: linkCode || prev.linkCode,
          partner2: {
            ...prev.partner2,
            name: trimmedName,
          },
        };
        safeSetStorage(profileStorageKey, updated);
        return updated;
      });

      setIsOnboarded(true);
      triggerConfetti();
    },
    [profileStorageKey, setIsOnboarded, triggerConfetti]
  );

  const loadDemoCouple = useCallback(() => {
    setIsDemoMode(true);
    setCoupleProfile(initialCoupleProfile);
    setPulseHistory(initialPulseHistory);
    setChallenges(initialChallenges);
    setTests(initialTests);
    setMoodHistory(initialMoodHistory);
    setIsOnboarded(true);
    triggerConfetti();
  }, [setIsOnboarded, triggerConfetti, setChallenges, setMoodHistory, setPulseHistory, setTests]);

  const exitDemoMode = useCallback(() => {
    setIsDemoMode(false);
    setCoupleProfile(safeGetStorage(profileStorageKey, initialCoupleProfile));
    setTests(getFreshTests());
    setChallenges(getFreshChallenges());
    setPulseHistory([]);
    setMoodHistory([]);
  }, [profileStorageKey, setChallenges, setMoodHistory, setPulseHistory, setTests]);

  const resetCoupleData = useCallback(() => {
    setIsOnboarded(false);
  }, [setIsOnboarded]);

  const updatePartnerNames = useCallback((p1Name: string, p2Name: string, startDate: string) => {
    setCoupleProfile((prev) => {
      const updated: CoupleProfile = {
        ...prev,
        startDate: startDate || prev.startDate,
        partner1: {
          ...prev.partner1,
          name: p1Name.trim() || prev.partner1.name,
        },
        partner2: {
          ...prev.partner2,
          name: p2Name.trim() || prev.partner2.name,
        },
      };
      safeSetStorage(profileStorageKey, updated);
      return updated;
    });
  }, [profileStorageKey]);

  return {
    coupleProfile,
    setCoupleProfile,
    currentPartnerId,
    setCurrentPartnerId,
    otherPartner,
    partnerStatusDetails,
    isPartnerOnline,
    updateCoupleProfile,
    getDaysTogether,
    getFormattedTimeTogether,
    daysTogether,
    formattedTimeTogether,
    createNewCouple,
    joinCoupleByCode,
    loadDemoCouple,
    isDemoMode,
    exitDemoMode,
    resetCoupleData,
    updatePartnerNames,
  };
}
