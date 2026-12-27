"use client";

import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';

const SUBJECTS = [
  'Análisis y diseño OO',
  'Arquitectura de redes',
  'Ética profesional',
  'Administración de proyectos',
  'Programación web I',
  'Ecuaciones diferenciales',
  'Contabilidad de costos',
  'Portafolio de aprendizaje II',
  'Desarrollo estudiantil IV',
];
const THREAD_COLORS = [
  '#58a9ff', '#ff5c77', '#ffbe55', '#3ddc97', '#c084fc',
  '#ff7a45', '#2dd4bf', '#f472b6', '#a3e635', '#e2e8f0',
];

const THREAD_FONTS = [
  { id: 'sans', label: 'Sans' },
  { id: 'mono', label: 'Mono' },
  { id: 'serif', label: 'Serif' },
  { id: 'retro', label: 'Retro' },
] as const;

const fontClass = (id?: string | null) => `br-font-${id || 'sans'}`;
type IconName =
    | 'calendar' | 'folder' | 'bell' | 'chat' | 'user' | 'plus' | 'search'
    | 'edit' | 'trash' | 'whatsapp' | 'check' | 'pin' | 'eye' | 'clock'
    | 'external' | 'send' | 'back' | 'close' | 'invite' | 'book' | 'alert';

function Icon({ name, size = 17, stroke = 2 }: { name: IconName; size?: number; stroke?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: stroke,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  switch (name) {
    case 'calendar':
      return <svg {...common}><rect x="3" y="4" width="18" height="17" rx="4"/><path d="M8 2v4M16 2v4M3 10h18"/></svg>;
    case 'folder':
      return <svg {...common}><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/></svg>;
    case 'bell':
      return <svg {...common}><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg>;
    case 'chat':
      return <svg {...common}><path d="M21 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8z"/></svg>;
    case 'user':
      return <svg {...common}><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>;
    case 'plus':
      return <svg {...common}><path d="M12 5v14M5 12h14"/></svg>;
    case 'search':
      return <svg {...common}><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>;
    case 'edit':
      return <svg {...common}><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>;
    case 'trash':
      return <svg {...common}><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>;
    case 'whatsapp':
      return <svg {...common}><path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-5.1A8.5 8.5 0 1 1 21 11.5z"/><path d="M9 9c.5 2.5 2.5 4.5 5 5"/></svg>;
    case 'check':
      return <svg {...common}><path d="m5 12 5 5L20 7"/></svg>;
    case 'pin':
      return <svg {...common}><path d="M12 17v5"/><path d="M9 10.8V4h6v6.8l2 3.2H7l2-3.2z"/></svg>;
    case 'eye':
      return <svg {...common}><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.5"/></svg>;
    case 'clock':
      return <svg {...common}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>;
    case 'external':
      return <svg {...common}><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/></svg>;
    case 'send':
      return <svg {...common}><path d="M22 2 11 13"/><path d="m22 2-7 20-4-9-9-4 20-7z"/></svg>;
    case 'back':
      return <svg {...common}><path d="M19 12H5M12 19l-7-7 7-7"/></svg>;
    case 'close':
      return <svg {...common}><path d="M18 6 6 18M6 6l12 12"/></svg>;
    case 'invite':
      return <svg {...common}><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M19 8v6M16 11h6"/></svg>;
    case 'book':
      return <svg {...common}><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z"/><path d="M4 19a2 2 0 0 1 2-2h13"/></svg>;
    case 'alert':
      return <svg {...common}><path d="M12 3 2 20h20L12 3z"/><path d="M12 9v5M12 17h.01"/></svg>;
  }
}

function LogoEye({ size = 36 }: { size?: number }) {
  return (
      <svg
          className="br-eye-svg br-logo-breathe"
          width={size}
          height={size}
          viewBox="0 0 512 512"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="BlueRoom"
      >
        <rect x="16" y="16" width="480" height="480" rx="116" fill="#0b1832" stroke="#294b82" strokeWidth="16" />
        <rect x="78" y="78" width="356" height="356" rx="74" fill="#102346" stroke="#58a9ff" strokeWidth="16" />
        <path d="M132 262 C 184 166, 328 166, 380 262 C 328 358, 184 358, 132 262 Z" fill="#020712" opacity="0.7" />
        <g className="br-eye-eye-group">
          <path d="M120 256 C 176 154, 336 154, 392 256 C 336 358, 176 358, 120 256 Z" fill="#060d1c" stroke="#f4f9ff" strokeWidth="22" strokeLinejoin="round" />
          <g className="br-eye-iris-group">
            <circle cx="256" cy="256" r="64" fill="#58a9ff" stroke="#f4f9ff" strokeWidth="10" />
            <rect x="242" y="212" width="28" height="88" rx="9" fill="#060d1c" />
            <circle cx="278" cy="224" r="11" fill="#f4f9ff" />
          </g>
        </g>
      </svg>
  );
}

export default function Home() {
  const [session, setSession] = useState<any>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [activeTab, setActiveTab] = useState<'agenda' | 'recursos' | 'avisos' | 'chat' | 'perfil'>('agenda');
  const [spaces, setSpaces] = useState<any[]>([]);
  const [activeSpaceId, setActiveSpaceId] = useState<string | null>(null);
  const [spaceName, setSpaceName] = useState('');
  const [isSavingSpace, setIsSavingSpace] = useState(false);

  const [todayStr, setTodayStr] = useState('');
  const [tomorrowStr, setTomorrowStr] = useState('');

  // Tareas / Agenda
  const [tasks, setTasks] = useState<any[]>([]);
  const [taskSearch, setTaskSearch] = useState('');
  const [editingTask, setEditingTask] = useState<any>(null);

  // Recursos
  const [resources, setResources] = useState<any[]>([]);
  const [resFilter, setResFilter] = useState<string>('Todas');
  const [isResModalOpen, setIsResModalOpen] = useState(false);
  const [newResTitle, setNewResTitle] = useState('');
  const [newResSubject, setNewResSubject] = useState(SUBJECTS[0]);
  const [newResKind, setNewResKind] = useState<'pdf' | 'repo' | 'drive' | 'link'>('pdf');
  const [newResUrl, setNewResUrl] = useState('');
  const [newResNote, setNewResNote] = useState('');

  // Avisos
  const [notices, setNotices] = useState<any[]>([]);
  const [editingNotice, setEditingNotice] = useState<any>(null);

  // Chat
  const [threads, setThreads] = useState<any[]>([]);
  const [activeThread, setActiveThread] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Invitaciones
  const [pendingInvites, setPendingInvites] = useState<any[]>([]);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');

  // Modales
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isThreadModalOpen, setIsThreadModalOpen] = useState(false);
  const [isNoticeModalOpen, setIsNoticeModalOpen] = useState(false);

  // Formularios tarea
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskKind, setNewTaskKind] = useState<'tarea' | 'proyecto' | 'examen'>('tarea');
  const [newTaskSubject, setNewTaskSubject] = useState('');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');

  // Formularios hilo/aviso
  const [newThreadTitle, setNewThreadTitle] = useState('');
  const [newThreadColor, setNewThreadColor] = useState(THREAD_COLORS[0]);
  const [newThreadFont, setNewThreadFont] = useState<string>('sans');
  const [editingThread, setEditingThread] = useState<any>(null);
  const [newNoticeTitle, setNewNoticeTitle] = useState('');
  const [newNoticeContent, setNewNoticeContent] = useState('');
  const [newNoticePinned, setNewNoticePinned] = useState(false);

  // Perfil y avatares
  const [myProfile, setMyProfile] = useState<any>(null);
  const [profileUsername, setProfileUsername] = useState('');
  const [avatarOptions, setAvatarOptions] = useState<string[]>([]);
  const [profilesMap, setProfilesMap] = useState<Record<string, any>>({});
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Presencia
  const [onlineUsers, setOnlineUsers] = useState<any[]>([]);

  const formatYmd = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  useEffect(() => {
    const updateDates = () => {
      const now = new Date();
      setTodayStr(formatYmd(now));
      const t = new Date(now);
      t.setDate(t.getDate() + 1);
      setTomorrowStr(formatYmd(t));
    };
    updateDates();
    const id = setInterval(updateDates, 60000);
    return () => clearInterval(id);
  }, []);

  const formatDue = (due?: string | null) => {
    if (!due || !todayStr) return due ? { label: due.slice(8, 10) + '/' + due.slice(5, 7), color: 'var(--text-mid)' } : null;
    const day = due.slice(8, 10);
    const month = due.slice(5, 7);
    if (due < todayStr) return { label: `Vencida ${day}/${month}`, color: 'var(--warn)', urgent: true };
    if (due === todayStr) return { label: 'Hoy', color: 'var(--accent)', urgent: true };
    if (due === tomorrowStr) return { label: 'Mañana', color: 'var(--amber)', urgent: true };
    return { label: `${day}/${month}`, color: 'var(--text-mid)', urgent: false };
  };

  const kindLabel = (k?: string) => {
    if (k === 'proyecto') return 'PROYECTO';
    if (k === 'examen') return 'EXAMEN';
    return 'TAREA';
  };

  const avatarSrc = (file?: string | null) => (file ? `/avatars/${file}` : null);

  const displayName = (profile: any, isMe = false) =>
      profile?.username || (isMe ? 'Tú' : (profile?.email ? profile.email.split('@')[0] : 'Miembro'));

  const shareToWhatsApp = (text: string) => {
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  useEffect(() => {
    let mounted = true;
    if (typeof window !== 'undefined' && window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (mounted) { setSession(session); setIsAuthLoading(false); }
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) { setSession(session); setIsAuthLoading(false); }
    });
    return () => { mounted = false; subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (session) {
      loadSpaces();
      loadInvites();
      loadMyProfile();
      loadAvatarOptions();
    } else {
      supabase.removeAllChannels();
      setSpaces([]); setActiveSpaceId(null); setTasks([]); setResources([]); setNotices([]);
      setThreads([]); setActiveThread(null); setMessages([]);
      setPendingInvites([]); setActiveTab('agenda');
      setMyProfile(null); setProfileUsername(''); setProfilesMap({});
      setTaskSearch(''); setOnlineUsers([]);
    }
  }, [session?.user.id]);

  useEffect(() => {
    if (!session || !activeSpaceId) return;

    const channel = supabase.channel(`presence_space_${activeSpaceId}`, {
      config: { presence: { key: session.user.id } },
    });

    const updatePresence = () => {
      const state = channel.presenceState() as Record<string, any[]>;
      const users: any[] = [];
      Object.values(state).forEach((arr) => {
        arr.forEach((p) => {
          if (p?.user_id) users.push(p);
        });
      });
      setOnlineUsers(users);
    };

    channel
        .on('presence', { event: 'sync' }, updatePresence)
        .subscribe(async (status) => {
          if (status === 'SUBSCRIBED') {
            await channel.track({
              user_id: session.user.id,
              username: myProfile?.username || session.user.email?.split('@')[0] || 'Miembro',
              avatar: myProfile?.avatar || null,
            });
          }
        });

    return () => { supabase.removeChannel(channel); };
  }, [session?.user.id, activeSpaceId, myProfile?.username, myProfile?.avatar]);

  const loadSpaces = async () => {
    if (!session) return;
    const { data: memberships } = await supabase
        .from('space_members')
        .select('space_id')
        .eq('user_id', session.user.id)
        .eq('status', 'active');

    const ids = (memberships || []).map((m: any) => m.space_id);
    if (ids.length === 0) {
      setSpaces([]);
      setActiveSpaceId(null);
      setTasks([]); setResources([]); setNotices([]); setThreads([]);
      return;
    }

    const { data } = await supabase.from('spaces').select('*').in('id', ids);
    if (data && data.length > 0) {
      setSpaces(data);
      const saved = typeof window !== 'undefined' ? localStorage.getItem('br_active_space') : null;
      const main = data.find((s: any) => s.id === saved)
          || data.find((s: any) => s.type === 'main')
          || data[0];
      setActiveSpaceId(main.id);
      loadSpaceData(main.id);
    }
  };

  const loadInvites = async () => {
    if (!session) return;
    const { data } = await supabase
        .from('space_members')
        .select('space_id, spaces(name)')
        .eq('user_id', session.user.id)
        .eq('status', 'invited');
    if (data) setPendingInvites(data);
  };

  const loadAvatarOptions = async () => {
    try {
      const res = await fetch('/avatars/avatars.json', { cache: 'no-store' });
      if (!res.ok) throw new Error('sin manifiesto');
      const json = await res.json();
      if (Array.isArray(json.avatars) && json.avatars.length > 0) {
        setAvatarOptions(json.avatars);
        return;
      }
    } catch {}
    setAvatarOptions(['avatar-01.png', 'avatar-02.png', 'avatar-03.png', 'avatar-04.png']);
  };

  const loadMyProfile = async () => {
    if (!session) return;
    const { data } = await supabase.from('profiles').select('*').eq('id', session.user.id).maybeSingle();
    if (data) {
      setMyProfile(data);
      setProfileUsername(data.username || '');
    }
  };

  const saveUsername = async () => {
    if (!session) return;
    const name = profileUsername.trim();
    setIsSavingProfile(true);
    const { error } = await supabase.from('profiles').update({ username: name || null }).eq('id', session.user.id);
    setIsSavingProfile(false);
    if (error) { alert('No se pudo guardar el nombre: ' + error.message); return; }
    setMyProfile((p: any) => ({ ...p, username: name || null }));
    alert('Nombre guardado.');
  };

  const selectAvatar = async (file: string) => {
    if (!session) return;
    const { error } = await supabase.from('profiles').update({ avatar: file }).eq('id', session.user.id);
    if (error) { alert('No se pudo guardar el avatar: ' + error.message); return; }
    setMyProfile((p: any) => ({ ...p, avatar: file }));
  };

  const loadProfilesByIds = async (ids: string[]) => {
    const unique = Array.from(new Set((ids || []).filter(Boolean)));
    if (unique.length === 0) return;
    const { data } = await supabase.from('profiles').select('id, username, email, avatar').in('id', unique);
    if (data) {
      setProfilesMap(prev => {
        const next = { ...prev };
        data.forEach((p: any) => { next[p.id] = p; });
        return next;
      });
    }
  };

  const saveSpaceName = async () => {
    if (!activeSpaceId || !spaceName.trim()) return;
    setIsSavingSpace(true);
    const { error } = await supabase.from('spaces').update({ name: spaceName.trim() }).eq('id', activeSpaceId);
    setIsSavingSpace(false);
    if (error) { alert('No se pudo renombrar: ' + error.message); return; }
    setSpaces(prev => prev.map(s => s.id === activeSpaceId ? { ...s, name: spaceName.trim() } : s));
    alert('Nombre del espacio guardado.');
  };

  const loadSpaceData = async (spaceId: string) => {
    if (!session) return;

    const { data: tasksData } = await supabase.from('tasks').select('*').eq('space_id', spaceId).order('created_at', { ascending: false });
    if (tasksData) setTasks(tasksData);

    const { data: resData } = await supabase.from('resources').select('*').eq('space_id', spaceId).order('created_at', { ascending: false });
    if (resData) {
      setResources(resData);
      loadProfilesByIds(resData.map((r: any) => r.created_by));
    } else setResources([]);

    const { data: noticesData } = await supabase
        .from('notices')
        .select('*')
        .eq('space_id', spaceId)
        .order('pinned', { ascending: false })
        .order('created_at', { ascending: false });
    if (noticesData) {
      setNotices(noticesData);
      loadProfilesByIds(noticesData.map((n: any) => n.created_by));
    } else setNotices([]);

    const { data: threadsData } = await supabase.from('threads').select('*').eq('space_id', spaceId).order('created_at', { ascending: false });
    if (threadsData) setThreads(threadsData);
  };

  const handleSpaceClick = (id: string) => {
    supabase.removeAllChannels();
    if (typeof window !== 'undefined') localStorage.setItem('br_active_space', id);
    setActiveSpaceId(id);
    setActiveThread(null);
    loadSpaceData(id);
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim() || !activeSpaceId) return;
    setLoading(true);

    const { data, error } = await supabase.rpc('invite_member', { p_space: activeSpaceId, p_email: inviteEmail.trim() });
    setLoading(false);
    if (error) { alert("Error al invitar: " + error.message); return; }

    const messages: Record<string, string> = {
      ok: "Invitación enviada correctamente.",
      not_found: "Ese correo no está registrado en BlueRoom. La persona debe crear su cuenta primero.",
      self: "No puedes invitarte a ti mismo.",
      active: "Esta persona ya está en el espacio.",
      invited: "Ya le enviaste una invitación a esta persona.",
      forbidden: "No tienes permiso para invitar a este espacio.",
    };
    alert(messages[data as string] ?? "Respuesta inesperada: " + data);
    if (data === 'ok') { setInviteEmail(''); setIsInviteModalOpen(false); }
  };

  const acceptInvite = async (spaceId: string) => {
    const { data, error } = await supabase.rpc('accept_invite', { p_space: spaceId });
    if (error || !data) { alert("No se pudo aceptar: " + (error?.message ?? "la invitación ya no existe")); return; }
    if (typeof window !== 'undefined') localStorage.setItem('br_active_space', spaceId);
    await Promise.all([loadSpaces(), loadInvites()]);
  };

  const toggleSimpleTask = async (taskId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'done' ? 'open' : 'done';
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
    await supabase.from('tasks').update({ status: newStatus }).eq('id', taskId);
  };

  const openEditTask = (task: any) => {
    setEditingTask(task);
    setNewTaskTitle(task.title || '');
    setNewTaskKind(task.kind || 'tarea');
    setNewTaskSubject(task.subject || '');
    setNewTaskDueDate(task.due_date || '');
    setNewTaskDescription(task.description || '');
    setIsTaskModalOpen(true);
  };

  const closeTaskModal = () => {
    setEditingTask(null);
    setNewTaskTitle(''); setNewTaskKind('tarea'); setNewTaskSubject('');
    setNewTaskDueDate(''); setNewTaskDescription('');
    setIsTaskModalOpen(false);
  };

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !activeSpaceId) return;
    setLoading(true);

    const payload = {
      title: newTaskTitle.trim(),
      kind: newTaskKind,
      subject: newTaskSubject.trim() || null,
      due_date: newTaskDueDate || null,
      description: newTaskDescription.trim() || null,
    };

    const { error } = editingTask
        ? await supabase.from('tasks').update(payload).eq('id', editingTask.id)
        : await supabase.from('tasks').insert({
          ...payload, space_id: activeSpaceId, type: 'simple', created_by: session.user.id,
        });

    setLoading(false);
    if (error) { alert("Error al guardar: " + error.message); return; }
    closeTaskModal();
    loadSpaceData(activeSpaceId);
  };

  const deleteTask = async (id: string) => {
    if (!confirm('¿Borrar esta tarea?')) return;
    const { error } = await supabase.from('tasks').delete().eq('id', id);
    if (error) { alert('No se pudo borrar: ' + error.message); return; }
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const openTasks = tasks.filter(t => t.status !== 'done');
  const overdueTasks = todayStr ? openTasks.filter(t => t.due_date && t.due_date < todayStr) : [];
  const todayTasks = todayStr ? openTasks.filter(t => t.due_date === todayStr) : [];
  const tomorrowTasks = tomorrowStr ? openTasks.filter(t => t.due_date === tomorrowStr) : [];
  const urgentTasks = [...overdueTasks, ...todayTasks, ...tomorrowTasks];

  const sortedTasks = [...tasks]
      .filter(t => {
        const q = taskSearch.trim().toLowerCase();
        if (!q) return true;
        return (t.title || '').toLowerCase().includes(q)
            || (t.subject || '').toLowerCase().includes(q)
            || (t.kind || '').toLowerCase().includes(q);
      })
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === 'done' ? 1 : -1;
        const da = a.due_date || '9999-12-31';
        const db = b.due_date || '9999-12-31';
        return da.localeCompare(db);
      });

  const nowDate = todayStr ? new Date(todayStr + 'T12:00:00') : null;
  const weekDays = (() => {
    if (!nowDate) return [] as { label: string; dateStr: string; dayNum: string; hasTasks: boolean }[];
    const dayOfWeek = (nowDate.getDay() + 6) % 7;
    const monday = new Date(nowDate);
    monday.setDate(nowDate.getDate() - dayOfWeek);
    const labels = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
    const dueSet = new Set(tasks.filter(t => t.status !== 'done' && t.due_date).map(t => t.due_date));
    return labels.map((label, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const ymd = formatYmd(d);
      return {
        label,
        dateStr: ymd,
        dayNum: String(d.getDate()),
        hasTasks: dueSet.has(ymd),
      };
    });
  })();

  const monthProgress = (() => {
    if (!nowDate) return { daysLeft: 0, daysInMonth: 30, pct: 0 };
    const daysInMonth = new Date(nowDate.getFullYear(), nowDate.getMonth() + 1, 0).getDate();
    const daysLeft = Math.max(0, daysInMonth - nowDate.getDate());
    return { daysLeft, daysInMonth, pct: Math.round(((daysInMonth - daysLeft) / daysInMonth) * 100) };
  })();

  const handleCreateResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newResTitle.trim() || !newResUrl.trim() || !activeSpaceId) return;
    setLoading(true);
    let url = newResUrl.trim();
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;

    const { error } = await supabase.from('resources').insert({
      space_id: activeSpaceId,
      subject: newResSubject,
      title: newResTitle.trim(),
      url,
      kind: newResKind,
      note: newResNote.trim() || null,
      created_by: session.user.id,
    });

    setLoading(false);
    if (error) { alert("Error al guardar recurso: " + error.message); return; }
    setNewResTitle(''); setNewResUrl(''); setNewResNote('');
    setIsResModalOpen(false);
    loadSpaceData(activeSpaceId);
  };

  const deleteResource = async (id: string) => {
    if (!confirm('¿Borrar este recurso?')) return;
    const { error } = await supabase.from('resources').delete().eq('id', id);
    if (error) { alert('No se pudo borrar: ' + error.message); return; }
    setResources(prev => prev.filter(r => r.id !== id));
  };

  const filteredResources = resources.filter(r => resFilter === 'Todas' || r.subject === resFilter);

  const markSeen = async (noticeId: string) => {
    if (!session) return;
    const { error } = await supabase.rpc('mark_notice_seen', { p_notice: noticeId });
    if (!error) {
      setNotices(prev => prev.map(n =>
          n.id === noticeId && !(n.seen_by || []).includes(session.user.id)
              ? { ...n, seen_by: [...(n.seen_by || []), session.user.id] }
              : n
      ));
    }
  };

  useEffect(() => {
    if (activeTab !== 'avisos' || !session) return;
    notices.forEach((n) => {
      if (!(n.seen_by || []).includes(session.user.id)) {
        markSeen(n.id);
      }
    });
  }, [activeTab, notices, session?.user.id]);

  const openEditNotice = (n: any) => {
    setEditingNotice(n);
    setNewNoticeTitle(n.title || '');
    setNewNoticeContent(n.content || '');
    setNewNoticePinned(!!n.pinned);
    setIsNoticeModalOpen(true);
  };

  const closeNoticeModal = () => {
    setEditingNotice(null);
    setNewNoticeTitle(''); setNewNoticeContent(''); setNewNoticePinned(false);
    setIsNoticeModalOpen(false);
  };

  const handleSaveNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoticeTitle.trim() || !activeSpaceId) return;
    setLoading(true);

    const payload = {
      title: newNoticeTitle.trim(),
      content: newNoticeContent.trim(),
      pinned: newNoticePinned,
    };

    const { error } = editingNotice
        ? await supabase.from('notices').update(payload).eq('id', editingNotice.id)
        : await supabase.from('notices').insert({
          ...payload, space_id: activeSpaceId, created_by: session.user.id,
        });

    setLoading(false);
    if (error) { alert("Error al guardar aviso: " + error.message); return; }
    closeNoticeModal();
    loadSpaceData(activeSpaceId);
  };

  const deleteNotice = async (id: string) => {
    if (!confirm('¿Borrar este aviso?')) return;
    const { error } = await supabase.from('notices').delete().eq('id', id);
    if (error) { alert('No se pudo borrar: ' + error.message); return; }
    setNotices(prev => prev.filter(n => n.id !== id));
  };

  const openNewThreadModal = () => {
    setEditingThread(null);
    setNewThreadTitle('');
    setNewThreadColor(THREAD_COLORS[0]);
    setNewThreadFont('sans');
    setIsThreadModalOpen(true);
  };

  const openEditThreadModal = (thread: any) => {
    setEditingThread(thread);
    setNewThreadTitle(thread.title || '');
    setNewThreadColor(thread.accent_color || THREAD_COLORS[0]);
    setNewThreadFont(thread.title_font || 'sans');
    setIsThreadModalOpen(true);
  };

  const closeThreadModal = () => {
    setEditingThread(null);
    setNewThreadTitle('');
    setIsThreadModalOpen(false);
  };

  const handleCreateThread = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = newThreadTitle.trim();
    if (!title) return;
    if (!activeSpaceId) { alert("Tu cuenta no tiene ningún espacio activo."); return; }

    const duplicate = threads.some(
        t => t.id !== editingThread?.id && (t.title || '').trim().toLowerCase() === title.toLowerCase()
    );
    if (duplicate) {
      alert('Ya existe un hilo con ese nombre en este espacio. Usa otro nombre.');
      return;
    }

    setLoading(true);
    const payload = {
      title,
      accent_color: newThreadColor,
      title_font: newThreadFont,
    };

    const { error } = editingThread
        ? await supabase.from('threads').update(payload).eq('id', editingThread.id)
        : await supabase.from('threads').insert({
          ...payload,
          space_id: activeSpaceId,
          created_by: session.user.id,
        });

    setLoading(false);
    if (error) { alert("Error al guardar conversación: " + error.message); return; }

    if (editingThread && activeThread?.id === editingThread.id) {
      setActiveThread({ ...activeThread, ...payload });
    }
    closeThreadModal();
    loadSpaceData(activeSpaceId);
  };
  const deleteThread = async (threadId: string) => {
    if (!confirm('¿Borrar este hilo y todos sus mensajes?')) return;
    const { error } = await supabase.from('threads').delete().eq('id', threadId);
    if (error) { alert('No se pudo borrar el hilo: ' + error.message); return; }

    setThreads(prev => prev.filter(t => t.id !== threadId));

    if (activeThread?.id === threadId) {
      await supabase.removeAllChannels();
      setActiveThread(null);
      setMessages([]);
    }
  };
  const openThread = async (thread: any) => {
    await supabase.removeAllChannels();
    setActiveThread(thread);
    const { data } = await supabase.from('messages').select('*').eq('thread_id', thread.id).order('created_at', { ascending: true });
    setMessages(data || []);
    loadProfilesByIds((data || []).map((m: any) => m.user_id));
    setTimeout(scrollToBottom, 100);

    supabase.channel(`thread_${thread.id}`)
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `thread_id=eq.${thread.id}` },
            (payload) => {
              setMessages((prev) => {
                if (prev.find(m => m.id === payload.new.id)) return prev;
                return [...prev, payload.new];
              });
              loadProfilesByIds([payload.new.user_id]);
              setTimeout(scrollToBottom, 100);
            }
        ).subscribe();
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeThread) return;
    const msgContent = newMessage;
    setNewMessage('');

    const { data, error } = await supabase.from('messages').insert({
      thread_id: activeThread.id, user_id: session.user.id, content: msgContent
    }).select().single();

    if (error) {
      setNewMessage(msgContent);
      alert("No se pudo enviar: " + error.message);
    } else if (data) {
      setMessages(prev => prev.some(m => m.id === data.id) ? prev : [...prev, data]);
      setTimeout(scrollToBottom, 100);
    }
  };

  const scrollToBottom = () => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setErrorMsg('');
    const result = isSignUp
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });
    if (result.error) setErrorMsg(result.error.message);
    else if (isSignUp && !result.data.session) setErrorMsg('Cuenta creada. Revisa tu correo para confirmarla.');
    setLoading(false);
  };

  const handleLogout = async () => { await supabase.auth.signOut(); };

  useEffect(() => {
    const activeSpace = spaces.find(s => s.id === activeSpaceId);
    setSpaceName(activeSpace?.name || '');
  }, [activeSpaceId, spaces]);

  useEffect(() => {
    if (!activeSpaceId || activeTab === 'perfil') return;
    loadSpaceData(activeSpaceId);
  }, [activeTab]);

  useEffect(() => {
    if (!session || !activeSpaceId) return;
    const refresh = () => loadSpaceData(activeSpaceId);
    window.addEventListener('focus', refresh);
    const onVis = () => { if (document.visibilityState === 'visible') refresh(); };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [session?.user.id, activeSpaceId]);

  if (isAuthLoading) {
    return (
        <div style={{ width: '100%', height: '100vh', backgroundColor: 'var(--bg-0)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '14px' }}>
          <div className="br-splash-eye">
            <LogoEye size={76} />
          </div>
          <div className="br-meta">CARGANDO SALÓN...</div>
        </div>
    );
  }

  if (!session) {
    return (
        <div style={{ width: '100%', height: '100vh', backgroundColor: 'var(--bg-0)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div className="br-card br-card-in" style={{ width: '100%', maxWidth: '390px', padding: '26px 22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px' }}>
              <LogoEye size={54} />
              <div>
                <div className="br-title-lg">
                  BlueRoom<span className="br-cursor">▮</span>
                </div>
                <div className="br-meta" style={{ marginTop: '4px' }}>
                  {isSignUp ? 'Nueva cuenta · ITIC 4°' : 'Acceso al salón · ITIC 4°'}
                </div>
              </div>
            </div>

            <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <div className="br-meta" style={{ marginBottom: '5px' }}>CORREO</div>
                <input className="br-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="tu@correo.com" />
              </div>
              <div>
                <div className="br-meta" style={{ marginBottom: '5px' }}>CONTRASEÑA</div>
                <input className="br-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" />
              </div>
              {errorMsg && <div className="br-chip br-chip-warn br-card-in" style={{ borderRadius: 10, padding: '8px 10px' }}>{errorMsg}</div>}
              <button type="submit" disabled={loading} className="br-pill-btn primary" style={{ justifyContent: 'center', padding: '12px', marginTop: '6px', fontSize: '11px' }}>
                {loading ? 'Cargando...' : (isSignUp ? 'Crear cuenta' : 'Entrar')}
              </button>
            </form>

            <button onClick={() => setIsSignUp(!isSignUp)} className="br-pill-btn ghost" style={{ width: '100%', justifyContent: 'center', marginTop: '14px', color: 'var(--accent)' }}>
              {isSignUp ? 'Ya tengo cuenta · Entrar' : 'No tengo cuenta · Registrarme'}
            </button>
          </div>
        </div>
    );
  }

  return (
      <div style={{ width: '100%', height: '100vh', backgroundColor: 'var(--bg-0)', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>

        {/* Banner de Invitaciones Pendientes */}
        {pendingInvites.length > 0 && activeTab !== 'perfil' && (
            <div className="br-banner" onClick={() => setActiveTab('perfil')} style={{ backgroundColor: 'var(--accent)', color: 'var(--bg-0)', padding: '8px 14px', fontFamily: 'var(--mono)', fontSize: '11px', fontWeight: 700, display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Icon name="invite" size={15} /> Tienes {pendingInvites.length} invitación(es) pendiente(s)
              </span>
              <span>VER →</span>
            </div>
        )}

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderBottom: '1.5px solid var(--line-soft)', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
            <LogoEye size={34} />
            <div>
              <div style={{ fontSize: '15px', fontWeight: 700, lineHeight: 1 }}>BlueRoom</div>
              <div className="br-meta" style={{ fontSize: '9px', marginTop: '2px' }}>ITIC · 4° SEM</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {onlineUsers.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }} title="En línea">
                  {onlineUsers.slice(0, 3).map((u) => {
                    const av = avatarSrc(u.avatar);
                    return av ? (
                        <div key={u.user_id} style={{ position: 'relative' }}>
                          <img src={av} alt="" style={{ width: '24px', height: '24px', borderRadius: '8px', border: '1.4px solid var(--ok)', objectFit: 'contain', backgroundColor: 'var(--bg-1)' }} />
                          <span className="br-online-dot" />
                        </div>
                    ) : (
                        <div key={u.user_id} style={{ width: '24px', height: '24px', borderRadius: '8px', border: '1.4px solid var(--ok)', background: 'var(--bg-2)', position: 'relative' }}>
                          <span className="br-online-dot" />
                        </div>
                    );
                  })}
                </div>
            )}

            {activeTab !== 'perfil' && activeSpaceId && (
                <button onClick={() => setIsInviteModalOpen(true)} className="br-icon-btn accent" title="Invitar al espacio">
                  <Icon name="invite" size={17} />
                </button>
            )}

            <button onClick={() => { setActiveTab('perfil'); setActiveThread(null); }} className="br-icon-btn" title="Mi perfil" style={{ padding: 0, overflow: 'hidden' }}>
              {avatarSrc(myProfile?.avatar)
                  ? <img src={avatarSrc(myProfile?.avatar)!} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  : <Icon name="user" size={17} />}
            </button>
          </div>
        </div>

        {/* Tabs de Espacios */}
        {!activeThread && activeTab !== 'perfil' && (
            <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', padding: '8px 14px', borderBottom: '1.5px solid var(--line-soft)' }}>
              {spaces.map((space) => {
                const isActive = activeSpaceId === space.id;
                return (
                    <button key={space.id} onClick={() => handleSpaceClick(space.id)} className={`br-chip ${isActive ? 'br-chip-accent' : ''}`} style={{ padding: '6px 12px', fontSize: '10px', cursor: 'pointer' }}>
                      {isActive ? '● ' : ''}{space.name}
                    </button>
                );
              })}
            </div>
        )}

        {/* ================= VISTA: AGENDA ================= */}
        {activeTab === 'agenda' && (
            <div key={`agenda-${activeSpaceId || 'none'}`} className="br-view-in" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              <div style={{ padding: '12px 14px 0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--bg-1)', border: '1.5px solid var(--line)', borderRadius: '14px', padding: '0 12px', height: '40px' }}>
                  <span style={{ color: 'var(--accent)', display: 'flex' }}><Icon name="search" size={16} /></span>
                  <input type="text" value={taskSearch} onChange={(e) => setTaskSearch(e.target.value)} placeholder="Buscar tarea, materia o examen..." style={{ background: 'none', border: 'none', outline: 'none', color: 'var(--text-hi)', fontSize: '13.5px', flex: 1 }} />
                </div>

                {nowDate && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 0.85fr', gap: '10px', marginTop: '12px' }}>
                      <div className="br-card" style={{ padding: '12px' }}>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                          <div style={{ width: 54, height: 54, borderRadius: 14, background: 'var(--bg-0)', border: '1.6px solid var(--line)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--doodle-shadow-sm)' }}>
                            <span style={{ fontFamily: 'var(--mono)', fontSize: '24px', fontWeight: 700, lineHeight: 1, color: 'var(--text-hi)' }}>
                              {nowDate.getDate()}
                            </span>
                            <span className="br-meta" style={{ fontSize: '8px' }}>{String(nowDate.getMonth() + 1).padStart(2, '0')}/{nowDate.getFullYear().toString().slice(2)}</span>
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div className="br-meta" style={{ color: 'var(--accent)', fontSize: '9.5px' }}>
                              {nowDate.toLocaleDateString('es-ES', { weekday: 'long' }).toUpperCase()}
                            </div>
                            <div style={{ fontSize: '15px', fontWeight: 700, marginTop: '2px' }}>
                              {activeSpaceId ? (spaces.find(s => s.id === activeSpaceId)?.name || 'Salón') : 'Salón'}
                            </div>
                            <div className="br-meta" style={{ fontSize: '9px', marginTop: '2px' }}>
                              {openTasks.length} pendiente(s)
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '3px', marginTop: '10px', background: 'var(--bg-0)', border: '1.4px solid var(--line-soft)', borderRadius: '99px', padding: '5px 6px' }}>
                          {weekDays.map((w) => {
                            const isToday = w.dateStr === todayStr;
                            return (
                                <div key={w.dateStr} style={{ textAlign: 'center', position: 'relative', padding: '2px 0', borderRadius: '99px', background: isToday ? 'var(--accent-dim)' : 'transparent', border: isToday ? '1px solid var(--accent)' : '1px solid transparent' }}>
                                  <div style={{ fontFamily: 'var(--mono)', fontSize: '8px', color: isToday ? 'var(--accent)' : 'var(--text-low)' }}>{w.label}</div>
                                  <div style={{ fontFamily: 'var(--mono)', fontSize: '10px', fontWeight: 700, color: isToday ? 'var(--text-hi)' : 'var(--text-mid)' }}>{w.dayNum}</div>
                                  {w.hasTasks && <div style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--amber)', margin: '1px auto 0' }} />}
                                </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="br-card" style={{ padding: '12px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                          <div className="br-meta" style={{ fontSize: '9px' }}>URGENTES</div>
                          <div style={{ display: 'flex', gap: '5px', marginTop: '6px', alignItems: 'center' }}>
                            <div style={{ background: overdueTasks.length > 0 ? 'var(--warn)' : 'var(--bg-0)', color: overdueTasks.length > 0 ? 'var(--bg-0)' : 'var(--text-hi)', border: '1.4px solid var(--line)', borderRadius: 9, padding: '3px 7px', fontFamily: 'var(--mono)', fontWeight: 700, fontSize: '14px' }}>
                              {overdueTasks.length}
                            </div>
                            <span className="br-meta">venc</span>
                            <div style={{ background: todayTasks.length > 0 ? 'var(--accent)' : 'var(--bg-0)', color: todayTasks.length > 0 ? 'var(--bg-0)' : 'var(--text-hi)', border: '1.4px solid var(--line)', borderRadius: 9, padding: '3px 7px', fontFamily: 'var(--mono)', fontWeight: 700, fontSize: '14px' }}>
                              {todayTasks.length}
                            </div>
                            <span className="br-meta">hoy</span>
                          </div>
                        </div>

                        <div style={{ marginTop: '10px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                            <span className="br-meta" style={{ fontSize: '8.5px' }}>MES</span>
                            <span style={{ fontFamily: 'var(--mono)', fontSize: '9.5px', color: 'var(--accent)' }}>{monthProgress.daysLeft} d rest.</span>
                          </div>
                          <div style={{ height: 9, borderRadius: 99, background: 'var(--bg-0)', border: '1.4px solid var(--line)', overflow: 'hidden' }}>
                            <div style={{ width: `${monthProgress.pct}%`, height: '100%', background: 'var(--accent)', borderRadius: 99, transition: 'width 0.4s var(--ease-out)' }} />
                          </div>
                        </div>
                      </div>
                    </div>
                )}

                {urgentTasks.length > 0 && (
                    <div className="br-card-soft" style={{ marginTop: '10px', padding: '9px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', borderColor: overdueTasks.length > 0 ? 'var(--warn)' : 'var(--accent)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                        <span className="br-urgent-dot" style={{ position: 'static' }} />
                        <span style={{ color: overdueTasks.length > 0 ? 'var(--warn)' : 'var(--accent)', display: 'flex' }}>
                          <Icon name="alert" size={17} />
                        </span>
                        <div className="br-meta" style={{ fontSize: '10.5px', color: 'var(--text-hi)' }}>
                          {overdueTasks.length > 0 && `${overdueTasks.length} vencida(s) · `}
                          {todayTasks.length > 0 && `${todayTasks.length} hoy · `}
                          {tomorrowTasks.length > 0 && `${tomorrowTasks.length} mañana`}
                        </div>
                      </div>
                      <button
                          className="br-icon-btn ok"
                          title="Avisar por WhatsApp"
                          onClick={() => {
                            const lines = urgentTasks.map(t => `• [${kindLabel(t.kind)}${t.subject ? ' · ' + t.subject : ''}] ${t.title} (${t.due_date === todayStr ? 'HOY' : t.due_date === tomorrowStr ? 'MAÑANA' : 'VENCIDA ' + t.due_date})`);
                            shareToWhatsApp(`📌 Recordatorio BlueRoom:\n${lines.join('\n')}`);
                          }}
                      >
                        <Icon name="whatsapp" size={17} />
                      </button>
                    </div>
                )}
              </div>

              <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px 96px' }}>
                <div className="br-meta" style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Icon name="calendar" size={13} /> ENTREGAS Y TAREAS
                </div>

                {tasks.length === 0 ? (
                    <div className="br-card-soft br-card-in" style={{ padding: '22px 16px', textAlign: 'center' }}>
                      <div className="br-desc">Sin tareas pendientes. Pulsa el botón + para crear una.</div>
                    </div>
                ) : sortedTasks.length === 0 ? (
                    <div className="br-card-soft br-card-in" style={{ padding: '22px 16px', textAlign: 'center' }}>
                      <div className="br-desc">Sin resultados para tu búsqueda.</div>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {sortedTasks.map((task, idx) => {
                        const isDone = task.status === 'done';
                        const dueInfo = formatDue(task.due_date);
                        const kind = task.kind || 'tarea';
                        return (
                            <div key={task.id} className="br-card br-card-in" style={{ padding: '13px 14px', opacity: isDone ? 0.58 : 1, animationDelay: `${Math.min(idx * 38, 260)}ms` }}>
                              <div style={{ display: 'flex', gap: '11px', alignItems: 'flex-start' }}>
                                <div onClick={() => toggleSimpleTask(task.id, task.status)} className={`br-check ${isDone ? 'done' : ''}`}>
                                  {isDone && <span style={{ color: 'var(--bg-0)' }}><Icon name="check" size={14} stroke={3} /></span>}
                                </div>

                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div className="br-title" style={{ textDecoration: isDone ? 'line-through' : 'none', color: isDone ? 'var(--text-mid)' : 'var(--text-hi)' }}>
                                    {task.title}
                                  </div>

                                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', alignItems: 'center', marginTop: '7px' }}>
                                    <span className={`br-chip ${kind === 'examen' ? 'br-chip-amber' : kind === 'proyecto' ? 'br-chip-accent' : ''}`}>
                                      {kindLabel(kind)}
                                    </span>
                                    {task.subject && (
                                        <span className="br-chip">{task.subject}</span>
                                    )}
                                    {dueInfo && (
                                        <span className="br-chip" style={{ borderColor: dueInfo.color, color: dueInfo.color }}>
                                          <Icon name="clock" size={11} /> {dueInfo.label}
                                        </span>
                                    )}
                                  </div>

                                  {task.description && (
                                      <div className="br-desc" style={{ marginTop: '8px' }}>
                                        {task.description}
                                      </div>
                                  )}

                                  <div style={{ display: 'flex', gap: '7px', marginTop: '11px' }}>
                                    <button className="br-icon-btn" title="Editar tarea" onClick={() => openEditTask(task)}>
                                      <Icon name="edit" size={15} />
                                    </button>
                                    <button className="br-icon-btn warn" title="Borrar tarea" onClick={() => deleteTask(task.id)}>
                                      <Icon name="trash" size={15} />
                                    </button>
                                    <button
                                        className="br-icon-btn ok"
                                        title="Compartir por WhatsApp"
                                        onClick={() => shareToWhatsApp(`📌 ${kindLabel(kind)}${task.subject ? ' · ' + task.subject : ''}: ${task.title}${task.due_date ? ' — Entrega: ' + task.due_date : ''}${task.description ? '\n' + task.description : ''}`)}
                                    >
                                      <Icon name="whatsapp" size={15} />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                        );
                      })}
                    </div>
                )}
              </div>

              <button
                  onClick={() => { setEditingTask(null); setNewTaskTitle(''); setNewTaskKind('tarea'); setNewTaskSubject(''); setNewTaskDueDate(''); setNewTaskDescription(''); setIsTaskModalOpen(true); }}
                  className="br-fab"
                  title="Nueva tarea"
              >
                <Icon name="plus" size={26} stroke={2.6} />
              </button>
            </div>
        )}

        {/* ================= VISTA: RECURSOS ================= */}
        {activeTab === 'recursos' && (
            <div key={`recursos-${activeSpaceId || 'none'}`} className="br-view-in" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', padding: '10px 14px', borderBottom: '1.5px solid var(--line-soft)' }}>
                {['Todas', ...SUBJECTS].map((sub) => {
                  const active = resFilter === sub;
                  return (
                      <button key={sub} onClick={() => setResFilter(sub)} className={`br-chip ${active ? 'br-chip-accent' : ''}`} style={{ padding: '6px 11px', cursor: 'pointer', whiteSpace: 'nowrap', fontSize: '10px' }}>
                        {sub}
                      </button>
                  );
                })}
              </div>

              <div style={{ flex: 1, overflowY: 'auto', padding: '14px 14px 96px' }}>
                {filteredResources.length === 0 ? (
                    <div className="br-card-soft br-card-in" style={{ padding: '24px 16px', textAlign: 'center' }}>
                      <div className="br-desc">Sin recursos en esta materia. Pulsa + para guardar un PDF, repo o enlace.</div>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {filteredResources.map((r, idx) => (
                          <div key={r.id} className="br-card br-card-in" style={{ padding: '14px', animationDelay: `${Math.min(idx * 38, 240)}ms` }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                              <div style={{ minWidth: 0, flex: 1 }}>
                                <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', marginBottom: '6px' }}>
                                  <span className="br-chip br-chip-accent">{r.subject}</span>
                                  <span className="br-chip">{r.kind}</span>
                                </div>
                                <div className="br-title">{r.title}</div>
                                {r.note && <div className="br-desc" style={{ marginTop: '5px' }}>{r.note}</div>}
                              </div>
                              <a href={r.url} target="_blank" rel="noreferrer" className="br-icon-btn accent" title="Abrir recurso" style={{ textDecoration: 'none' }}>
                                <Icon name="external" size={16} />
                              </a>
                            </div>
                            <div style={{ display: 'flex', gap: '7px', marginTop: '12px', alignItems: 'center' }}>
                              <a href={r.url} target="_blank" rel="noreferrer" className="br-pill-btn primary" style={{ textDecoration: 'none', padding: '7px 11px' }}>
                                <Icon name="external" size={13} /> Abrir
                              </a>
                              <button className="br-icon-btn warn" title="Borrar recurso" onClick={() => deleteResource(r.id)}>
                                <Icon name="trash" size={15} />
                              </button>
                              <button className="br-icon-btn ok" title="Compartir por WhatsApp" onClick={() => shareToWhatsApp(`📚 Recurso (${r.subject}): ${r.title}\n${r.url}${r.note ? '\n' + r.note : ''}`)}>
                                <Icon name="whatsapp" size={15} />
                              </button>
                            </div>
                          </div>
                      ))}
                    </div>
                )}
              </div>

              <button onClick={() => setIsResModalOpen(true)} className="br-fab" title="Nuevo recurso">
                <Icon name="plus" size={26} stroke={2.6} />
              </button>
            </div>
        )}

        {/* ================= VISTA: AVISOS ================= */}
        {activeTab === 'avisos' && (
            <div key={`avisos-${activeSpaceId || 'none'}`} className="br-view-in" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px 96px' }}>
                <div className="br-meta" style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Icon name="bell" size={13} /> AVISOS DEL SALÓN
                </div>

                {notices.length === 0 ? (
                    <div className="br-card-soft br-card-in" style={{ padding: '24px 16px', textAlign: 'center' }}>
                      <div className="br-desc">No hay avisos. Pulsa + para publicar uno.</div>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {notices.map((n, idx) => {
                        const author = profilesMap[n.created_by];
                        const authorName = displayName(author);
                        const dateStr = new Date(n.created_at).toLocaleString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
                        const seenBy: string[] = n.seen_by || [];
                        const totalMembers = 5;
                        return (
                            <div key={n.id} className="br-card br-card-in" style={{ padding: '14px', borderColor: n.pinned ? 'var(--accent)' : 'var(--line)', animationDelay: `${Math.min(idx * 42, 260)}ms` }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '7px' }}>
                                {n.pinned && (
                                    <span className="br-chip br-chip-accent"><Icon name="pin" size={11} /> FIJADO</span>
                                )}
                                <span className={`br-chip ${seenBy.length >= totalMembers ? 'br-chip-ok' : ''}`}>
                                  <Icon name="eye" size={11} /> {seenBy.length}/{totalMembers}
                                </span>
                              </div>

                              <div className="br-title-lg" style={{ marginBottom: '6px' }}>{n.title}</div>

                              {n.content && (
                                  <div className="br-desc" style={{ whiteSpace: 'pre-wrap', marginBottom: '10px' }}>{n.content}</div>
                              )}

                              <div className="br-meta" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                <span>{authorName} · {dateStr}</span>
                              </div>

                              {seenBy.length > 0 && (
                                  <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', marginTop: '8px' }}>
                                    {seenBy.map((uid) => {
                                      const p = uid === session.user.id ? myProfile : profilesMap[uid];
                                      const av = avatarSrc(p?.avatar);
                                      return (
                                          <span key={uid} title={displayName(p, uid === session.user.id)} className="br-chip" style={{ padding: '2px 6px', fontSize: '9px' }}>
                                            {av && <img src={av} alt="" style={{ width: 14, height: 14, borderRadius: 4, objectFit: 'contain' }} />}
                                            {displayName(p, uid === session.user.id).split(' ')[0]}
                                          </span>
                                      );
                                    })}
                                  </div>
                              )}

                              <div style={{ display: 'flex', gap: '7px', marginTop: '12px' }}>
                                <button className="br-icon-btn" title="Editar aviso" onClick={() => openEditNotice(n)}>
                                  <Icon name="edit" size={15} />
                                </button>
                                <button className="br-icon-btn warn" title="Borrar aviso" onClick={() => deleteNotice(n.id)}>
                                  <Icon name="trash" size={15} />
                                </button>
                                <button className="br-icon-btn ok" title="Compartir por WhatsApp" onClick={() => shareToWhatsApp(`📢 AVISO: ${n.title}\n${n.content}`)}>
                                  <Icon name="whatsapp" size={15} />
                                </button>
                              </div>
                            </div>
                        );
                      })}
                    </div>
                )}
              </div>

              <button onClick={() => { setEditingNotice(null); setNewNoticeTitle(''); setNewNoticeContent(''); setNewNoticePinned(false); setIsNoticeModalOpen(true); }} className="br-fab" title="Nuevo aviso">
                <Icon name="plus" size={26} stroke={2.6} />
              </button>
            </div>
        )}

        {/* ================= VISTA: CHAT ================= */}
        {activeTab === 'chat' && (
            <div key={`chat-${activeSpaceId || 'none'}`} className="br-view-in" style={{ flex: 1, overflowY: 'auto', padding: '12px 14px 96px' }}>
              {!activeThread ? (
                  <>
                    <div className="br-meta" style={{ marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Icon name="chat" size={13} /> CONVERSACIONES
                    </div>
                    {threads.length === 0 ? (
                        <div className="br-card-soft br-card-in" style={{ padding: '24px 16px', textAlign: 'center' }}>
                          <div className="br-desc">Sin conversaciones. Pulsa + para crear una.</div>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                          {threads.map((thread, idx) => {
                            const c = thread.accent_color || '#58a9ff';
                            return (
                                <div key={thread.id} onClick={() => openThread(thread)} className="br-card br-card-in" style={{ padding: '14px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', animationDelay: `${Math.min(idx * 40, 240)}ms`, borderColor: c }}>
                                  <div style={{ minWidth: 0, borderLeft: `4px solid ${c}`, paddingLeft: '10px' }}>
                                    <div className={`br-title ${fontClass(thread.title_font)}`} style={{ color: c }}>{thread.title}</div>
                                    <div className="br-meta" style={{ marginTop: '4px' }}>Toca para abrir chat</div>
                                  </div>
                                  <div style={{ color: c, display: 'flex' }}><Icon name="chat" size={18} /></div>
                                </div>
                            );
                          })}
                        </div>
                    )}
                    <button onClick={openNewThreadModal} className="br-fab" title="Nueva conversación">
                      <Icon name="plus" size={26} stroke={2.6} />
                    </button>
                  </>
              ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 180px)' }}>
                    {(() => {
                      const c = activeThread.accent_color || 'var(--accent)';
                      return (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingBottom: '12px', borderBottom: `2px solid ${c}` }}>
                            <button onClick={() => { supabase.removeAllChannels(); setActiveThread(null); }} className="br-icon-btn accent" title="Volver" style={{ borderColor: c, color: c }}>
                              <Icon name="back" size={17} />
                            </button>
                            <div style={{ minWidth: 0, flex: 1 }}>
                              <div className={`br-title ${fontClass(activeThread.title_font)}`} style={{ color: c, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{activeThread.title}</div>
                              <div className="br-meta" style={{ marginTop: '2px' }}>CHAT EN VIVO</div>
                            </div>
                            <button onClick={() => openEditThreadModal(activeThread)} className="br-icon-btn" title="Editar hilo" style={{ borderColor: c, color: c }}>
                              <Icon name="edit" size={15} />
                            </button>
                            <button onClick={() => deleteThread(activeThread.id)} className="br-icon-btn warn" title="Borrar hilo">
                              <Icon name="trash" size={15} />
                            </button>
                          </div>
                      );
                    })()}

                    <div style={{ flex: 1, overflowY: 'auto', padding: '14px 0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {messages.map((msg) => {
                        const isMe = msg.user_id === session.user.id;
                        const sender = isMe ? myProfile : profilesMap[msg.user_id];
                        const senderName = displayName(sender, isMe);
                        const senderAvatar = avatarSrc(sender?.avatar);
                        const time = new Date(msg.created_at).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
                        return (
                            <div key={msg.id} className="br-msg-in" style={{ display: 'flex', gap: '8px', alignItems: 'flex-end', flexDirection: isMe ? 'row-reverse' : 'row' }}>
                              {senderAvatar
                                  ? <img src={senderAvatar} alt="" style={{ width: '30px', height: '30px', borderRadius: '9px', border: '1.4px solid var(--line)', objectFit: 'contain', flexShrink: 0, backgroundColor: 'var(--bg-1)' }} />
                                  : <div style={{ width: '30px', height: '30px', borderRadius: '9px', border: '1.4px solid var(--line)', backgroundColor: 'var(--bg-2)', flexShrink: 0 }} />}
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start', maxWidth: '78%' }}>
                                <div className="br-meta" style={{ fontSize: '9.5px', marginBottom: '3px' }}>{senderName} · {time}</div>
                                <div style={{ backgroundColor: isMe ? 'var(--accent-dim)' : 'var(--bg-2)', border: `1.5px solid ${isMe ? 'var(--accent)' : 'var(--line)'}`, padding: '10px 13px', borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px', fontSize: '14px', color: 'var(--text-hi)', wordBreak: 'break-word', boxShadow: 'var(--doodle-shadow-sm)' }}>
                                  {msg.content}
                                </div>
                              </div>
                            </div>
                        );
                      })}
                      <div ref={messagesEndRef} />
                    </div>

                    <form onSubmit={sendMessage} style={{ display: 'flex', gap: '8px', paddingTop: '10px', borderTop: '1.5px solid var(--line-soft)' }}>
                      <input type="text" className="br-input" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Escribe un mensaje..." style={{ borderRadius: 14 }} />
                      <button type="submit" className="br-icon-btn accent" title="Enviar" style={{ width: 44, height: 44, borderRadius: 14 }}>
                        <Icon name="send" size={18} />
                      </button>
                    </form>
                  </div>
              )}
            </div>
        )}

        {/* ================= VISTA: PERFIL ================= */}
        {activeTab === 'perfil' && (
            <div className="br-view-in" style={{ flex: 1, overflowY: 'auto', padding: '14px 14px 96px' }}>
              <div className="br-meta" style={{ marginBottom: '10px' }}>▸ MI CUENTA</div>

              <div className="br-card" style={{ padding: '16px', marginBottom: '18px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                  {avatarSrc(myProfile?.avatar)
                      ? <img src={avatarSrc(myProfile?.avatar)!} alt="avatar" style={{ width: '52px', height: '52px', borderRadius: '14px', border: '1.8px solid var(--accent)', objectFit: 'contain', backgroundColor: 'var(--bg-1)' }} />
                      : <div style={{ width: '52px', height: '52px', borderRadius: '14px', border: '1.5px dashed var(--line)', backgroundColor: 'var(--bg-1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-low)' }}><Icon name="user" size={22} /></div>}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="br-title">{myProfile?.username || 'Sin nombre'}</div>
                    <div className="br-meta" style={{ marginTop: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{session.user.email}</div>
                  </div>
                </div>

                <div className="br-meta" style={{ marginBottom: '6px' }}>NOMBRE DE USUARIO</div>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '18px' }}>
                  <input type="text" className="br-input" value={profileUsername} onChange={(e) => setProfileUsername(e.target.value)} maxLength={24} placeholder="Tu nombre" />
                  <button onClick={saveUsername} disabled={isSavingProfile} className="br-icon-btn accent" title="Guardar nombre" style={{ width: 44, height: 44, borderRadius: 12 }}>
                    <Icon name="check" size={19} />
                  </button>
                </div>

                <div className="br-meta" style={{ marginBottom: '8px' }}>ELIGE TU AVATAR ({avatarOptions.length})</div>
                {avatarOptions.length === 0 ? (
                    <div className="br-desc">&gt; No hay avatares disponibles.</div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                      {avatarOptions.map((file) => {
                        const selected = myProfile?.avatar === file;
                        return (
                            <button key={file} type="button" onClick={() => selectAvatar(file)} title={file}
                                    style={{ padding: '6px', backgroundColor: selected ? 'var(--accent-dim)' : 'var(--bg-1)', border: `1.6px solid ${selected ? 'var(--accent)' : 'var(--line-soft)'}`, borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: selected ? 'var(--doodle-shadow-sm)' : 'none', transition: 'transform 0.14s var(--ease-out), border-color 0.16s ease' }}>
                              <img src={`/avatars/${file}`} alt={file} loading="lazy" style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'contain' }} />
                            </button>
                        );
                      })}
                    </div>
                )}
              </div>

              {activeSpaceId && (
                  <>
                    <div className="br-meta" style={{ marginBottom: '8px' }}>▸ NOMBRE DEL ESPACIO ACTUAL</div>
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
                      <input type="text" className="br-input" value={spaceName} onChange={(e) => setSpaceName(e.target.value)} maxLength={40} placeholder="Ej: Salón 4° ITIC" />
                      <button onClick={saveSpaceName} disabled={isSavingSpace} className="br-icon-btn accent" title="Guardar espacio" style={{ width: 44, height: 44, borderRadius: 12 }}>
                        <Icon name="check" size={19} />
                      </button>
                    </div>
                  </>
              )}

              <div className="br-meta" style={{ marginBottom: '8px' }}>▸ INVITACIONES PENDIENTES</div>
              {pendingInvites.length === 0 ? (
                  <div className="br-card-soft" style={{ padding: '14px', marginBottom: '18px' }}>
                    <div className="br-desc">No tienes invitaciones pendientes.</div>
                  </div>
              ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '18px' }}>
                    {pendingInvites.map(inv => (
                        <div key={inv.space_id} className="br-card br-card-in" style={{ padding: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                          <div className="br-title" style={{ fontSize: 15 }}>{inv.spaces?.name || 'Espacio privado'}</div>
                          <button onClick={() => acceptInvite(inv.space_id)} className="br-pill-btn primary">
                            <Icon name="check" size={14} /> Aceptar
                          </button>
                        </div>
                    ))}
                  </div>
              )}

              <button onClick={handleLogout} className="br-pill-btn warn" style={{ width: '100%', justifyContent: 'center', marginTop: '16px', padding: '12px' }}>
                Cerrar sesión
              </button>
            </div>
        )}

        {/* Nav inferior con iconos animados */}
        <div className="br-nav">
          <div onClick={() => { setActiveTab('agenda'); setActiveThread(null); }} className={`br-nav-item ${activeTab === 'agenda' ? 'active' : ''}`}>
            <span className="br-nav-icon"><Icon name="calendar" size={18} /></span>
            <span>Agenda</span>
            {urgentTasks.length > 0 && <span className="br-urgent-dot" />}
          </div>
          <div onClick={() => { setActiveTab('recursos'); setActiveThread(null); }} className={`br-nav-item ${activeTab === 'recursos' ? 'active' : ''}`}>
            <span className="br-nav-icon"><Icon name="book" size={18} /></span>
            <span>Recursos</span>
          </div>
          <div onClick={() => { setActiveTab('avisos'); setActiveThread(null); }} className={`br-nav-item ${activeTab === 'avisos' ? 'active' : ''}`}>
            <span className="br-nav-icon"><Icon name="bell" size={18} /></span>
            <span>Avisos</span>
          </div>
          <div onClick={() => { setActiveTab('chat'); }} className={`br-nav-item ${activeTab === 'chat' ? 'active' : ''}`}>
            <span className="br-nav-icon"><Icon name="chat" size={18} /></span>
            <span>Chat</span>
          </div>
        </div>

        {/* MODAL INVITAR */}
        {isInviteModalOpen && (
            <div className="br-sheet-backdrop" onClick={() => setIsInviteModalOpen(false)}>
              <div className="br-sheet" onClick={(e) => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div className="br-title-lg" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Icon name="invite" size={20} /> Invitar al espacio
                  </div>
                  <button className="br-icon-btn" onClick={() => setIsInviteModalOpen(false)}><Icon name="close" size={16} /></button>
                </div>
                <form onSubmit={handleInvite}>
                  <div className="br-meta" style={{ marginBottom: '6px' }}>CORREO DE LA COMPAÑERA</div>
                  <input autoFocus type="email" className="br-input" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} required placeholder="amiga@correo.com" />
                  <div style={{ display: 'flex', gap: '8px', marginTop: '18px' }}>
                    <button type="button" onClick={() => setIsInviteModalOpen(false)} className="br-pill-btn" style={{ flex: 1, justifyContent: 'center' }}>Cancelar</button>
                    <button type="submit" disabled={loading} className="br-pill-btn primary" style={{ flex: 1, justifyContent: 'center' }}>
                      <Icon name="send" size={14} /> Invitar
                    </button>
                  </div>
                </form>
              </div>
            </div>
        )}

        {/* MODAL TAREA */}
        {isTaskModalOpen && (
            <div className="br-sheet-backdrop" onClick={closeTaskModal}>
              <div className="br-sheet" onClick={(e) => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div className="br-title-lg">{editingTask ? 'Editar tarea' : 'Nueva tarea / proyecto'}</div>
                  <button className="br-icon-btn" onClick={closeTaskModal}><Icon name="close" size={16} /></button>
                </div>

                <form onSubmit={handleSaveTask}>
                  <div style={{ display: 'flex', gap: '6px', marginBottom: '14px' }}>
                    {(['tarea', 'proyecto', 'examen'] as const).map(k => (
                        <button key={k} type="button" onClick={() => setNewTaskKind(k)} className={`br-chip ${newTaskKind === k ? 'br-chip-accent' : ''}`} style={{ flex: 1, justifyContent: 'center', padding: '9px', cursor: 'pointer' }}>
                          {k.toUpperCase()}
                        </button>
                    ))}
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <div className="br-meta" style={{ marginBottom: '5px' }}>TÍTULO</div>
                    <input autoFocus type="text" className="br-input" value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} required placeholder="Ej: Práctica 3 POO" />
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <div className="br-meta" style={{ marginBottom: '5px' }}>MATERIA (OPCIONAL)</div>
                    <input type="text" list="subjects-list" className="br-input" value={newTaskSubject} onChange={(e) => setNewTaskSubject(e.target.value)} placeholder="Ej: Programación web I" />
                    <datalist id="subjects-list">
                      {SUBJECTS.map(s => <option key={s} value={s} />)}
                    </datalist>
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <div className="br-meta" style={{ marginBottom: '5px' }}>FECHA LÍMITE (OPCIONAL)</div>
                    <input type="date" className="br-input" value={newTaskDueDate} onChange={(e) => setNewTaskDueDate(e.target.value)} />
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <div className="br-meta" style={{ marginBottom: '5px' }}>DETALLES (OPCIONAL)</div>
                    <textarea className="br-input" value={newTaskDescription} onChange={(e) => setNewTaskDescription(e.target.value)} rows={3} placeholder="Instrucciones, GitHub, páginas..." style={{ resize: 'vertical' }} />
                  </div>

                  <div style={{ display: 'flex', gap: '8px', marginTop: '18px' }}>
                    <button type="button" onClick={closeTaskModal} className="br-pill-btn" style={{ flex: 1, justifyContent: 'center' }}>Cancelar</button>
                    <button type="submit" disabled={loading} className="br-pill-btn primary" style={{ flex: 1, justifyContent: 'center' }}>{editingTask ? 'Guardar' : 'Crear'}</button>
                  </div>
                </form>
              </div>
            </div>
        )}

        {/* MODAL RECURSO */}
        {isResModalOpen && (
            <div className="br-sheet-backdrop" onClick={() => setIsResModalOpen(false)}>
              <div className="br-sheet" onClick={(e) => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div className="br-title-lg">Nuevo recurso</div>
                  <button className="br-icon-btn" onClick={() => setIsResModalOpen(false)}><Icon name="close" size={16} /></button>
                </div>

                <form onSubmit={handleCreateResource}>
                  <div style={{ marginBottom: '12px' }}>
                    <div className="br-meta" style={{ marginBottom: '5px' }}>MATERIA</div>
                    <select className="br-input" value={newResSubject} onChange={(e) => setNewResSubject(e.target.value)}>
                      {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>

                  <div style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
                    {(['pdf', 'repo', 'drive', 'link'] as const).map(k => (
                        <button key={k} type="button" onClick={() => setNewResKind(k)} className={`br-chip ${newResKind === k ? 'br-chip-accent' : ''}`} style={{ flex: 1, justifyContent: 'center', padding: '8px', cursor: 'pointer' }}>
                          {k.toUpperCase()}
                        </button>
                    ))}
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <div className="br-meta" style={{ marginBottom: '5px' }}>TÍTULO</div>
                    <input autoFocus type="text" className="br-input" value={newResTitle} onChange={(e) => setNewResTitle(e.target.value)} required placeholder="Ej: Guía de examen / Repo práctica 2" />
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <div className="br-meta" style={{ marginBottom: '5px' }}>ENLACE (DRIVE, GITHUB, PDF...)</div>
                    <input type="url" className="br-input" value={newResUrl} onChange={(e) => setNewResUrl(e.target.value)} required placeholder="https://..." />
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <div className="br-meta" style={{ marginBottom: '5px' }}>NOTA CORTA (OPCIONAL)</div>
                    <input type="text" className="br-input" value={newResNote} onChange={(e) => setNewResNote(e.target.value)} placeholder="Ej: Solo capítulo 3" />
                  </div>

                  <div style={{ display: 'flex', gap: '8px', marginTop: '18px' }}>
                    <button type="button" onClick={() => setIsResModalOpen(false)} className="br-pill-btn" style={{ flex: 1, justifyContent: 'center' }}>Cancelar</button>
                    <button type="submit" disabled={loading} className="br-pill-btn primary" style={{ flex: 1, justifyContent: 'center' }}>Guardar</button>
                  </div>
                </form>
              </div>
            </div>
        )}

        {/* MODAL AVISO */}
        {isNoticeModalOpen && (
            <div className="br-sheet-backdrop" onClick={closeNoticeModal}>
              <div className="br-sheet" onClick={(e) => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div className="br-title-lg">{editingNotice ? 'Editar aviso' : 'Nuevo aviso'}</div>
                  <button className="br-icon-btn" onClick={closeNoticeModal}><Icon name="close" size={16} /></button>
                </div>

                <form onSubmit={handleSaveNotice}>
                  <div style={{ marginBottom: '12px' }}>
                    <div className="br-meta" style={{ marginBottom: '5px' }}>TÍTULO</div>
                    <input autoFocus type="text" className="br-input" value={newNoticeTitle} onChange={(e) => setNewNoticeTitle(e.target.value)} required placeholder="Ej: No hay clase de redes mañana" />
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <div className="br-meta" style={{ marginBottom: '5px' }}>CONTENIDO</div>
                    <textarea className="br-input" value={newNoticeContent} onChange={(e) => setNewNoticeContent(e.target.value)} rows={4} placeholder="Detalles del aviso..." style={{ resize: 'vertical' }} />
                  </div>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--mono)', fontSize: '11px', color: 'var(--text-mid)', marginBottom: '10px', cursor: 'pointer' }}>
                    <input type="checkbox" checked={newNoticePinned} onChange={(e) => setNewNoticePinned(e.target.checked)} />
                    Fijar arriba en Avisos
                  </label>

                  <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                    <button type="button" onClick={closeNoticeModal} className="br-pill-btn" style={{ flex: 1, justifyContent: 'center' }}>Cancelar</button>
                    <button type="submit" disabled={loading} className="br-pill-btn primary" style={{ flex: 1, justifyContent: 'center' }}>{editingNotice ? 'Guardar' : 'Publicar'}</button>
                  </div>
                </form>
              </div>
            </div>
        )}

        {/* MODAL HILO */}
        {isThreadModalOpen && (
            <div className="br-sheet-backdrop" onClick={closeThreadModal}>
              <div className="br-sheet" onClick={(e) => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div className="br-title-lg">{editingThread ? 'Editar conversación' : 'Nueva conversación'}</div>
                  <button className="br-icon-btn" onClick={closeThreadModal}><Icon name="close" size={16} /></button>
                </div>

                <form onSubmit={handleCreateThread}>
                  <div style={{ marginBottom: '14px' }}>
                    <div className="br-meta" style={{ marginBottom: '5px' }}>TÍTULO</div>
                    <input
                        autoFocus
                        type="text"
                        className="br-input"
                        value={newThreadTitle}
                        onChange={(e) => setNewThreadTitle(e.target.value)}
                        required
                        placeholder="Ej: General, Proyecto redes..."
                        style={{ borderColor: newThreadColor, fontFamily: newThreadFont === 'serif' ? 'Playfair Display, serif' : newThreadFont === 'retro' ? 'Press Start 2P, monospace' : newThreadFont === 'mono' ? 'JetBrains Mono, monospace' : 'Space Grotesk, sans-serif' }}
                    />
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <div className="br-meta" style={{ marginBottom: '6px' }}>TIPOGRAFÍA DEL TÍTULO</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
                      {THREAD_FONTS.map(f => {
                        const active = newThreadFont === f.id;
                        return (
                            <button
                                key={f.id}
                                type="button"
                                onClick={() => setNewThreadFont(f.id)}
                                className={`br-chip ${active ? 'br-chip-accent' : ''}`}
                                style={{ justifyContent: 'center', padding: '9px 4px', cursor: 'pointer', borderColor: active ? newThreadColor : undefined, color: active ? newThreadColor : undefined }}
                            >
                              <span className={fontClass(f.id)} style={{ fontSize: f.id === 'retro' ? 8 : 11 }}>{f.label}</span>
                            </button>
                        );
                      })}
                    </div>
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <div className="br-meta" style={{ marginBottom: '6px' }}>COLOR DEL HILO</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px' }}>
                      {THREAD_COLORS.map(col => {
                        const active = newThreadColor === col;
                        return (
                            <button
                                key={col}
                                type="button"
                                onClick={() => setNewThreadColor(col)}
                                title={col}
                                style={{
                                  height: 32,
                                  borderRadius: 10,
                                  backgroundColor: col,
                                  border: active ? '3px solid #f4f9ff' : '2px solid var(--bg-0)',
                                  boxShadow: active ? `0 0 0 2px ${col}` : 'none',
                                  cursor: 'pointer',
                                }}
                            />
                        );
                      })}
                    </div>
                  </div>

                  <div style={{ marginTop: '14px', padding: '10px 12px', borderRadius: 12, border: `1.5px solid ${newThreadColor}`, backgroundColor: 'var(--bg-2)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: newThreadColor, flexShrink: 0 }} />
                    <span className={`br-title ${fontClass(newThreadFont)}`} style={{ color: newThreadColor, fontSize: newThreadFont === 'retro' ? 13 : 17 }}>
                      {newThreadTitle.trim() || 'Vista previa del hilo'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', marginTop: '18px' }}>
                    <button type="button" onClick={closeThreadModal} className="br-pill-btn" style={{ flex: 1, justifyContent: 'center' }}>Cancelar</button>
                    <button type="submit" disabled={loading} className="br-pill-btn primary" style={{ flex: 1, justifyContent: 'center', backgroundColor: newThreadColor, borderColor: newThreadColor }}>
                      {editingThread ? 'Guardar' : 'Crear'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
        )}
      </div>
  );
}