/* SlideRead 계정 모듈
   - config.js 에 Supabase 값이 있으면 → 실제 회원 계정 (이메일 인증, 비밀번호 찾기, 소셜 로그인)
   - 없으면 → 이 기기 전용 체험 계정 (비밀번호는 PBKDF2로 암호화해 이 브라우저에만 저장)
   window.SRAuth 로 씁니다. */
(function () {
  'use strict';
  const C = window.SR_CONFIG || {};
  const LS = {
    get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
    del(k) { try { localStorage.removeItem(k); } catch {} },
  };
  const useSB = !!(C.SUPABASE_URL && C.SUPABASE_ANON_KEY);
  const hex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');
  const pageURL = p => { const u = new URL(p, location.href); u.hash = ''; u.search = ''; return u.href; };
  const appURL = () => pageURL('app.html');

  /* ── 입력 검사 ── */
  const validate = {
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : '이메일 주소를 정확히 입력해 주세요.',
    password: v => v.length < 8 ? '비밀번호는 8자 이상이어야 해요.' : !/[A-Za-z]/.test(v) || !/\d/.test(v) ? '비밀번호에 영문과 숫자를 함께 넣어 주세요.' : '',
    name: v => v.trim().length < 2 ? '이름(닉네임)을 2자 이상 입력해 주세요.' : v.trim().length > 20 ? '이름은 20자 이하로 입력해 주세요.' : '',
  };

  /* ── 체험 계정 (이 기기 전용) ── */
  const USERS = 'slideread.users', SESS = 'slideread.session';
  async function pbkdf2(pw, salt) {
    if (!crypto?.subtle) throw new Error('이 브라우저에서는 로그인할 수 없어요. 최신 브라우저에서 https 주소로 열어 주세요.');
    const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode(salt), iterations: 120000, hash: 'SHA-256' }, k, 256);
    return [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  const pub = u => ({ id: u.id, email: u.email, name: u.name, createdAt: u.createdAt });
  const Local = {
    async signUp({ email, password, name, marketing }) {
      email = email.trim().toLowerCase();
      const us = LS.get(USERS) || {};
      if (us[email]) throw new Error('이미 가입된 이메일이에요. 로그인해 주세요.');
      const salt = hex(16);
      us[email] = { id: 'u_' + hex(8), email, name: name.trim(), salt, hash: await pbkdf2(password, salt), createdAt: new Date().toISOString(), marketing: !!marketing };
      LS.set(USERS, us);
      return { user: Local._start(us[email], true), needsConfirm: false };
    },
    async signIn({ email, password, remember }) {
      const u = (LS.get(USERS) || {})[email.trim().toLowerCase()];
      if (!u || await pbkdf2(password, u.salt) !== u.hash) throw new Error('이메일 또는 비밀번호가 맞지 않아요.');
      return { user: Local._start(u, remember) };
    },
    _start(u, remember) { const s = { ...pub(u), exp: Date.now() + (remember ? 30 : 1) * 864e5 }; LS.set(SESS, s); return pub(s); },
    async session() { const s = LS.get(SESS); if (!s || s.exp < Date.now()) { LS.del(SESS); return null; } return pub(s); },
    async signOut() { LS.del(SESS); },
    async reset() { throw new Error('체험 계정은 비밀번호를 찾을 수 없어요. 새 이메일로 다시 가입해 주세요.'); },
    async updatePassword() { throw new Error('체험 계정에서는 지원하지 않아요.'); },
    async oauth() { throw new Error('소셜 로그인은 아직 준비 중이에요.'); },
    async updateName(name) {
      const s = LS.get(SESS); if (!s) return; const us = LS.get(USERS) || {};
      if (us[s.email]) { us[s.email].name = name.trim(); LS.set(USERS, us); }
      s.name = name.trim(); LS.set(SESS, s); return pub(s);
    },
    async deleteAccount() {
      const s = LS.get(SESS); if (!s) return;
      const us = LS.get(USERS) || {}; delete us[s.email]; LS.set(USERS, us);
      LS.del(SESS); LS.del('slideread.v2:' + s.id);
    },
  };

  /* ── Supabase (실제 계정) ── */
  let sb = null;
  function loadScript(src) {
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('로그인 서버에 연결하지 못했어요. 인터넷 연결을 확인해 주세요.')); document.head.appendChild(s); });
  }
  async function client() {
    if (sb) return sb;
    if (!window.supabase) await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js');
    sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' } });
    return sb;
  }
  const toUser = u => u ? { id: u.id, email: u.email, name: u.user_metadata?.name || u.user_metadata?.full_name || (u.email || '').split('@')[0], createdAt: u.created_at } : null;
  const KR = {
    'Invalid login credentials': '이메일 또는 비밀번호가 맞지 않아요.',
    'User already registered': '이미 가입된 이메일이에요. 로그인해 주세요.',
    'Email not confirmed': '메일함에서 인증 링크를 먼저 눌러 주세요.',
    'Password should be at least 6 characters': '비밀번호가 너무 짧아요.',
  };
  const kr = e => new Error(KR[e?.message] || (/rate limit|too many/i.test(e?.message || '') ? '요청이 많아요. 잠시 후 다시 시도해 주세요.' : e?.message || '문제가 생겼어요. 다시 시도해 주세요.'));
  const Remote = {
    async signUp({ email, password, name, marketing }) {
      const c = await client();
      const { data, error } = await c.auth.signUp({ email: email.trim(), password, options: { data: { name: name.trim(), marketing: !!marketing }, emailRedirectTo: appURL() } });
      if (error) throw kr(error);
      if (data.user && Array.isArray(data.user.identities) && !data.user.identities.length) throw new Error('이미 가입된 이메일이에요. 로그인해 주세요.');
      return { user: toUser(data.user), needsConfirm: !data.session };
    },
    async signIn({ email, password }) {
      const c = await client(); const { data, error } = await c.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw kr(error); return { user: toUser(data.user) };
    },
    async session() { const c = await client(); const { data } = await c.auth.getSession(); return toUser(data.session?.user); },
    async signOut() { const c = await client(); await c.auth.signOut(); },
    async reset(email) { const c = await client(); const { error } = await c.auth.resetPasswordForEmail(email.trim(), { redirectTo: pageURL('index.html') + '#reset' }); if (error) throw kr(error); },
    async updatePassword(pw) { const c = await client(); const { error } = await c.auth.updateUser({ password: pw }); if (error) throw kr(error); },
    async oauth(provider) { const c = await client(); const { error } = await c.auth.signInWithOAuth({ provider, options: { redirectTo: appURL(), queryParams: { prompt: 'select_account' } } }); if (error) throw kr(error); },
    async updateName(name) { const c = await client(); const { data, error } = await c.auth.updateUser({ data: { name: name.trim() } }); if (error) throw kr(error); return toUser(data.user); },
    async deleteAccount() { throw new Error(`회원 탈퇴는 ${C.CONTACT_EMAIL} 로 요청해 주세요. 영업일 기준 3일 안에 처리해 드려요.`); },
    async onRecovery(cb) { const c = await client(); c.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') cb(); }); },
  };

  const D = useSB ? Remote : Local;
  window.SRAuth = {
    mode: useSB ? 'supabase' : 'local',
    social: useSB ? (C.SOCIAL || []) : [],
    allowGuest: C.ALLOW_GUEST !== false,
    validate, appURL, homeURL: () => pageURL('index.html'),
    signUp: a => D.signUp(a), signIn: a => D.signIn(a), session: () => D.session(), signOut: () => D.signOut(),
    reset: e => D.reset(e), updatePassword: p => D.updatePassword(p), oauth: p => D.oauth(p),
    updateName: n => D.updateName(n), deleteAccount: () => D.deleteAccount(),
    onRecovery: cb => D.onRecovery ? D.onRecovery(cb) : null,
    guest: {
      get() { try { return localStorage.getItem('slideread.guest') === '1'; } catch { return false; } },
      set(v) { try { v ? localStorage.setItem('slideread.guest', '1') : localStorage.removeItem('slideread.guest'); } catch {} },
    },
  };
})();
