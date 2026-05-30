
  // Particles
  const pc = document.getElementById('particles');
  for (let i = 0; i < 28; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.cssText = `left:${Math.random()*100}%;width:${Math.random()*3+1}px;height:${Math.random()*3+1}px;animation-duration:${Math.random()*12+8}s;animation-delay:${Math.random()*12}s;background:${Math.random()>.5?'#c8962a':'#8b0000'};`;
    pc.appendChild(p);
  }

  // Storage
  const KEY = 'deathnote_v2';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const store = d => localStorage.setItem(KEY, JSON.stringify(d));

  // Book
  const book = document.getElementById('book');
  function openBook() { book.classList.add('open'); render(); }
  function closeBook() { book.classList.remove('open'); }

  // Render
  function render() {
    const entries = load();
    document.getElementById('entryCount').textContent =
      entries.length === 0 ? '0 souls claimed' : `${entries.length} soul${entries.length > 1 ? 's' : ''} claimed`;
    const area = document.getElementById('entriesArea');
    if (!entries.length) { area.innerHTML = '<div class="no-entries">No names have been written…</div>'; return; }
    area.innerHTML = entries.map(e => `
      <div class="entry">
        <div class="entry-row">
          <span class="entry-name">${esc(e.name)}</span>
          <span class="entry-time">${e.time}</span>
        </div>
        ${e.cause ? `<div class="entry-cause">${esc(e.cause)}</div>` : ''}
      </div>`).join('');
  }

  function esc(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

  // Write
  function writeName() {
    const ni = document.getElementById('nameInput');
    const ci = document.getElementById('causeInput');
    const name = ni.value.trim();
    if (!name) {
      ni.focus();
      ni.style.borderBottomColor = '#cc0000';
      setTimeout(() => ni.style.borderBottomColor = '', 1000);
      return;
    }
    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const entries = load();
    entries.unshift({ name, cause: ci.value.trim(), time, ts: Date.now() });
    store(entries);
    ni.value = ''; ci.value = '';
    render();
    triggerBell(name);
  }

  // Bell
  function triggerBell(name) {
    // Flash
    const flash = document.getElementById('screenFlash');
    flash.classList.remove('flash');
    void flash.offsetWidth;
    flash.classList.add('flash');
    flash.addEventListener('animationend', () => flash.classList.remove('flash'), { once: true });

    // Drips
    const drips = document.getElementById('bloodDrips');
    drips.innerHTML = '';
    for (let i = 0; i < 14; i++) {
      const d = document.createElement('div');
      d.className = 'drip';
      const len = 70 + Math.random() * 180;
      const dur = 0.7 + Math.random() * 0.9;
      d.style.cssText = `left:${Math.random()*100}%;width:${3+Math.random()*7}px;--drip-len:${len}px;--drip-dur:${dur}s;animation-delay:${Math.random()*0.35}s;`;
      drips.appendChild(d);
    }

    // Bell overlay
    document.getElementById('bellName').textContent = name;
    const overlay = document.getElementById('bellOverlay');
    overlay.classList.remove('active');
    void overlay.offsetWidth;
    overlay.classList.add('active');

    // Audio
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [[220, 0], [165, 0.12], [110, 0.28]].forEach(([freq, delay]) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g); g.connect(ctx.destination);
        o.type = 'sine';
        o.frequency.setValueAtTime(freq, ctx.currentTime + delay);
        g.gain.setValueAtTime(0.28, ctx.currentTime + delay);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 1.8);
        o.start(ctx.currentTime + delay);
        o.stop(ctx.currentTime + delay + 1.8);
      });
    } catch(e) {}
  }

  function dismissBell() {
    const overlay = document.getElementById('bellOverlay');
    overlay.style.transition = 'opacity 0.4s';
    overlay.style.opacity = '0';
    setTimeout(() => {
      overlay.classList.remove('active');
      overlay.style.opacity = '';
      overlay.style.transition = '';
      document.getElementById('bloodDrips').innerHTML = '';
    }, 420);
  }

  // Clear
  function clearAll() {
    if (!confirm('Erase all records from the Death Note? This cannot be undone.')) return;
    localStorage.removeItem(KEY);
    render();
  }

  // Keyboard
  document.getElementById('nameInput').addEventListener('keydown', e => { if (e.key === 'Enter') document.getElementById('causeInput').focus(); });
  document.getElementById('causeInput').addEventListener('keydown', e => { if (e.key === 'Enter') writeName(); });
