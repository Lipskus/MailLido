import { StrictMode, useEffect, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarDays, Users, Send, MessagesSquare, BriefcaseBusiness, ChartNoAxesCombined, Settings, Moon, Sun, LogOut, ArrowRight, ShieldCheck, Menu, X } from 'lucide-react';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import { api, ApiError, type Session, type PendingSession } from './api';
import './styles.css';
import { MFA, SecuritySettings } from './security';

const client = new QueryClient({defaultOptions:{queries:{retry:false, staleTime:0}}});
const modules = [
  {id:'today', name:'Dzisiaj', icon:CalendarDays, description:'Twoje zadania, odpowiedzi i sprawy wymagające uwagi.'},
  {id:'contacts', name:'Kontakty', icon:Users, description:'Kontakty, firmy i grupy odbiorców w jednym miejscu.'},
  {id:'campaigns', name:'Kampanie', icon:Send, description:'Korespondencja zaplanowana z uwzględnieniem języka i preferencji odbiorców.'},
  {id:'conversations', name:'Rozmowy', icon:MessagesSquare, description:'Wspólna przestrzeń do obsługi wiadomości.'},
  {id:'sales', name:'Sprzedaż', icon:BriefcaseBusiness, description:'Szanse sprzedażowe i kolejne działania zespołu.'},
  {id:'reports', name:'Raporty', icon:ChartNoAxesCombined, description:'Wyniki komunikacji i sprzedaży oparte na zdarzeniach.'},
  {id:'settings', name:'Ustawienia', icon:Settings, description:'Zarządzaj swoją przestrzenią MailLido.'},
];
function Brand() { return <span className="brand"><img src="/brand.svg" alt="" width="30" height="30"/>MailLido</span>; }
function Login({onLogin}:{onLogin:()=>void}) {
  const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault(); const data=new FormData(event.currentTarget); setError(''); setBusy(true);
    try { await api('/auth/login/','POST',{username:data.get('username'),password:data.get('password')}); onLogin(); }
    catch(e) { setError(e instanceof ApiError && e.status===429 ? 'Zbyt wiele prób. Spróbuj ponownie za kilka minut.' : 'Nie udało się zalogować. Sprawdź dane i połączenie.'); }
    finally { setBusy(false); }
  }
  return <main className="login"><div className="login-card"><Brand/><h1>Witaj w MailLido</h1><p>Zaloguj się do przestrzeni swojego zespołu.</p>
    <form onSubmit={submit}><label>Nazwa użytkownika<input name="username" autoComplete="username" required autoFocus/></label>
    <label>Hasło<input name="password" type="password" autoComplete="current-password" required/></label>
    {error && <p className="error" role="alert">{error}</p>}<button className="primary" disabled={busy}>{busy?'Logowanie…':'Zaloguj się'}<ArrowRight size={18}/></button></form>
    <p className="login-note"><ShieldCheck size={16}/>Prywatna przestrzeń zespołu</p></div></main>;
}
function Workspace({session}:{session:Session}) {
  const queryClient=useQueryClient(); const [name,setName]=useState(session.workspace); const [status,setStatus]=useState(''); const [busy,setBusy]=useState(false);
  useEffect(()=>setName(session.workspace),[session.workspace]);
  async function save(e:FormEvent) { e.preventDefault();setBusy(true);setStatus('');
    try { await api('/workspace/','PATCH',{name}); await queryClient.invalidateQueries({queryKey:['session']});setStatus('Zapisano nazwę przestrzeni.'); }
    catch {setStatus('Nie udało się zapisać. Sprawdź połączenie i uprawnienia.');} finally {setBusy(false);} }
  const canEdit=['owner','admin'].includes(session.role);
  return <section className="panel"><h2>Przestrzeń zespołu</h2><p>Nazwa widoczna dla członków zespołu.</p><form onSubmit={save} className="workspace-form"><label>Nazwa przestrzeni<input value={name} onChange={e=>setName(e.target.value)} maxLength={160} required readOnly={!canEdit}/></label>
  {canEdit && <button className="primary" disabled={busy}>{busy?'Zapisywanie…':'Zapisz zmiany'}</button>}
  {!canEdit && <p>Zmiany może wprowadzić właściciel lub administrator.</p>}<p role="status">{status}</p></form></section>;
}
function Shell({session,onLogout}:{session:Session;onLogout:()=>Promise<void>}) {
  const [route,setRoute]=useState(location.hash.slice(1)||'today'); const [menu,setMenu]=useState(false);
  const [dark,setDark]=useState(localStorage.getItem('maillido-theme')==='dark'); const [error,setError]=useState('');
  useEffect(()=>{const update=()=>{setRoute(location.hash.slice(1)||'today');setMenu(false);};window.addEventListener('hashchange',update);return()=>window.removeEventListener('hashchange',update);},[]);
  useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';localStorage.setItem('maillido-theme',dark?'dark':'light');},[dark]);
  useEffect(()=>{function escape(e:KeyboardEvent){if(e.key==='Escape')setMenu(false);}window.addEventListener('keydown',escape);return()=>window.removeEventListener('keydown',escape);},[]);
  const current=modules.find(m=>m.id===route)||modules[0]; const Icon=current.icon;
  return <div className="app"><a href="#main" className="skip" onClick={e=>{e.preventDefault();document.getElementById("main")?.focus();}}>Przejdź do treści</a><aside className={menu?'sidebar open':'sidebar'}><Brand/><p className="workspace-label">{session.workspace}</p>
    <nav aria-label="Nawigacja główna">{modules.map(({id,name,icon:ItemIcon})=><a key={id} href={`#${id}`} aria-current={current.id===id?'page':undefined} className={id==='settings'?'settings-link':''}><ItemIcon size={19}/>{name}</a>)}</nav>
    <div className="profile"><span className="avatar">{session.username.slice(0,1).toUpperCase()}</span><div><strong>{session.username}</strong><small>{({owner:'Właściciel',admin:'Administrator',member:'Członek',viewer:'Obserwator'} as Record<string,string>)[session.role]}</small></div></div></aside>
    <div className="workspace"><header><button className="mobile-toggle icon-button" aria-label={menu?'Zamknij menu':'Otwórz menu'} aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button><span className="breadcrumb">Przestrzeń zespołu <span>/</span> <strong>{current.name}</strong></span><div className="header-actions"><button className="icon-button" aria-label={dark?'Włącz jasny motyw':'Włącz ciemny motyw'} onClick={()=>setDark(!dark)}>{dark?<Sun size={19}/>:<Moon size={19}/>}</button><button className="text-button" onClick={async()=>{try{await onLogout();}catch{setError('Wylogowanie nie powiodło się. Spróbuj ponownie.');}}}><LogOut size={17}/>Wyloguj</button></div></header>
    <main id="main" tabIndex={-1}><div className="page-heading"><div><p className="eyebrow">MAIL LIDO / TWOJA PRZESTRZEŃ</p><h1>{current.name}</h1><p>{current.description}</p></div><span className="stage">Wersja rozwojowa</span></div>{error&&<p role="alert" className="error">{error}</p>}
    {current.id==='settings'?<><Workspace session={session}/><SecuritySettings/></>:<section className="panel module-state"><span className="module-icon"><Icon size={28}/></span><div><h2>{current.id==='today'?'Zaczynamy od Twojej przestrzeni':'Ten moduł jest w przygotowaniu'}</h2><p>{current.id==='today'?'Ustaw nazwę zespołu. Kolejnym krokiem będzie podłączenie skrzynek i kontaktów.':'Funkcje tego widoku pojawią się w kolejnych etapach. Nie ma tu jeszcze danych ani aktywnych operacji.'}</p><a className="primary inline" href="#settings">Ustawienia przestrzeni<ArrowRight size={17}/></a></div></section>}
    <div className="foundation-note"><ShieldCheck size={18}/><span>Pracujesz w prywatnej części MailLido. Wysyłka wiadomości nie jest jeszcze dostępna.</span></div></main><nav className="bottom-nav" aria-label="Nawigacja mobilna">{modules.filter(m=>['today','contacts','conversations'].includes(m.id)).map(({id,name,icon:NavIcon})=><a href={`#${id}`} key={id} aria-current={current.id===id?'page':undefined}><NavIcon size={20}/>{name}</a>)}<button aria-expanded={menu} onClick={()=>setMenu(!menu)}><Menu size={20}/>Więcej</button></nav></div></div>;
}
function App() {
  const queryClient=useQueryClient(); const session=useQuery({queryKey:['session'],queryFn:()=>api<Session|PendingSession>('/session/')});
  async function signOut(){await api('/auth/logout/','POST');queryClient.clear();await session.refetch();}
  if(session.isPending) return <main className="loading" role="status">Ładowanie przestrzeni…</main>;
  if(session.error){const denied=session.error instanceof ApiError&&[401,403].includes(session.error.status);
    if(denied)return <Login onLogin={()=>{queryClient.clear();void session.refetch();}}/>;
    return <main className="loading"><h1>Brak połączenia</h1><p>Nie można pobrać przestrzeni zespołu.</p><button className="primary" onClick={()=>session.refetch()}>Spróbuj ponownie</button></main>;}
  if(session.data?.mfa_required)return <MFA enrolled={session.data.mfa_enrolled} onDone={()=>void session.refetch()} onLogout={signOut}/>;
  return <Shell session={session.data as Session} onLogout={signOut}/>;
}
createRoot(document.getElementById('root')!).render(<StrictMode><QueryClientProvider client={client}><App/></QueryClientProvider></StrictMode>);
