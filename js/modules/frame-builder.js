/* ============================================================
   PHOTO SQUARE — Frame Story Builder + Welcome-back note
   Lets a visitor describe a personalised frame (who, occasion,
   names, date, line, style, size), previews it live, then sends
   the idea on WhatsApp. Photos stay on the device (object URL).
   Also: yearly calendar reminder (.ics) and a warm welcome-back.
   ============================================================ */

const WA = '919832008268';
const STORE = 'ps-builder';

const TITLES = {
  wedding:     { bn: 'শুভ বিবাহ',          en: 'Happily Married' },
  anniversary: { bn: 'শুভ বিবাহবার্ষিকী',   en: 'Happy Anniversary' },
  birthday:    { bn: 'শুভ জন্মদিন',         en: 'Happy Birthday' },
  annaprashan: { bn: 'শুভ অন্নপ্রাশন',      en: 'Blessed Annaprashan' },
  jamai:       { bn: 'শুভ জামাইষষ্ঠী',      en: 'Happy Jamai Sasthi' },
  bhaiphonta:  { bn: 'শুভ ভাইফোঁটা',        en: 'Happy Bhai Phonta' },
  griha:       { bn: 'শুভ গৃহপ্রবেশ',       en: 'Home Sweet Home' },
  love:        { bn: 'ভালোবাসা সহ',         en: 'With All Our Love' },
};
const MEMORY_TITLE = { bn: 'চিরদিন হৃদয়ে', en: 'Forever in Our Hearts' };

const OCCASION_LABEL = {
  wedding: ['Wedding', 'বিয়ে'], anniversary: ['Anniversary', 'বিবাহবার্ষিকী'], birthday: ['Birthday', 'জন্মদিন'],
  annaprashan: ['Annaprashan', 'অন্নপ্রাশন'], jamai: ['Jamai Sasthi', 'জামাইষষ্ঠী'], bhaiphonta: ['Bhai Phonta', 'ভাইফোঁটা'],
  griha: ['Housewarming', 'গৃহপ্রবেশ'], love: ['Just because', 'ভালোবেসে'],
};
const RECIPIENT = {
  parents:      { en: 'Maa & Baba',         bn: 'মা-বাবা',      names: 'Maa & Baba', namesBn: 'মা ও বাবা' },
  partner:      { en: 'my love',            bn: 'প্রিয় মানুষ',   names: 'Riya & Arjun', namesBn: 'রিয়া ও অর্জুন' },
  baby:         { en: 'our little one',     bn: 'ছোট্ট সোনা',    names: 'Baby Tutun', namesBn: 'ছোট্ট টুটুন' },
  grandparents: { en: 'Dadu & Thakuma',     bn: 'দাদু-ঠাকুমা',   names: 'Dadu & Thakuma', namesBn: 'দাদু ও ঠাকুমা' },
  sibling:      { en: 'my sibling',         bn: 'ভাই-বোন',      names: 'Didi & Bhai', namesBn: 'দিদি ও ভাই' },
  friend:       { en: 'my friend',          bn: 'বন্ধু',         names: 'Best Friends', namesBn: 'প্রিয় বন্ধুরা' },
  family:       { en: 'our family',         bn: 'পরিবার',       names: 'The Roy Family', namesBn: 'রায় পরিবার' },
  memory:       { en: 'a loved one',        bn: 'প্রিয়জন',       names: 'Loving memory', namesBn: 'চিরস্মরণীয়' },
};
const FEELING = {
  parents:      { en: "Imagine Maa & Baba's smile when they see this.",          bn: 'ভাবুন তো, মা-বাবা এটা দেখে কতটা খুশি হবেন।' },
  partner:      { en: 'Imagine their face when they unwrap this.',                bn: 'উপহারটা খোলার মুহূর্তে ওর মুখটা ভাবুন।' },
  baby:         { en: 'A memory your little one will treasure when they grow up.', bn: 'বড় হয়ে আপনার সোনামণি এই স্মৃতি যত্নে রাখবে।' },
  grandparents: { en: 'Dadu & Thakuma will show this to every guest.',            bn: 'দাদু-ঠাকুমা সব অতিথিকে এটা দেখাবেন।' },
  sibling:      { en: 'The best way to say what siblings never say out loud.',    bn: 'ভাই-বোনের না-বলা ভালোবাসা, এক ফ্রেমে।' },
  friend:       { en: "A gift that says 'you matter' without a single word.",     bn: 'একটা কথাও না বলে বলা — তুই আমার কাছে খুব দামি।' },
  family:       { en: "Your family's story, on your wall every day.",             bn: 'আপনার পরিবারের গল্প, রোজ চোখের সামনে।' },
  memory:       { en: 'A gentle way to keep them close, every day.',              bn: 'প্রিয় মানুষটিকে রোজ কাছে রাখার এক নরম উপায়।' },
};
function suggestLine(r, o, tl) {
  const bn = tl === 'bn';
  if (r === 'memory') return bn ? 'তোমার ভালোবাসাই আমাদের পথ দেখায়' : 'Your love lights our way, always';
  if (o === 'bhaiphonta') return bn ? 'ভাইয়ের কপালে দিলাম ফোঁটা' : 'Forever my protector, forever my friend';
  if (o === 'annaprashan') return bn ? 'প্রথম ভাতের আশীর্বাদ, অনেক ভালোবাসা' : "First rice, endless blessings";
  if (r === 'parents' && o === 'anniversary') return bn ? 'ভালোবাসা কাকে বলে, তোমাদের দেখেই শিখেছি' : 'Thank you for teaching us what love means';
  if (r === 'partner' && (o === 'wedding' || o === 'anniversary')) return bn ? 'দুটি মন, এক সুন্দর পথচলা' : 'Two hearts, one beautiful journey';
  if (o === 'birthday') return bn ? 'আরও অনেক হাসি আর ভালোবাসার বছর' : 'Many more years of smiles & love';
  if (o === 'griha') return bn ? 'নতুন ঘরে নতুন স্বপ্ন' : 'New home, new dreams, same love';
  if (r === 'grandparents') return bn ? 'আমাদের পরিবারের শিকড়, অনেক ভালোবাসা' : 'The roots of our family, with love';
  if (r === 'family') return bn ? 'একসাথে থাকাটাই আমাদের সবচেয়ে প্রিয়' : 'Together is our favourite place';
  return bn ? 'অনেক ভালোবাসা দিয়ে, তোমার জন্য' : 'Made with love, just for you';
}

const pageLang = () => (document.documentElement.getAttribute('lang') === 'bn' ? 'bn' : 'en');

function fmtDate(v) {
  if (!v) return '';
  const [y, m, d] = v.split('-');
  return `${d} · ${m} · ${y}`;
}

function source() {
  try {
    const s = new URLSearchParams(location.search).get('src');
    if (s) sessionStorage.setItem('ps-src', s);
    return sessionStorage.getItem('ps-src') || '';
  } catch { return ''; }
}
const SRC_LABEL = { ig: 'Instagram', fb: 'Facebook', yt: 'YouTube', qr: 'shop QR code', gmb: 'Google' };

export function initFrameBuilder() {
  const form = document.getElementById('frameBuilder');
  if (!form) { initWelcome(null); return; }

  const mock    = document.getElementById('frameMock');
  const elTitle = document.getElementById('mockTitle');
  const elNames = document.getElementById('mockNames');
  const elDate  = document.getElementById('mockDate');
  const elLine  = document.getElementById('mockLine');
  const elSize  = document.getElementById('mockSize');
  const feeling = document.querySelector('#createFeeling span');
  const sendBtn = document.getElementById('builderSend');
  const remind  = document.getElementById('builderRemind');
  const shareBt = document.getElementById('builderShare');
  const fileIn  = form.querySelector('input[name="photo"]');
  const mainPh  = mock.querySelector('[data-ph="main"]');
  let photoUrl = null;

  // restore
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (saved) {
      for (const [k, v] of Object.entries(saved)) {
        const els = form.querySelectorAll(`[name="${k}"]`);
        els.forEach(el => {
          if (el.type === 'radio') el.checked = el.value === v;
          else if (el.type !== 'file') el.value = v;
        });
      }
    }
  } catch {}

  function state() {
    const fd = new FormData(form);
    const s = {};
    for (const k of ['recipient', 'occasion', 'names', 'date', 'line', 'tlang', 'style', 'size']) s[k] = (fd.get(k) || '').toString().trim();
    return s;
  }

  function render() {
    const s = state();
    const tl = s.tlang || 'bn';
    const title = s.recipient === 'memory' ? MEMORY_TITLE : (TITLES[s.occasion] || TITLES.love);
    const r = RECIPIENT[s.recipient] || RECIPIENT.family;

    mock.classList.toggle('mock--collage', s.style !== 'classic');
    mock.classList.toggle('mock--classic', s.style === 'classic');
    mock.classList.toggle('mock--bn', tl === 'bn');
    mock.classList.toggle('mock--memory', s.recipient === 'memory');

    elTitle.textContent = title[tl];
    elNames.textContent = s.names || (tl === 'bn' ? r.namesBn : r.names);
    elNames.classList.toggle('is-placeholder', !s.names);
    elDate.textContent = fmtDate(s.date);
    elLine.textContent = s.line || suggestLine(s.recipient, s.occasion, tl);
    elLine.classList.toggle('is-placeholder', !s.line);
    elSize.textContent = (s.size || '12x18').replace('x', '″ × ') + '″';
    const lineInput = form.querySelector('[name="line"]');
    if (lineInput) lineInput.placeholder = suggestLine(s.recipient, s.occasion, tl);

    const f = FEELING[s.recipient] || FEELING.family;
    feeling.textContent = f[pageLang()];

    // WhatsApp message
    const occ = OCCASION_LABEL[s.occasion] || ['Gift', 'উপহার'];
    const src = source();
    const lines = [
      "Hi Photo Square! 💛 I'd love a personalised frame:",
      `• For: ${r.en}${s.recipient === 'memory' ? ' (in loving memory)' : ''}`,
      `• Occasion: ${occ[0]} (${occ[1]})`,
      `• Title: ${title[tl]}`,
      s.names ? `• Names: ${s.names}` : null,
      s.date ? `• Date: ${fmtDate(s.date).replace(/ · /g, '.')}` : null,
      `• Line: ${s.line || suggestLine(s.recipient, s.occasion, tl)}`,
      `• Style: ${s.style === 'classic' ? 'Classic, 1 photo' : 'Collage, 5 photos'}`,
      `• Size: ${s.size || '12x18'} inch`,
      '',
      "I'll send the photos in this chat. My city / PIN code: ",
    ].filter(l => l !== null);
    let msg = lines.join('\n');
    if (src) msg += `\n(via ${SRC_LABEL[src] || src})`;
    sendBtn.href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;

    if (shareBt) {
      shareBt.dataset.shareTitle = pageLang() === 'bn'
        ? `Photo Square-এ ${r.bn}-র জন্য একটা ফ্রেম ডিজাইন করছি 💛`
        : `I'm designing a ${occ[0].toLowerCase()} frame for ${r.en} at Photo Square 💛`;
    }

    try { localStorage.setItem(STORE, JSON.stringify(s)); } catch {}
  }

  form.addEventListener('input', render);
  form.addEventListener('change', render);
  form.addEventListener('submit', e => e.preventDefault());

  // Local photo preview (never uploaded)
  fileIn.addEventListener('change', () => {
    const f = fileIn.files && fileIn.files[0];
    if (!f) return;
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl = URL.createObjectURL(f);
    mainPh.style.backgroundImage = `url("${photoUrl}")`;
    mainPh.classList.add('has-photo');
  });

  // Yearly reminder (.ics), 10 days before the special date
  remind.addEventListener('click', () => {
    const s = state();
    const dateInput = form.querySelector('[name="date"]');
    if (!s.date) {
      dateInput.focus();
      dateInput.closest('.field').classList.add('needs-value');
      setTimeout(() => dateInput.closest('.field').classList.remove('needs-value'), 2400);
      return;
    }
    const occ = (OCCASION_LABEL[s.occasion] || ['Special day'])[0];
    const who = s.names || (RECIPIENT[s.recipient] || RECIPIENT.family).en;
    const [y, m, d] = s.date.split('-').map(Number);
    const now = new Date();
    let year = now.getFullYear();
    let remindOn = new Date(year, m - 1, d - 10);
    if (remindOn < now) remindOn = new Date(++year, m - 1, d - 10);
    const pad = n => String(n).padStart(2, '0');
    const ymd = dt => `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}`;
    const end = new Date(remindOn); end.setDate(end.getDate() + 1);
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Photo Square//Frame Reminder//EN', 'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `UID:${Date.now()}-${Math.random().toString(36).slice(2)}@photosquare.co.in`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ymd(remindOn)}`,
      `DTEND;VALUE=DATE:${ymd(end)}`,
      'RRULE:FREQ=YEARLY',
      `SUMMARY:🎁 ${occ} for ${who} in 10 days — order the frame`,
      `DESCRIPTION:A little reminder from Photo Square, Maynaguri 💛\\nWhatsApp us your photos: https://wa.me/${WA}\\nDesign your frame idea: https://photosquare.co.in/#create`,
      'BEGIN:VALARM', 'TRIGGER:PT9H', 'ACTION:DISPLAY', `DESCRIPTION:${occ} for ${who} is coming up`, 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'photo-square-reminder.ics';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    remind.classList.add('is-done');
  });

  // Re-render dynamic text when the site language changes
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  render();
  initWelcome(state);
}

/* ── Warm welcome-back note (once per session) ── */
function initWelcome(getState) {
  const toast = document.getElementById('welcomeToast');
  if (!toast) return;
  let visits = 0;
  try {
    visits = Number(localStorage.getItem('ps-visits') || 0) + 1;
    if (!sessionStorage.getItem('ps-session')) {
      localStorage.setItem('ps-visits', String(visits));
      sessionStorage.setItem('ps-session', '1');
    } else return; // already greeted this session
  } catch { return; }
  if (visits < 2) return;

  const bn = pageLang() === 'bn';
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch {}
  const planning = saved && (saved.names || saved.date);
  const occ = saved ? (OCCASION_LABEL[saved.occasion] || ['frame', 'ফ্রেম']) : null;
  const who = saved ? (saved.names || (RECIPIENT[saved.recipient] || RECIPIENT.family)[bn ? 'bn' : 'en']) : '';

  const text = planning
    ? (bn ? `আবার স্বাগতম! 💛 ${who}-র ${occ[1]} ফ্রেমের পরিকল্পনা চলছে তো?` : `Welcome back! 💛 Still planning the ${occ[0].toLowerCase()} frame for ${who}?`)
    : (bn ? 'আবার আসার জন্য ধন্যবাদ 💛 আপনার স্মৃতিগুলো ফ্রেমে বাঁধাতে আমরা তৈরি।' : 'Lovely to see you again 💛 Your memories are always welcome here.');
  const cta = planning ? (bn ? 'চালিয়ে যান' : 'Continue') : (bn ? 'ফ্রেম ডিজাইন করুন' : 'Design a frame');

  toast.innerHTML = '';
  const p = document.createElement('p'); p.textContent = text;
  const a = document.createElement('a'); a.href = '#create'; a.className = 'welcome-toast__cta'; a.textContent = cta + ' →';
  const x = document.createElement('button'); x.type = 'button'; x.className = 'welcome-toast__close'; x.setAttribute('aria-label', 'Dismiss'); x.textContent = '×';
  toast.append(p, a, x);
  const hide = () => { toast.classList.remove('is-visible'); setTimeout(() => { toast.hidden = true; }, 400); };
  x.addEventListener('click', hide);
  a.addEventListener('click', hide);
  setTimeout(() => { toast.hidden = false; requestAnimationFrame(() => toast.classList.add('is-visible')); }, 2200);
  setTimeout(hide, 12000);
}
