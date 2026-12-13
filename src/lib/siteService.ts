import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_AGENTS,
  DEFAULT_BANNERS,
  DEFAULT_LINKS,
  DEFAULT_SETTINGS,
  PRIMARY_ADMIN_EMAIL,
} from '../data/defaults';
import type {
  AdminDashboardData,
  Agent,
  Banner,
  Complaint,
  ComplaintStatus,
  PublicSiteData,
  Quiz,
  QuizEntry,
  QuizOptionKey,
  SiteLink,
  SiteSettings,
} from '../types/site';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

function formatTimestamp(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`;
}

export async function checkIsAdmin(uid: string | undefined, email: string | null | undefined, emailVerified: boolean | undefined): Promise<boolean> {
  if (!uid || !emailVerified) return false;
  if (email?.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase()) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function fetchPublicSiteData(): Promise<PublicSiteData> {
  try {
    const settingsSnap = await getDoc(doc(db, 'siteSettings', 'main'));
    const hasRemoteSettings = settingsSnap.exists();

    if (!hasRemoteSettings) {
      return {
        settings: DEFAULT_SETTINGS,
        agents: DEFAULT_AGENTS,
        banners: DEFAULT_BANNERS,
        links: DEFAULT_LINKS,
        quizzes: [],
      };
    }

    const rawSettings = settingsSnap.data() as Partial<SiteSettings>;
    const settings: SiteSettings = {
      ...DEFAULT_SETTINGS,
      ...rawSettings,
      updated_at: formatTimestamp(rawSettings.updated_at),
    };

    const [agentsSnap, bannersSnap, linksSnap, quizzesSnap] = await Promise.all([
      getDocs(query(collection(db, 'agents'), where('is_active', '==', true), limit(200))),
      getDocs(query(collection(db, 'banners'), where('is_active', '==', true), limit(50))),
      getDocs(query(collection(db, 'links'), where('is_active', '==', true), limit(100))),
      getDocs(query(collection(db, 'quizzes'), where('is_active', '==', true), limit(50))),
    ]);

    const agents: Agent[] = agentsSnap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          agent_code: String(data.agent_code ?? ''),
          name: String(data.name ?? ''),
          category: data.category ?? 'master',
          role_label: String(data.role_label ?? ''),
          avatar_url: data.avatar_url ?? null,
          whatsapp_number: String(data.whatsapp_number ?? ''),
          phone_display: String(data.phone_display ?? ''),
          complaint_whatsapp: data.complaint_whatsapp ?? null,
          imo_number: data.imo_number ?? null,
          telegram_number: data.telegram_number ?? null,
          is_active: Boolean(data.is_active),
          sort_order: Number(data.sort_order ?? 0),
          created_at: formatTimestamp(data.created_at),
        } as Agent;
      })
      .sort((a, b) => a.sort_order - b.sort_order);

    const banners: Banner[] = bannersSnap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          image_url: String(data.image_url ?? ''),
          title: String(data.title ?? ''),
          link_url: String(data.link_url ?? ''),
          sort_order: Number(data.sort_order ?? 0),
          is_active: Boolean(data.is_active),
          created_at: formatTimestamp(data.created_at),
        } as Banner;
      })
      .sort((a, b) => a.sort_order - b.sort_order);

    const links: SiteLink[] = linksSnap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          link_group: data.link_group ?? 'social',
          label: String(data.label ?? ''),
          url: String(data.url ?? ''),
          platform: data.platform ?? 'website',
          sort_order: Number(data.sort_order ?? 0),
          is_active: Boolean(data.is_active),
          created_at: formatTimestamp(data.created_at),
        } as SiteLink;
      })
      .sort((a, b) => a.sort_order - b.sort_order);

    const quizzes: Quiz[] = quizzesSnap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title ?? ''),
          prize_text: String(data.prize_text ?? ''),
          question: String(data.question ?? ''),
          option_a: String(data.option_a ?? ''),
          option_b: String(data.option_b ?? ''),
          option_c: String(data.option_c ?? ''),
          option_d: String(data.option_d ?? ''),
          correct_option: data.correct_option ?? 'a',
          is_active: Boolean(data.is_active),
          created_at: formatTimestamp(data.created_at),
        } as Quiz;
      })
      .sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''));

    return { settings, agents, banners, links, quizzes };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'siteSettings/main');
  }
}

export async function ensureInitialSeedByAdmin(): Promise<void> {
  const settingsRef = doc(db, 'siteSettings', 'main');
  const existing = await getDoc(settingsRef);
  if (existing.exists()) return;

  const batch = writeBatch(db);
  const { updated_at: _unused, ...cleanSettings } = DEFAULT_SETTINGS;
  batch.set(settingsRef, {
    ...cleanSettings,
    logo_url: cleanSettings.logo_url ?? null,
    hero_banner_url: cleanSettings.hero_banner_url ?? null,
    updated_at: serverTimestamp(),
  });

  for (const agent of DEFAULT_AGENTS) {
    const { id, created_at: _c, ...rest } = agent;
    batch.set(doc(db, 'agents', id), {
      ...rest,
      created_at: serverTimestamp(),
    });
  }

  for (const banner of DEFAULT_BANNERS) {
    const { id, created_at: _c, ...rest } = banner;
    batch.set(doc(db, 'banners', id), {
      ...rest,
      created_at: serverTimestamp(),
    });
  }

  for (const link of DEFAULT_LINKS) {
    const { id, created_at: _c, ...rest } = link;
    batch.set(doc(db, 'links', id), {
      ...rest,
      created_at: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteSettings/main');
  }
}

export async function fetchAdminDashboardData(): Promise<AdminDashboardData> {
  const user = auth.currentUser;
  const isAdmin = await checkIsAdmin(user?.uid, user?.email, user?.emailVerified);

  if (!isAdmin) {
    return {
      isAdmin: false,
      email: user?.email ?? null,
      settings: DEFAULT_SETTINGS,
      agents: [],
      banners: [],
      links: [],
      quizzes: [],
      complaints: [],
      quizEntries: [],
    };
  }

  await ensureInitialSeedByAdmin();

  try {
    const [settingsSnap, agentsSnap, bannersSnap, linksSnap, quizzesSnap, complaintsSnap, entriesSnap] =
      await Promise.all([
        getDoc(doc(db, 'siteSettings', 'main')),
        getDocs(query(collection(db, 'agents'), limit(300))),
        getDocs(query(collection(db, 'banners'), limit(100))),
        getDocs(query(collection(db, 'links'), limit(200))),
        getDocs(query(collection(db, 'quizzes'), limit(100))),
        getDocs(query(collection(db, 'complaints'), orderBy('created_at', 'desc'), limit(200))),
        getDocs(query(collection(db, 'quizEntries'), orderBy('created_at', 'desc'), limit(300))),
      ]);

    const rawSettings = (settingsSnap.data() ?? {}) as Partial<SiteSettings>;
    const settings: SiteSettings = {
      ...DEFAULT_SETTINGS,
      ...rawSettings,
      updated_at: formatTimestamp(rawSettings.updated_at),
    };

    const agents: Agent[] = agentsSnap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          agent_code: String(data.agent_code ?? ''),
          name: String(data.name ?? ''),
          category: data.category ?? 'master',
          role_label: String(data.role_label ?? ''),
          avatar_url: data.avatar_url ?? null,
          whatsapp_number: String(data.whatsapp_number ?? ''),
          phone_display: String(data.phone_display ?? ''),
          complaint_whatsapp: data.complaint_whatsapp ?? null,
          imo_number: data.imo_number ?? null,
          telegram_number: data.telegram_number ?? null,
          is_active: Boolean(data.is_active),
          sort_order: Number(data.sort_order ?? 0),
          created_at: formatTimestamp(data.created_at),
        } as Agent;
      })
      .sort((a, b) => a.sort_order - b.sort_order);

    const banners: Banner[] = bannersSnap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          image_url: String(data.image_url ?? ''),
          title: String(data.title ?? ''),
          link_url: String(data.link_url ?? ''),
          sort_order: Number(data.sort_order ?? 0),
          is_active: Boolean(data.is_active),
          created_at: formatTimestamp(data.created_at),
        } as Banner;
      })
      .sort((a, b) => a.sort_order - b.sort_order);

    const links: SiteLink[] = linksSnap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          link_group: data.link_group ?? 'social',
          label: String(data.label ?? ''),
          url: String(data.url ?? ''),
          platform: data.platform ?? 'website',
          sort_order: Number(data.sort_order ?? 0),
          is_active: Boolean(data.is_active),
          created_at: formatTimestamp(data.created_at),
        } as SiteLink;
      })
      .sort((a, b) => a.sort_order - b.sort_order);

    const quizzes: Quiz[] = quizzesSnap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title ?? ''),
          prize_text: String(data.prize_text ?? ''),
          question: String(data.question ?? ''),
          option_a: String(data.option_a ?? ''),
          option_b: String(data.option_b ?? ''),
          option_c: String(data.option_c ?? ''),
          option_d: String(data.option_d ?? ''),
          correct_option: data.correct_option ?? 'a',
          is_active: Boolean(data.is_active),
          created_at: formatTimestamp(data.created_at),
        } as Quiz;
      })
      .sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''));

    const complaints: Complaint[] = complaintsSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        reporter_name: String(data.reporter_name ?? ''),
        reporter_phone: String(data.reporter_phone ?? ''),
        agent_code: data.agent_code ?? null,
        message: String(data.message ?? ''),
        status: data.status === 'resolved' ? 'resolved' : 'pending',
        created_at: formatTimestamp(data.created_at),
      };
    });

    const quizEntries: QuizEntry[] = entriesSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        quiz_id: String(data.quiz_id ?? ''),
        participant_name: String(data.participant_name ?? ''),
        participant_phone: String(data.participant_phone ?? ''),
        selected_option: data.selected_option ?? 'a',
        is_correct: Boolean(data.is_correct),
        created_at: formatTimestamp(data.created_at),
      };
    });

    return {
      isAdmin: true,
      email: user?.email ?? null,
      settings,
      agents,
      banners,
      links,
      quizzes,
      complaints,
      quizEntries,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin-dashboard');
  }
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  const payload = {
    brand_name: settings.brand_name.trim().slice(0, 80),
    logo_url: settings.logo_url ? settings.logo_url.trim().slice(0, 250000) : null,
    hero_banner_url: settings.hero_banner_url ? settings.hero_banner_url.trim().slice(0, 250000) : null,
    theme_preset: settings.theme_preset,
    admin_label: settings.admin_label.trim().slice(0, 100),
    ticker_text: settings.ticker_text.trim().slice(0, 400),
    hero_title: settings.hero_title.trim().slice(0, 160),
    hero_subtitle: settings.hero_subtitle.trim().slice(0, 500),
    search_placeholder: settings.search_placeholder.trim().slice(0, 80),
    tab_master_label: settings.tab_master_label.trim().slice(0, 60),
    tab_super_label: settings.tab_super_label.trim().slice(0, 60),
    tab_admin_label: settings.tab_admin_label.trim().slice(0, 60),
    customer_service_title: settings.customer_service_title.trim().slice(0, 100),
    customer_service_body: settings.customer_service_body.trim().slice(0, 1000),
    customer_service_btn_text: settings.customer_service_btn_text.trim().slice(0, 80),
    customer_service_btn_url: settings.customer_service_btn_url.trim().slice(0, 500),
    complaint_title: settings.complaint_title.trim().slice(0, 100),
    complaint_body: settings.complaint_body.trim().slice(0, 1000),
    complaint_btn_text: settings.complaint_btn_text.trim().slice(0, 80),
    complaint_btn_url: settings.complaint_btn_url.trim().slice(0, 500),
    social_heading: settings.social_heading.trim().slice(0, 300),
    social_subheading: settings.social_subheading.trim().slice(0, 300),
    social_body: settings.social_body.trim().slice(0, 1000),
    footer_links_heading: settings.footer_links_heading.trim().slice(0, 200),
    footer_safety_note: (settings.footer_safety_note ?? '').trim().slice(0, 500),
    floating_whatsapp_number: (settings.floating_whatsapp_number ?? '').trim().slice(0, 40),
    floating_whatsapp_message: (settings.floating_whatsapp_message ?? '').trim().slice(0, 300),
    updated_at: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'siteSettings', 'main'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteSettings/main');
  }
}

export async function upsertAgent(input: Omit<Agent, 'id' | 'created_at'> & { id?: string }): Promise<void> {
  const id = input.id || generateId('agent');
  const docRef = doc(db, 'agents', id);
  const fields = {
    agent_code: input.agent_code.trim().slice(0, 30),
    name: input.name.trim().slice(0, 100),
    category: input.category,
    role_label: input.role_label.trim().slice(0, 60),
    avatar_url: input.avatar_url ? input.avatar_url.trim().slice(0, 250000) : null,
    whatsapp_number: input.whatsapp_number.trim().slice(0, 40),
    phone_display: input.phone_display.trim().slice(0, 50),
    complaint_whatsapp: input.complaint_whatsapp ? input.complaint_whatsapp.trim().slice(0, 40) : null,
    imo_number: input.imo_number ? input.imo_number.trim().slice(0, 40) : null,
    telegram_number: input.telegram_number ? input.telegram_number.trim().slice(0, 60) : null,
    is_active: Boolean(input.is_active),
    sort_order: Number(input.sort_order) || 0,
  };

  try {
    if (input.id) {
      await updateDoc(docRef, fields);
    } else {
      await setDoc(docRef, { ...fields, created_at: serverTimestamp() });
    }
  } catch (error) {
    handleFirestoreError(error, input.id ? OperationType.UPDATE : OperationType.CREATE, `agents/${id}`);
  }
}

export async function deleteAgent(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'agents', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `agents/${id}`);
  }
}

export async function upsertBanner(input: Omit<Banner, 'id' | 'created_at'> & { id?: string }): Promise<void> {
  const id = input.id || generateId('banner');
  const docRef = doc(db, 'banners', id);
  const fields = {
    image_url: input.image_url.trim().slice(0, 250000),
    title: input.title.trim().slice(0, 160),
    link_url: input.link_url.trim().slice(0, 500),
    sort_order: Number(input.sort_order) || 0,
    is_active: Boolean(input.is_active),
  };

  try {
    if (input.id) {
      await updateDoc(docRef, fields);
    } else {
      await setDoc(docRef, { ...fields, created_at: serverTimestamp() });
    }
  } catch (error) {
    handleFirestoreError(error, input.id ? OperationType.UPDATE : OperationType.CREATE, `banners/${id}`);
  }
}

export async function deleteBanner(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'banners', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `banners/${id}`);
  }
}

export async function upsertSiteLink(input: Omit<SiteLink, 'id' | 'created_at'> & { id?: string }): Promise<void> {
  const id = input.id || generateId('link');
  const docRef = doc(db, 'links', id);
  const fields = {
    link_group: input.link_group,
    label: input.label.trim().slice(0, 100),
    url: input.url.trim().slice(0, 500),
    platform: input.platform,
    sort_order: Number(input.sort_order) || 0,
    is_active: Boolean(input.is_active),
  };

  try {
    if (input.id) {
      await updateDoc(docRef, fields);
    } else {
      await setDoc(docRef, { ...fields, created_at: serverTimestamp() });
    }
  } catch (error) {
    handleFirestoreError(error, input.id ? OperationType.UPDATE : OperationType.CREATE, `links/${id}`);
  }
}

export async function deleteSiteLink(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'links', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `links/${id}`);
  }
}

export async function upsertQuiz(input: Omit<Quiz, 'id' | 'created_at'> & { id?: string }): Promise<void> {
  const id = input.id || generateId('quiz');
  const docRef = doc(db, 'quizzes', id);
  const fields = {
    title: input.title.trim().slice(0, 150),
    prize_text: input.prize_text.trim().slice(0, 150),
    question: input.question.trim().slice(0, 400),
    option_a: input.option_a.trim().slice(0, 150),
    option_b: input.option_b.trim().slice(0, 150),
    option_c: input.option_c.trim().slice(0, 150),
    option_d: input.option_d.trim().slice(0, 150),
    correct_option: input.correct_option,
    is_active: Boolean(input.is_active),
  };

  try {
    if (input.id) {
      await updateDoc(docRef, fields);
    } else {
      await setDoc(docRef, { ...fields, created_at: serverTimestamp() });
    }
  } catch (error) {
    handleFirestoreError(error, input.id ? OperationType.UPDATE : OperationType.CREATE, `quizzes/${id}`);
  }
}

export async function deleteQuiz(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'quizzes', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `quizzes/${id}`);
  }
}

export async function submitQuizEntry(input: {
  quiz: Quiz;
  participant_name: string;
  participant_phone: string;
  selected_option: QuizOptionKey;
}): Promise<{ isCorrect: boolean }> {
  const id = generateId('entry');
  const isCorrect = input.quiz.correct_option === input.selected_option;
  try {
    await setDoc(doc(db, 'quizEntries', id), {
      quiz_id: input.quiz.id,
      participant_name: input.participant_name.trim().slice(0, 100),
      participant_phone: input.participant_phone.trim().slice(0, 40),
      selected_option: input.selected_option,
      is_correct: isCorrect,
      created_at: serverTimestamp(),
    });
    return { isCorrect };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `quizEntries/${id}`);
  }
}

export async function deleteQuizEntry(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'quizEntries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `quizEntries/${id}`);
  }
}

export async function submitComplaint(input: {
  reporter_name: string;
  reporter_phone: string;
  agent_code?: string;
  message: string;
}): Promise<void> {
  const id = generateId('comp');
  try {
    await setDoc(doc(db, 'complaints', id), {
      reporter_name: input.reporter_name.trim().slice(0, 100),
      reporter_phone: input.reporter_phone.trim().slice(0, 40),
      agent_code: input.agent_code?.trim() ? input.agent_code.trim().slice(0, 30) : null,
      message: input.message.trim().slice(0, 2000),
      status: 'pending',
      created_at: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `complaints/${id}`);
  }
}

export async function updateComplaintStatus(id: string, status: ComplaintStatus): Promise<void> {
  try {
    await updateDoc(doc(db, 'complaints', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `complaints/${id}`);
  }
}

export async function deleteComplaint(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'complaints', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `complaints/${id}`);
  }
}
