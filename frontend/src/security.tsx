import { useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { QRCodeSVG } from 'qrcode.react';
import { api } from './api';
import { Button } from './components/ui/button';

export function MFA({enrolled,onDone,onLogout}:{enrolled:boolean;onDone:()=>void;onLogout:()=>Promise<void>}){
 const [setup,setSetup]=useState<{secret:string;uri:string}|null>(null);
 const [token,setToken]=useState('');const [recovery,setRecovery]=useState(false);
 const [codes,setCodes]=useState<string[]>([]);const [error,setError]=useState('');const [busy,setBusy]=useState(false);
 async function start(){setBusy(true);setError('');try{setSetup(await api('/auth/mfa/enroll/','POST',{}));}catch{setError('Nie można rozpocząć konfiguracji. Zaloguj się ponownie.');}finally{setBusy(false);}}
 async function verify(e:FormEvent){e.preventDefault();setBusy(true);setError('');try{const result=await api<{recovery_codes:string[]}>('/auth/mfa/verify/','POST',{token,recovery});setSetup(null);setToken('');if(result.recovery_codes.length)setCodes(result.recovery_codes);else onDone();}catch{setError('Kod jest nieprawidłowy, wykorzystany lub chwilowo zablokowany. Poczekaj i spróbuj ponownie.');}finally{setBusy(false);}}
 return <main className="login"><section className="login-card mfa-card"><h1>{codes.length?'Zapisz kody odzyskiwania':'Weryfikacja dwuetapowa'}</h1>
 {codes.length?<><p>Każdy kod można użyć tylko raz. Zapisz je w menedżerze haseł — nie pokażemy ich ponownie.</p><ul className="recovery-codes">{codes.map(code=><li key={code}><code>{code}</code></li>)}</ul><Button onClick={()=>{setCodes([]);onDone();}}>Kody zapisane — przejdź dalej</Button></>:<>
 <p>{enrolled?'Podaj kod z aplikacji uwierzytelniającej lub kod odzyskiwania.':'Przed wejściem do panelu administratora skonfiguruj aplikację uwierzytelniającą.'}</p>
 {!enrolled&&!setup&&<Button disabled={busy} onClick={start}>Skonfiguruj MFA</Button>}
 {setup&&<div className="mfa-setup"><QRCodeSVG value={setup.uri} size={180} title="Kod QR konfiguracji MFA"/><label>Klucz konfiguracji<input readOnly value={setup.secret} autoComplete="off"/></label><p>Możesz zeskanować kod lub przepisać klucz. Nie udostępniaj go innym.</p></div>}
 {(enrolled||setup)&&<form onSubmit={verify}><label>{recovery?'Kod odzyskiwania':'Kod jednorazowy'}<input value={token} onChange={e=>setToken(e.target.value)} autoComplete="one-time-code" inputMode={recovery?'text':'numeric'} required maxLength={128}/></label>{enrolled&&<label className="checkbox"><input type="checkbox" checked={recovery} onChange={e=>setRecovery(e.target.checked)}/>Użyj kodu odzyskiwania</label>}<Button disabled={busy}>Potwierdź kod</Button></form>}</>}
 {error&&<p role="alert" className="error">{error}</p>}<Button variant="ghost" onClick={()=>void onLogout()}>Wróć do logowania</Button></section></main>;
}

export function SecuritySettings(){
 const sessions=useQuery({queryKey:['sessions'],queryFn:()=>api<{id:number;created_at:string;current:boolean}[]>('/security/sessions/')});
 const [status,setStatus]=useState('');const [busy,setBusy]=useState(false);
 async function reauthenticate(e:FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget;const data=new FormData(form);setBusy(true);try{await api('/auth/reauthenticate/','POST',{password:data.get('password'),token:data.get('token')});setStatus('Tożsamość potwierdzona na 5 minut.');form.reset();}catch{setStatus('Nie udało się potwierdzić tożsamości. Sprawdź hasło i nowy kod.');}finally{setBusy(false);}}
 return <section className="panel security-panel"><h2>Bezpieczeństwo konta</h2><p>Operacje dotyczące zespołu i sesji wymagają niedawnego potwierdzenia tożsamości.</p><form onSubmit={reauthenticate} className="workspace-form"><label>Aktualne hasło<input type="password" name="password" autoComplete="current-password" required/></label><label>Nowy kod MFA<input name="token" autoComplete="one-time-code" inputMode="numeric"/></label><Button disabled={busy}>Potwierdź tożsamość</Button></form><p role="status">{status}</p>
 <h2>Twoje sesje</h2>{sessions.isError?<p role="alert">Nie można pobrać sesji.</p>:<ul className="session-list">{sessions.data?.map(s=><li key={s.id}><span>{new Date(s.created_at).toLocaleString()} {s.current?'— bieżąca sesja':''}</span><Button variant="outline" onClick={async()=>{try{await api(`/security/sessions/${s.id}/`,'DELETE');if(s.current)location.reload();else await sessions.refetch();}catch{setStatus('Potwierdź tożsamość przed zakończeniem sesji.');}}}>Zakończ sesję</Button></li>)}</ul>}</section>;
}
