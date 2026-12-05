// Televano Produktseite: Beispielgespräch als Animation, Einblenden beim Scrollen, Hell/Dunkel.
(() => {
  // Kontakt-E-Mail (erscheint im Kontaktbereich der Seite).
  const CONTACT_EMAIL = '';

  const $ = (s) => document.querySelector(s);
  const root = document.documentElement;
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* egal */ } } };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hell / Dunkel
  const sun = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const moon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/></svg>';
  const current = () => root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const paint = () => { $('#theme').innerHTML = current() === 'dark' ? sun : moon; };
  $('#theme').addEventListener('click', () => { root.dataset.theme = current() === 'dark' ? 'light' : 'dark'; store.set('site:theme', root.dataset.theme); paint(); });
  paint();

  if (CONTACT_EMAIL) {
    $('#mailRow').hidden = false;
    $('#mailRow').href = `mailto:${CONTACT_EMAIL}`;
    $('#mailText').innerHTML = `${CONTACT_EMAIL}<small>E-Mail</small>`;
  }

  // Verlust-Rechner
  const calc = $('#iCalls');
  if (calc) {
    const fmt = (n) => Math.round(n).toLocaleString('de-DE') + ' €';
    const upd = () => {
      const c = +$('#iCalls').value, r = +$('#iRate').value, p = +$('#iPrice').value;
      $('#cCalls').textContent = c; $('#cRate').textContent = r + ' %'; $('#cPrice').textContent = p + ' €';
      const lost = c * 4.33 * (r / 100) * p;
      $('#cLost').textContent = fmt(lost);
      const terms = Math.ceil(129 / p);
      $('#cNote').textContent = `Schon ${terms} zusätzliche Termine im Monat bezahlen den Profi-Tarif. Beispielrechnung, keine Garantie.`;
    };
    ['#iCalls', '#iRate', '#iPrice'].forEach((id) => $(id).addEventListener('input', upd));
    upd();
  }

  // Einblenden beim Scrollen
  const io = 'IntersectionObserver' in window && !reduce
    ? new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 })
    : null;
  document.querySelectorAll('.reveal').forEach((el) => (io ? io.observe(el) : el.classList.add('in')));

  // Beispielgespräch (gespielt, kein echter Anruf)
  const SCRIPT = [
    ['ai', 'Salon Muster, hier ist Lena, Ihre KI-Assistentin. Was kann ich für Sie tun?'],
    ['caller', 'Hallo, ich hätte gern einen Herrenhaarschnitt am Dienstag um drei.'],
    ['ai', 'Gern! Dienstag um drei ist noch frei. Auf welchen Namen darf ich eintragen?'],
    ['caller', 'Jonas Becker.'],
    ['ai', 'Also Herrenhaarschnitt am Dienstag um fünfzehn Uhr für Jonas Becker, richtig?'],
    ['caller', 'Passt so.'],
    ['event', '✓ Termin im Kalender eingetragen · Pop-up am Empfang'],
    ['ai', 'Super, ist eingetragen! Kann ich sonst noch etwas für Sie tun?'],
    ['caller', 'Nein, danke!'],
    ['ai', 'Gerne, einen schönen Tag noch, tschüss!'],
  ];
  const chat = $('#chat');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function play() {
    for (;;) {
      chat.querySelectorAll('.msg, .typing').forEach((n) => n.remove());
      for (const [who, text] of SCRIPT) {
        if (who === 'ai' && !reduce) {
          const t = document.createElement('div');
          t.className = 'typing';
          t.innerHTML = '<i></i><i></i><i></i>';
          chat.append(t);
          await wait(700);
          t.remove();
        }
        const m = document.createElement('div');
        m.className = `msg ${who}`;
        m.textContent = text;
        chat.append(m);
        requestAnimationFrame(() => m.classList.add('show'));
        await wait(reduce ? 0 : who === 'event' ? 1200 : 1100 + text.length * 18);
      }
      if (reduce) return;
      await wait(3500);
    }
  }
  play();
})();
