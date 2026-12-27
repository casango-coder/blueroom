"use client";

import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';

export default function Home() {
  const [session, setSession] = useState<any>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [activeTab, setActiveTab] = useState<'tareas' | 'hilos' | 'perfil'>('tareas');
  const [spaces, setSpaces] = useState<any[]>([]);
  const [activeSpaceId, setActiveSpaceId] = useState<string | null>(null);

  // Tareas
  const [tasks, setTasks] = useState<any[]>([]);
  const [checks, setChecks] = useState<any[]>([]);

  // Hilos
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
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isThreadModalOpen, setIsThreadModalOpen] = useState(false);

  // Formularios
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskType, setNewTaskType] = useState<'simple' | 'progressive'>('simple');
  const [newTaskDays, setNewTaskDays] = useState(20);
  const [newThreadTitle, setNewThreadTitle] = useState('');

  const getToday = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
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
    } else {
      supabase.removeAllChannels();
      setSpaces([]); setActiveSpaceId(null); setTasks([]); setChecks([]);
      setThreads([]); setActiveThread(null); setMessages([]);
      setPendingInvites([]); setActiveTab('tareas');
    }
  }, [session?.user.id]);

  const loadSpaces = async () => {
    const { data } = await supabase.from('spaces').select('*');
    if (data && data.length > 0) {
      setSpaces(data);
      const main = data.find((s: any) => s.type === 'main') || data[0];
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

  const loadSpaceData = async (spaceId: string) => {
    if (!session) return;

    const { data: tasksData } = await supabase.from('tasks').select('*').eq('space_id', spaceId).order('created_at', { ascending: false });
    if (tasksData) {
      setTasks(tasksData);
      const taskIds = tasksData.filter(t => t.type === 'progressive').map(t => t.id);
      if (taskIds.length > 0) {
        const { data: checksData } = await supabase.from('task_checks').select('*').in('task_id', taskIds).eq('user_id', session.user.id);
        setChecks(checksData || []);
      } else { setChecks([]); }
    }

    const { data: threadsData } = await supabase.from('threads').select('*').eq('space_id', spaceId).order('created_at', { ascending: false });
    if (threadsData) setThreads(threadsData);
  };

  const handleSpaceClick = (id: string) => {
    supabase.removeAllChannels();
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
    await Promise.all([loadSpaces(), loadInvites()]);
  };

  // ---- LÓGICA DE TAREAS ----
  const toggleSimpleTask = async (taskId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'done' ? 'open' : 'done';
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
    await supabase.from('tasks').update({ status: newStatus }).eq('id', taskId);
  };

  const toggleHabitCheck = async (taskId: string) => {
    const today = getToday();
    const existingCheck = checks.find(c => c.task_id === taskId && c.check_date === today);
    if (existingCheck) {
      setChecks(prev => prev.filter(c => c.id !== existingCheck.id));
      await supabase.from('task_checks').delete().eq('id', existingCheck.id);
    } else {
      const newCheck = { id: crypto.randomUUID(), task_id: taskId, user_id: session.user.id, check_date: today };
      setChecks(prev => [...prev, newCheck]);
      await supabase.from('task_checks').upsert(newCheck, { onConflict: 'task_id,user_id,check_date' });
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !activeSpaceId) return;
    setLoading(true);
    const { error } = await supabase.from('tasks').insert({
      space_id: activeSpaceId, title: newTaskTitle, type: newTaskType,
      target_days: newTaskType === 'progressive' ? newTaskDays : null, created_by: session.user.id
    });

    if (error) alert("Error al crear tarea: " + error.message);
    else {
      setNewTaskTitle(''); setNewTaskType('simple'); setIsModalOpen(false);
      loadSpaceData(activeSpaceId);
    }
    setLoading(false);
  };

  // ---- LÓGICA DE HILOS ----
  const handleCreateThread = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newThreadTitle.trim()) return;
    if (!activeSpaceId) { alert("Tu cuenta no tiene ningún espacio activo."); return; }
    setLoading(true);

    const { error } = await supabase.from('threads').insert({
      space_id: activeSpaceId, title: newThreadTitle, created_by: session.user.id
    });

    if (error) alert("Error al crear hilo: " + error.message);
    else {
      setNewThreadTitle(''); setIsThreadModalOpen(false);
      loadSpaceData(activeSpaceId);
    }
    setLoading(false);
  };

  const openThread = async (thread: any) => {
    await supabase.removeAllChannels();
    setActiveThread(thread);
    const { data } = await supabase.from('messages').select('*').eq('thread_id', thread.id).order('created_at', { ascending: true });
    setMessages(data || []);
    setTimeout(scrollToBottom, 100);

    supabase.channel(`thread_${thread.id}`)
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `thread_id=eq.${thread.id}` },
            (payload) => {
              setMessages((prev) => {
                if (prev.find(m => m.id === payload.new.id)) return prev;
                return [...prev, payload.new];
              });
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

  // ---- AUTENTICACIÓN ----
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setErrorMsg('');
    let result = isSignUp
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });
    if (result.error) setErrorMsg(result.error.message);
    else if (isSignUp && !result.data.session) setErrorMsg('Cuenta creada. Revisa tu correo para confirmarla.');
    setLoading(false);
  };

  const handleLogout = async () => { await supabase.auth.signOut(); };

  if (isAuthLoading) return <div style={{ width: '100%', height: '100vh', backgroundColor: 'var(--bg-0)' }}></div>;

  if (!session) {
    return (
        <div style={{ width: '100%', height: '100vh', backgroundColor: 'var(--bg-0)', display: 'flex', flexDirection: 'column', padding: '24px', justifyContent: 'center' }}>
          <div style={{ width: '100%', maxWidth: '400px', margin: '0 auto' }}>
            <div style={{ fontFamily: 'var(--mono)', fontSize: '24px', letterSpacing: '2px', marginBottom: '8px', textAlign: 'center' }}>BlueRoom<span style={{ color: 'var(--accent)' }}>▮</span></div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: '11px', color: 'var(--text-mid)', textTransform: 'uppercase', letterSpacing: '1px', textAlign: 'center', marginBottom: '40px' }}>{isSignUp ? 'Crear nueva cuenta' : 'Ingresar al sistema'}</div>
            <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div><div style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-mid)', marginBottom: '6px' }}>CORREO</div><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ width: '100%', backgroundColor: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: '4px', padding: '12px', color: 'var(--text-hi)', outline: 'none' }} /></div>
              <div><div style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-mid)', marginBottom: '6px' }}>CONTRASEÑA</div><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ width: '100%', backgroundColor: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: '4px', padding: '12px', color: 'var(--text-hi)', outline: 'none' }} /></div>
              {errorMsg && <div style={{ color: 'var(--warn)', fontSize: '12px', fontFamily: 'var(--mono)' }}>{errorMsg}</div>}
              <button type="submit" disabled={loading} style={{ backgroundColor: 'var(--accent)', border: 'none', color: 'var(--bg-0)', fontFamily: 'var(--mono)', fontWeight: 'bold', fontSize: '12px', textTransform: 'uppercase', padding: '14px', borderRadius: '4px', marginTop: '10px', cursor: 'pointer' }}>{loading ? 'Cargando...' : (isSignUp ? 'Registrarse' : 'Entrar')}</button>
            </form>
            <button onClick={() => setIsSignUp(!isSignUp)} style={{ background: 'none', border: 'none', color: 'var(--text-mid)', fontFamily: 'var(--mono)', fontSize: '10px', marginTop: '20px', cursor: 'pointer', textDecoration: 'underline', width: '100%' }}>{isSignUp ? 'Ya tengo cuenta, quiero entrar' : 'No tengo cuenta, quiero registrarme'}</button>
          </div>
        </div>
    );
  }

  return (
      <div style={{ width: '100%', height: '100vh', backgroundColor: 'var(--bg-0)', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>

        {/* Banner de Invitaciones Pendientes */}
        {pendingInvites.length > 0 && activeTab !== 'perfil' && (
            <div style={{ backgroundColor: 'var(--accent)', color: 'var(--bg-0)', padding: '8px 16px', fontFamily: 'var(--mono)', fontSize: '11px', fontWeight: 'bold', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Tienes {pendingInvites.length} invitación(es) pendiente(s)</span>
              <span onClick={() => setActiveTab('perfil')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>Ver</span>
            </div>
        )}

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', borderBottom: '1px solid var(--line)' }}>
          <div style={{ fontFamily: 'var(--mono)', fontSize: '14px', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '2px' }}>BlueRoom<span style={{ color: 'var(--accent)' }}>▮</span></div>

          {/* Botón de Invitar (Solo visible en Tareas/Hilos si estás en un espacio) */}
          {activeTab !== 'perfil' && activeSpaceId && (
              <button onClick={() => setIsInviteModalOpen(true)} style={{ background: 'none', border: '1px solid var(--line)', color: 'var(--text-mid)', fontFamily: 'var(--mono)', fontSize: '10px', textTransform: 'uppercase', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer' }}>
                + Invitar
              </button>
          )}
        </div>

        {/* Tabs de Espacios */}
        {!activeThread && activeTab !== 'perfil' && (
            <div style={{ display: 'flex', borderBottom: '1px solid var(--line)', overflowX: 'auto', alignItems: 'stretch' }}>
              {spaces.map((space) => {
                const isActive = activeSpaceId === space.id;
                return (
                    <button key={space.id} onClick={() => handleSpaceClick(space.id)} style={{ background: 'none', border: 'none', borderBottom: isActive ? '2px solid var(--accent)' : '2px solid transparent', color: isActive ? 'var(--accent)' : 'var(--text-mid)', padding: '16px 14px', fontFamily: 'var(--mono)', fontSize: '11px', letterSpacing: '1px', textTransform: 'uppercase', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                      {isActive ? '▸ ' : ''}{space.name}
                    </button>
                );
              })}
            </div>
        )}

        {/* ================= VISTA: TAREAS ================= */}
        {activeTab === 'tareas' && (
            <>
              <div style={{ padding: '12px 16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', backgroundColor: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: '4px', height: '36px', padding: '0 10px', gap: '8px' }}>
                  <span style={{ color: 'var(--accent)', fontFamily: 'var(--mono)' }}>&gt;</span>
                  <input type="text" placeholder="Buscar tarea..." style={{ background: 'none', border: 'none', outline: 'none', color: 'var(--text-hi)', fontSize: '13px', flex: 1 }} />
                </div>
              </div>

              <div style={{ flex: 1, overflowY: 'auto', padding: '0 16px 80px' }}>
                <div style={{ fontFamily: 'var(--mono)', fontSize: '10px', letterSpacing: '1.5px', color: 'var(--text-mid)', textTransform: 'uppercase', margin: '20px 0 10px' }}>▸ Tareas</div>

                {tasks.length === 0 ? (
                    <div style={{ fontFamily: 'var(--mono)', fontSize: '11px', color: 'var(--text-mid)', marginTop: '20px', textAlign: 'center' }}>&gt; No hay tareas en este espacio.</div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {tasks.map(task => {
                        const isDone = task.status === 'done';
                        const isProgressive = task.type === 'progressive';
                        const taskChecks = checks.filter(c => c.task_id === task.id);
                        const hasCheckedToday = taskChecks.some(c => c.check_date === getToday());
                        const totalChecks = taskChecks.length;

                        return (
                            <div key={task.id} style={{ backgroundColor: 'var(--bg-2)', border: '1px solid var(--line)', borderRadius: '4px', padding: '14px', opacity: isDone && !isProgressive ? 0.5 : 1 }}>
                              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                                {!isProgressive && (
                                    <div onClick={() => toggleSimpleTask(task.id, task.status)} style={{ width: '16px', height: '16px', border: '1px solid var(--accent)', borderRadius: '2px', flexShrink: 0, marginTop: '2px', cursor: 'pointer', backgroundColor: isDone ? 'var(--accent)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                      {isDone && <span style={{ color: 'var(--bg-0)', fontSize: '11px', fontWeight: 'bold' }}>✓</span>}
                                    </div>
                                )}
                                <div style={{ flex: 1 }}>
                                  <div style={{ fontSize: '14px', color: 'var(--text-hi)', textDecoration: (isDone && !isProgressive) ? 'line-through' : 'none' }}>{task.title}</div>
                                  <div style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-mid)', textTransform: 'uppercase', marginTop: '4px' }}>{isProgressive ? `Hábito · Meta: ${task.target_days} días` : 'Tarea simple'}</div>
                                </div>
                              </div>
                              {isProgressive && (
                                  <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px dashed var(--line)' }}>
                                    <div style={{ display: 'flex', gap: '3px', flexWrap: 'wrap', marginBottom: '10px' }}>
                                      {[...Array(task.target_days)].map((_, i) => (
                                          <div key={i} style={{ width: '10px', height: '10px', borderRadius: '1px', border: '1px solid var(--line)', backgroundColor: i < totalChecks ? 'var(--ok)' : 'transparent', borderColor: i < totalChecks ? 'var(--ok)' : 'var(--line)', boxShadow: i < totalChecks ? '0 0 4px rgba(61,220,151,.4)' : 'none' }} />
                                      ))}
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                      <div style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--ok)' }}>{totalChecks} / {task.target_days}</div>
                                      <button onClick={() => toggleHabitCheck(task.id)} style={{ backgroundColor: hasCheckedToday ? 'transparent' : 'var(--accent-dim)', border: `1px solid ${hasCheckedToday ? 'var(--ok)' : 'var(--accent)'}`, color: hasCheckedToday ? 'var(--ok)' : 'var(--text-hi)', fontFamily: 'var(--mono)', fontSize: '10px', textTransform: 'uppercase', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}>
                                        {hasCheckedToday ? '✓ Hecho hoy' : 'Marcar hoy'}
                                      </button>
                                    </div>
                                  </div>
                              )}
                            </div>
                        );
                      })}
                    </div>
                )}
              </div>
              <button onClick={() => setIsModalOpen(true)} style={{ position: 'absolute', bottom: '80px', right: '16px', width: '52px', height: '52px', backgroundColor: 'var(--accent)', color: 'var(--bg-0)', border: 'none', borderRadius: '50%', fontSize: '24px', cursor: 'pointer', boxShadow: '0 0 16px rgba(77,163,255,.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>+</button>
            </>
        )}

        {/* ================= VISTA: HILOS ================= */}
        {activeTab === 'hilos' && (
            <div style={{ flex: 1, overflowY: 'auto', padding: '0 16px 80px' }}>
              {!activeThread ? (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '20px 0 10px' }}>
                      <div style={{ fontFamily: 'var(--mono)', fontSize: '10px', letterSpacing: '1.5px', color: 'var(--text-mid)', textTransform: 'uppercase' }}>▸ Hilos de conversación</div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      {threads.length === 0 ? (
                          <div style={{ fontFamily: 'var(--mono)', fontSize: '11px', color: 'var(--text-mid)', textAlign: 'center', marginTop: '20px' }}>&gt; No hay hilos en este espacio.</div>
                      ) : (
                          threads.map(thread => (
                              <div key={thread.id} onClick={() => openThread(thread)} style={{ padding: '16px 0', borderBottom: '1px solid var(--line)', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                  <div style={{ fontSize: '14px', color: 'var(--text-hi)', fontWeight: 600 }}>{thread.title}</div>
                                  <div style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-mid)', textTransform: 'uppercase', marginTop: '4px' }}>Toca para abrir</div>
                                </div>
                                <div style={{ color: 'var(--text-mid)', fontFamily: 'var(--mono)' }}>›</div>
                              </div>
                          ))
                      )}
                    </div>
                    <button onClick={() => setIsThreadModalOpen(true)} style={{ position: 'absolute', bottom: '80px', right: '16px', width: '52px', height: '52px', backgroundColor: 'var(--accent)', color: 'var(--bg-0)', border: 'none', borderRadius: '50%', fontSize: '24px', cursor: 'pointer', boxShadow: '0 0 16px rgba(77,163,255,.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>+</button>
                  </>
              ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '16px 0', borderBottom: '1px solid var(--line)' }}>
                      <button onClick={() => { supabase.removeAllChannels(); setActiveThread(null); }} style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: '18px', cursor: 'pointer' }}>←</button>
                      <div>
                        <div style={{ fontFamily: 'var(--mono)', fontSize: '13px', letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--text-hi)' }}>{activeThread.title}</div>
                        <div style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-mid)' }}>[CHAT]</div>
                      </div>
                    </div>
                    <div style={{ flex: 1, overflowY: 'auto', padding: '16px 0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      {messages.map((msg) => {
                        const isMe = msg.user_id === session.user.id;
                        const time = new Date(msg.created_at).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
                        return (
                            <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start', paddingLeft: isMe ? '20px' : '0', paddingRight: isMe ? '0' : '20px' }}>
                              <div style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-mid)', marginBottom: '4px' }}>{isMe ? 'TÚ' : 'OTRO'} · {time}</div>
                              <div style={{ backgroundColor: isMe ? 'var(--accent-dim)' : 'var(--bg-2)', border: `1px solid ${isMe ? 'var(--accent)' : 'var(--line)'}`, padding: '10px 14px', borderRadius: '4px', fontSize: '14px', color: 'var(--text-hi)' }}>{msg.content}</div>
                            </div>
                        );
                      })}
                      <div ref={messagesEndRef} />
                    </div>
                    <form onSubmit={sendMessage} style={{ display: 'flex', gap: '8px', padding: '12px 0', borderTop: '1px solid var(--line)' }}>
                      <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Escribe un mensaje..." style={{ flex: 1, backgroundColor: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: '4px', padding: '12px', color: 'var(--text-hi)', outline: 'none' }} />
                      <button type="submit" style={{ backgroundColor: 'var(--accent)', border: 'none', color: 'var(--bg-0)', fontWeight: 'bold', padding: '0 16px', borderRadius: '4px', cursor: 'pointer' }}>↑</button>
                    </form>
                  </div>
              )}
            </div>
        )}

        {/* ================= VISTA: PERFIL ================= */}
        {activeTab === 'perfil' && (
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 16px 80px' }}>
              <div style={{ fontFamily: 'var(--mono)', fontSize: '10px', letterSpacing: '1.5px', color: 'var(--text-mid)', textTransform: 'uppercase', marginBottom: '16px' }}>▸ Mi cuenta</div>

              <div style={{ backgroundColor: 'var(--bg-2)', border: '1px solid var(--line)', padding: '16px', borderRadius: '4px', marginBottom: '24px' }}>
                <div style={{ fontFamily: 'var(--mono)', fontSize: '14px', color: 'var(--text-hi)' }}>{session.user.email}</div>
                <div style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-mid)', marginTop: '4px' }}>Sesión iniciada</div>
              </div>

              <div style={{ fontFamily: 'var(--mono)', fontSize: '10px', letterSpacing: '1.5px', color: 'var(--text-mid)', textTransform: 'uppercase', marginBottom: '16px' }}>▸ Invitaciones pendientes</div>

              {pendingInvites.length === 0 ? (
                  <div style={{ fontFamily: 'var(--mono)', fontSize: '11px', color: 'var(--text-mid)' }}>&gt; No tienes invitaciones pendientes.</div>
              ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {pendingInvites.map(inv => (
                        <div key={inv.space_id} style={{ backgroundColor: 'var(--bg-1)', border: '1px solid var(--accent)', padding: '16px', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div style={{ fontSize: '14px', color: 'var(--text-hi)' }}>{inv.spaces?.name || 'Espacio privado'}</div>
                          <button onClick={() => acceptInvite(inv.space_id)} style={{ backgroundColor: 'var(--accent)', border: 'none', color: 'var(--bg-0)', fontFamily: 'var(--mono)', fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', padding: '8px 12px', borderRadius: '4px', cursor: 'pointer' }}>Aceptar</button>
                        </div>
                    ))}
                  </div>
              )}

              <button onClick={handleLogout} style={{ width: '100%', marginTop: '40px', backgroundColor: 'transparent', border: '1px solid var(--warn)', color: 'var(--warn)', fontFamily: 'var(--mono)', fontSize: '11px', textTransform: 'uppercase', padding: '12px', borderRadius: '4px', cursor: 'pointer' }}>
                Cerrar sesión
              </button>
            </div>
        )}

        {/* Nav inferior */}
        <div style={{ display: 'flex', justifyContent: 'space-around', padding: '10px 0 14px', backgroundColor: 'var(--bg-1)', borderTop: '1px solid var(--line)', fontFamily: 'var(--mono)', fontSize: '9px', textTransform: 'uppercase', flexShrink: 0 }}>
          <div onClick={() => { setActiveTab('tareas'); setActiveThread(null); }} style={{ color: activeTab === 'tareas' ? 'var(--accent)' : 'var(--text-mid)', textAlign: 'center', cursor: 'pointer' }}>Tareas</div>
          <div onClick={() => { setActiveTab('hilos'); }} style={{ color: activeTab === 'hilos' ? 'var(--accent)' : 'var(--text-mid)', textAlign: 'center', cursor: 'pointer' }}>Hilos</div>
          <div style={{ color: 'var(--text-mid)', textAlign: 'center', cursor: 'pointer' }}>Log</div>
          <div onClick={() => { setActiveTab('perfil'); setActiveThread(null); }} style={{ color: activeTab === 'perfil' ? 'var(--accent)' : 'var(--text-mid)', textAlign: 'center', cursor: 'pointer' }}>Perfil</div>
        </div>

        {/* MODAL INVITAR */}
        {isInviteModalOpen && (
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(7,11,22,.85)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'flex-end', zIndex: 100 }}>
              <div style={{ backgroundColor: 'var(--bg-1)', borderTop: '1px solid var(--accent)', width: '100%', padding: '24px', borderRadius: '6px 6px 0 0', boxShadow: '0 -20px 40px rgba(0,0,0,.6)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '20px' }}>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: '12px', letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--text-hi)' }}><span style={{ color: 'var(--accent)' }}>▸ </span> Invitar al espacio</div>
                  <button onClick={() => setIsInviteModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-mid)', fontSize: '18px', cursor: 'pointer' }}>×</button>
                </div>
                <form onSubmit={handleInvite}>
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-mid)', marginBottom: '6px' }}>Correo de la persona</div>
                    <input autoFocus type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} required placeholder="amigo@correo.com" style={{ width: '100%', backgroundColor: 'var(--bg-0)', border: '1px solid var(--line)', borderRadius: '4px', padding: '10px 12px', color: 'var(--text-hi)', outline: 'none' }} />
                  </div>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '24px' }}>
                    <button type="button" onClick={() => setIsInviteModalOpen(false)} style={{ flex: 1, backgroundColor: 'transparent', border: '1px solid var(--line)', color: 'var(--text-mid)', fontFamily: 'var(--mono)', fontSize: '11px', textTransform: 'uppercase', padding: '12px', borderRadius: '4px', cursor: 'pointer' }}>Cancelar</button>
                    <button type="submit" disabled={loading} style={{ flex: 1, backgroundColor: 'var(--accent)', border: '1px solid var(--accent)', color: 'var(--bg-0)', fontFamily: 'var(--mono)', fontSize: '11px', textTransform: 'uppercase', padding: '12px', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }}>Invitar</button>
                  </div>
                </form>
              </div>
            </div>
        )}

        {/* MODAL CREAR TAREA */}
        {isModalOpen && (
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(7,11,22,.85)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'flex-end', zIndex: 100 }}>
              <div style={{ backgroundColor: 'var(--bg-1)', borderTop: '1px solid var(--accent)', width: '100%', padding: '24px', borderRadius: '6px 6px 0 0', boxShadow: '0 -20px 40px rgba(0,0,0,.6)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '20px' }}>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: '12px', letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--text-hi)' }}><span style={{ color: 'var(--accent)' }}>▸ </span> Nueva tarea</div>
                  <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-mid)', fontSize: '18px', cursor: 'pointer' }}>×</button>
                </div>
                <form onSubmit={handleCreateTask}>
                  <div style={{ display: 'flex', gap: '6px', marginBottom: '18px', backgroundColor: 'var(--bg-0)', border: '1px solid var(--line)', borderRadius: '4px', padding: '3px' }}>
                    <button type="button" onClick={() => setNewTaskType('simple')} style={{ flex: 1, fontFamily: 'var(--mono)', fontSize: '11px', textTransform: 'uppercase', padding: '9px', borderRadius: '3px', border: 'none', cursor: 'pointer', backgroundColor: newTaskType === 'simple' ? 'var(--accent-dim)' : 'transparent', color: newTaskType === 'simple' ? 'var(--accent)' : 'var(--text-mid)' }}>Tarea</button>
                    <button type="button" onClick={() => setNewTaskType('progressive')} style={{ flex: 1, fontFamily: 'var(--mono)', fontSize: '11px', textTransform: 'uppercase', padding: '9px', borderRadius: '3px', border: 'none', cursor: 'pointer', backgroundColor: newTaskType === 'progressive' ? 'var(--accent-dim)' : 'transparent', color: newTaskType === 'progressive' ? 'var(--accent)' : 'var(--text-mid)' }}>Hábito</button>
                  </div>
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-mid)', marginBottom: '6px' }}>Título</div>
                    <input autoFocus type="text" value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} required placeholder="Ej: Hacer ejercicio" style={{ width: '100%', backgroundColor: 'var(--bg-0)', border: '1px solid var(--line)', borderRadius: '4px', padding: '10px 12px', color: 'var(--text-hi)', outline: 'none' }} />
                  </div>
                  {newTaskType === 'progressive' && (
                      <div style={{ marginBottom: '16px' }}>
                        <div style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-mid)', marginBottom: '6px' }}>Meta</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <button type="button" onClick={() => setNewTaskDays(Math.max(1, newTaskDays - 1))} style={{ width: '36px', height: '36px', backgroundColor: 'var(--bg-0)', border: '1px solid var(--line)', borderRadius: '4px', color: 'var(--text-hi)', cursor: 'pointer' }}>−</button>
                          <div style={{ flex: 1, backgroundColor: 'var(--bg-0)', border: '1px solid var(--line)', borderRadius: '4px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--mono)', fontWeight: 'bold' }}>{newTaskDays}</div>
                          <button type="button" onClick={() => setNewTaskDays(newTaskDays + 1)} style={{ width: '36px', height: '36px', backgroundColor: 'var(--bg-0)', border: '1px solid var(--line)', borderRadius: '4px', color: 'var(--text-hi)', cursor: 'pointer' }}>+</button>
                        </div>
                      </div>
                  )}
                  <div style={{ display: 'flex', gap: '8px', marginTop: '24px' }}>
                    <button type="button" onClick={() => setIsModalOpen(false)} style={{ flex: 1, backgroundColor: 'transparent', border: '1px solid var(--line)', color: 'var(--text-mid)', fontFamily: 'var(--mono)', fontSize: '11px', textTransform: 'uppercase', padding: '12px', borderRadius: '4px', cursor: 'pointer' }}>Cancelar</button>
                    <button type="submit" disabled={loading} style={{ flex: 1, backgroundColor: 'var(--accent)', border: '1px solid var(--accent)', color: 'var(--bg-0)', fontFamily: 'var(--mono)', fontSize: '11px', textTransform: 'uppercase', padding: '12px', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }}>Crear</button>
                  </div>
                </form>
              </div>
            </div>
        )}

        {/* MODAL CREAR HILO */}
        {isThreadModalOpen && (
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(7,11,22,.85)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'flex-end', zIndex: 100 }}>
              <div style={{ backgroundColor: 'var(--bg-1)', borderTop: '1px solid var(--accent)', width: '100%', padding: '24px', borderRadius: '6px 6px 0 0', boxShadow: '0 -20px 40px rgba(0,0,0,.6)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '20px' }}>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: '12px', letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--text-hi)' }}><span style={{ color: 'var(--accent)' }}>▸ </span> Nuevo hilo</div>
                  <button onClick={() => setIsThreadModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-mid)', fontSize: '18px', cursor: 'pointer' }}>×</button>
                </div>
                <form onSubmit={handleCreateThread}>
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text-mid)', marginBottom: '6px' }}>Título del hilo</div>
                    <input autoFocus type="text" value={newThreadTitle} onChange={(e) => setNewThreadTitle(e.target.value)} required placeholder="Ej: Ideas, General..." style={{ width: '100%', backgroundColor: 'var(--bg-0)', border: '1px solid var(--line)', borderRadius: '4px', padding: '10px 12px', color: 'var(--text-hi)', outline: 'none' }} />
                  </div>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '24px' }}>
                    <button type="button" onClick={() => setIsThreadModalOpen(false)} style={{ flex: 1, backgroundColor: 'transparent', border: '1px solid var(--line)', color: 'var(--text-mid)', fontFamily: 'var(--mono)', fontSize: '11px', textTransform: 'uppercase', padding: '12px', borderRadius: '4px', cursor: 'pointer' }}>Cancelar</button>
                    <button type="submit" disabled={loading} style={{ flex: 1, backgroundColor: 'var(--accent)', border: '1px solid var(--accent)', color: 'var(--bg-0)', fontFamily: 'var(--mono)', fontSize: '11px', textTransform: 'uppercase', padding: '12px', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }}>Crear</button>
                  </div>
                </form>
              </div>
            </div>
        )}
      </div>
  );
}