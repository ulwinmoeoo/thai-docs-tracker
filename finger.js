/*
  Sign in with this phone's fingerprint, face or screen lock (a passkey) instead of the password and 6-digit code.

  Supabase Auth keeps the public half of the key and checks it (Authentication > Passkeys must be on).
  The phone keeps the private half and uses it only after its own check. Supabase lets an account that has
  an authenticator app add a key only after the 6-digit code, so a key stands for both steps.
  Such a session is aal1 with amr "passkey": database rules that ask for aal2 must accept that too.

  The key's id is remembered per app on this phone: the apps on this address share one list of keys,
  and a phone without its own key would only be shown a QR code. No id here, no button.
*/
window.Finger = function ({ url, key, sb, app, lang }) {
  const TEXT = {
    my: { use: 'လက်ဗွေ / မျက်နှာဖြင့် ဝင်မည်', title: 'နောက်တစ်ခါ လက်ဗွေနဲ့ ဝင်မလား',
      body: 'Password နဲ့ ဂဏန်း ၆ လုံး မလိုဘဲ ဒီဖုန်းရဲ့ လက်ဗွေ၊ မျက်နှာ (သို့) screen lock နဲ့ ဝင်လို့ရပါမယ်။ ကိုယ်ပိုင်ဖုန်းမှာပဲ ဖွင့်ပါ။',
      on: 'ဖွင့်မည်', later: 'နောက်မှ', ok: 'ရပြီ', done: 'ဖွင့်ပြီးပါပြီ', doneBody: 'နောက်တစ်ခါ လက်ဗွေ / မျက်နှာနဲ့ ဝင်ပါ။',
      fail: 'မဖွင့်ရသေးပါ', failBody: 'နောက်တစ်ခါ ဝင်တဲ့အခါ ထပ်စမ်းပါ။', closed: 'မဝင်ရသေးပါ။ ထပ်စမ်းပါ (သို့) password နဲ့ ဝင်ပါ။',
      gone: 'ဒီဖုန်းရဲ့ လက်ဗွေ မရတော့ပါ။ Password နဲ့ ဝင်ပြီး ထပ်ဖွင့်ပါ။', net: 'အခု မရသေးပါ။ ခဏနေ ထပ်စမ်းပါ (သို့) password နဲ့ ဝင်ပါ။' },
    en: { use: 'Use fingerprint or face', title: 'Use your fingerprint next time?',
      body: "Sign in with this phone's fingerprint, face or screen lock, without the password and 6-digit code. Only turn it on for your own phone.",
      on: 'Turn on', later: 'Not now', ok: 'OK', done: 'Turned on', doneBody: 'Next time, sign in with your fingerprint or face.',
      fail: 'Not turned on', failBody: 'You can try again the next time you sign in.', closed: 'Not signed in. Try again or use your password.',
      gone: "This phone's key no longer works. Sign in with your password, then turn it on again.", net: "That didn't work just now. Try again soon or use your password." },
    th: { use: 'เข้าด้วยลายนิ้วมือ / ใบหน้า', title: 'ครั้งหน้าใช้ลายนิ้วมือไหม',
      body: 'เข้าสู่ระบบด้วยลายนิ้วมือ ใบหน้า หรือล็อกหน้าจอของเครื่องนี้ ไม่ต้องใช้รหัสผ่านและรหัส 6 หลัก เปิดเฉพาะเครื่องของคุณเอง',
      on: 'เปิดใช้', later: 'ไว้ทีหลัง', ok: 'ตกลง', done: 'เปิดใช้แล้ว', doneBody: 'ครั้งหน้าใช้ลายนิ้วมือหรือใบหน้าได้เลย',
      fail: 'ยังไม่ได้เปิดใช้', failBody: 'ลองใหม่ได้เมื่อเข้าสู่ระบบครั้งหน้า', closed: 'ยังไม่ได้เข้าสู่ระบบ ลองใหม่หรือใช้รหัสผ่าน',
      gone: 'ลายนิ้วมือของเครื่องนี้ใช้ไม่ได้แล้ว เข้าด้วยรหัสผ่านแล้วเปิดใหม่', net: 'ตอนนี้ใช้ไม่ได้ ลองใหม่ภายหลังหรือใช้รหัสผ่าน' },
    zh: { use: '使用指纹 / 面容登录', title: '下次使用指纹登录？',
      body: '使用本手机的指纹、面容或锁屏登录，无需密码和6位验证码。请仅在自己的手机上开启。',
      on: '开启', later: '以后再说', ok: '好', done: '已开启', doneBody: '下次可直接使用指纹或面容登录。',
      fail: '未开启', failBody: '下次登录时可再试。', closed: '未登录。请重试或使用密码。',
      gone: '本手机的指纹登录已失效。请用密码登录后重新开启。', net: '暂时无法使用。请稍后重试或使用密码。' },
    ru: { use: 'Войти по отпечатку / лицу', title: 'Входить по отпечатку?',
      body: 'Вход по отпечатку, лицу или блокировке экрана этого телефона, без пароля и 6-значного кода. Включайте только на своём телефоне.',
      on: 'Включить', later: 'Не сейчас', ok: 'ОК', done: 'Включено', doneBody: 'В следующий раз входите по отпечатку или лицу.',
      fail: 'Не включено', failBody: 'Можно попробовать при следующем входе.', closed: 'Вход не выполнен. Повторите или введите пароль.',
      gone: 'Ключ этого телефона больше не действует. Войдите с паролем и включите снова.', net: 'Сейчас не получилось. Повторите позже или введите пароль.' },
  };
  const t = (k) => (TEXT[lang()] || TEXT.en)[k];
  const HERE = 'finger:' + app, LATER = 'finger-later:' + app, ASK_AGAIN = 7 * 864e5;
  const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const write = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* private window */ } };
  const bytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const text = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

  const able = (async () => {
    try { return !!window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(); } catch { return false; }
  })();

  async function call(path, body, token) {
    const r = await fetch(`${url}/auth/v1/passkeys/${path}`, {
      method: 'POST', body: JSON.stringify(body), signal: AbortSignal.timeout(10000),
      headers: { apikey: key, authorization: `Bearer ${token || key}`, 'content-type': 'application/json', 'x-supabase-api-version': '2024-01-01' },
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(data.message || data.msg || `HTTP ${r.status}`), { code: data.code || data.error_code, status: r.status });
    return data;
  }

  /** A session counts as strong after the 6-digit code, or when a key opened it. */
  async function strong() {
    const { data } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
    if (!data) return false;
    return data.currentLevel === 'aal2' || (data.currentAuthenticationMethods || []).some((m) => (m.method || m) === 'passkey');
  }

  /** null when signed in, otherwise what to tell the person. */
  async function signIn() {
    const id = read(HERE);
    let sent = false;
    try {
      const { challenge_id, options } = await call('authentication/options', {});
      const c = await navigator.credentials.get({ publicKey: {
        ...options, challenge: bytes(options.challenge), userVerification: 'required',
        allowCredentials: id && id !== '*' ? [{ type: 'public-key', id: bytes(id), transports: ['internal'] }] : [],
      } });
      sent = true;
      const s = await call('authentication/verify', { challenge_id, credential: {
        id: c.id, rawId: text(c.rawId), type: c.type, clientExtensionResults: c.getClientExtensionResults(), authenticatorAttachment: c.authenticatorAttachment || undefined,
        response: {
          authenticatorData: text(c.response.authenticatorData), clientDataJSON: text(c.response.clientDataJSON), signature: text(c.response.signature),
          userHandle: c.response.userHandle ? text(c.response.userHandle) : undefined,
        },
      } });
      const { error } = await sb.auth.setSession({ access_token: s.access_token, refresh_token: s.refresh_token });
      if (error) throw error;
      write(HERE, c.id);
      return null;
    } catch (e) {
      console.warn('finger sign-in', e.name, e.code || '', e.message);
      if (e.name === 'NotAllowedError' || e.name === 'AbortError') return t('closed');
      if (sent && ['webauthn_verification_failed', 'webauthn_credential_not_found'].includes(e.code)) { write(HERE, null); return t('gone'); }
      return t('net');
    }
  }

  function dialog(title, body, yes, no) {
    return new Promise((done) => {
      const d = document.createElement('dialog');
      d.style.cssText = 'max-width:340px;width:calc(100% - 40px);box-sizing:border-box;border:0;border-radius:20px;padding:24px;background:#fff;color:#1b1b1f;text-align:center;font:16px/1.6 inherit;font-family:inherit;box-shadow:0 20px 60px rgba(0,0,0,.35)';
      const add = (tag, value, css) => { const e = document.createElement(tag); e.textContent = value; e.style.cssText = css; d.append(e); return e; };
      add('h2', title, 'margin:0 0 8px;font-size:1.15rem;line-height:1.5;color:inherit;background:none');
      add('p', body, 'margin:0 0 18px;font-size:.95rem;color:#55555f');
      const btn = 'display:block;width:100%;min-height:48px;margin:8px 0 0;border:0;border-radius:14px;font:inherit;font-weight:700;cursor:pointer;';
      add('button', yes, btn + 'background:#1f6f54;color:#fff').onclick = () => { d.close(); done(true); };
      if (no) add('button', no, btn + 'background:#f0f0f3;color:#1b1b1f').onclick = () => { d.close(); done(false); };
      d.addEventListener('cancel', () => done(false));
      d.addEventListener('close', () => d.remove());
      document.body.append(d);
      d.showModal();
    });
  }

  /** Asked after the usual sign-in on a phone without a key here; again a week after "not now". Quiet while passkeys are off in Supabase. */
  async function offer() {
    if (!(await able) || read(HERE) || Date.now() - Number(read(LATER) || 0) < ASK_AGAIN) return;
    const { data: { session } } = await sb.auth.getSession();
    if (!session) return;
    let start;
    try { start = await call('registration/options', {}, session.access_token); } catch (e) { return console.warn('finger offer', e.code || '', e.message); }
    if (!(await dialog(t('title'), t('body'), t('on'), t('later')))) return write(LATER, String(Date.now()));
    try {
      const o = start.options;
      const c = await navigator.credentials.create({ publicKey: {
        ...o, challenge: bytes(o.challenge), user: { ...o.user, id: bytes(o.user.id) },
        excludeCredentials: (o.excludeCredentials || []).map((x) => ({ ...x, id: bytes(x.id) })),
        authenticatorSelection: { ...o.authenticatorSelection, authenticatorAttachment: 'platform', residentKey: 'required', userVerification: 'required' },
      } });
      const { data: now } = await sb.auth.getSession();
      await call('registration/verify', { challenge_id: start.challenge_id, credential: {
        id: c.id, rawId: text(c.rawId), type: c.type, clientExtensionResults: c.getClientExtensionResults(), authenticatorAttachment: c.authenticatorAttachment || undefined,
        response: { attestationObject: text(c.response.attestationObject), clientDataJSON: text(c.response.clientDataJSON), transports: c.response.getTransports ? c.response.getTransports() : [] },
      } }, now.session.access_token);
      write(HERE, c.id);
    } catch (e) {
      console.warn('finger add', e.name, e.code || '', e.message);
      if (e.name !== 'InvalidStateError') return void await dialog(t('fail'), t('failBody'), t('ok'));
      write(HERE, '*'); // the phone already has this account's key (its list here was cleared), it doesn't say which
    }
    await dialog(t('done'), t('doneBody'), t('ok'));
  }

  const ICON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-5px;margin-right:8px"><path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4M14 13.12c0 2.38 0 6.38-1 8.88M17.29 21.02c.12-.6.43-2.3.5-3.02M2 12a10 10 0 0 1 18-6M2 16h.01M21.8 16c.2-2 .131-5.354 0-6M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2M8.65 22c.21-.66.45-1.32.57-2M9 6.8a6 6 0 0 1 9 5.2v2"/></svg>';
  /** Fills and shows the sign-in button when this phone has a key for this app. `after(message)`: message is null when signed in. */
  async function button(el, after) {
    if (!el) return;
    el.innerHTML = ICON + t('use');
    el.style.display = (await able) && read(HERE) ? '' : 'none';
    el.onclick = async () => {
      el.disabled = true;
      const message = await signIn();
      el.disabled = false;
      if (!read(HERE)) el.style.display = 'none';
      after(message);
    };
  }
  return { strong, offer, button };
};
