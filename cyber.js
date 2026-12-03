/* cyber.js: hidden terminal + mini capture-the-flag. No dependencies. */
(() => {
  const css = `
  .cy-btn{position:fixed;right:20px;bottom:20px;z-index:999;font:12px var(--mono,monospace);background:#111;color:#c8f560;border:1px solid #c8f560;border-radius:30px;padding:11px 16px;cursor:pointer}
  .cy-win{position:fixed;right:20px;bottom:72px;z-index:1000;width:min(540px,calc(100vw - 40px));height:min(420px,70vh);display:none;flex-direction:column;background:rgba(14,15,13,.96);color:#e8e6df;border:1px solid #3a3b35;border-radius:14px;box-shadow:0 24px 70px rgba(0,0,0,.4);font:13px/1.55 var(--mono,monospace);overflow:hidden}
  .cy-win.open{display:flex}
  .cy-bar{display:flex;justify-content:space-between;padding:10px 14px;border-bottom:1px solid #2c2d28;color:#aaa79e}
  .cy-bar button{background:none;border:0;color:inherit;cursor:pointer;font:inherit}
  .cy-out{flex:1;overflow-y:auto;padding:12px 14px;white-space:pre-wrap;word-break:break-word}
  .cy-form{display:flex;gap:8px;padding:10px 14px;border-top:1px solid #2c2d28;color:#c8f560}
  .cy-form input{flex:1;min-width:0;background:none;border:0;outline:0;color:#e8e6df;font:16px var(--mono,monospace)}`;
  document.head.append(Object.assign(document.createElement('style'), { textContent: css }));

  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || '', textContent: text || '' });
  const btn = el('button', 'cy-btn', '>_ hack this site');
  const win = el('div', 'cy-win');
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-label', 'Terminal');
  const bar = el('div', 'cy-bar'), close = el('button', '', 'close ✕');
  bar.append(el('span', '', 'guest@pvh:~'), close);
  const out = el('div', 'cy-out');
  out.setAttribute('aria-live', 'polite');
  const form = el('form', 'cy-form'), input = el('input');
  input.setAttribute('aria-label', 'Command');
  input.autocomplete = 'off'; input.spellcheck = false; input.autocapitalize = 'off';
  form.append(el('span', '', '$'), input);
  win.append(bar, out, form);
  document.body.append(btn, win);

  // textContent only: visitor input is never parsed as HTML
  const print = (t) => { out.append(el('div', '', t)); out.scrollTop = out.scrollHeight; };

  const flags = ['PVH{view_the_console}', 'PVH{encoding_is_not_encryption}', 'PVH{caesar_would_be_proud}'];
  const found = new Set();
  const hints = [
    'Developers leave notes in the browser console (F12).',
    'There is a hidden file here. Try: ls -a. Then look up Base64.',
    'Run: cat cipher.txt. Every letter is shifted by the same amount.'
  ];
  const files = {
    'about.txt': 'Praanesh V Hiremath. IT engineering student, Bengaluru. Builds AI systems.',
    'projects.txt': 'Carma AI | YouTube-to-MP3 | Amazon-style shop | BST Visualizer | AutoSphere (in progress)',
    'contact.txt': 'praaneshiremath@gmail.com',
    '.secret': btoa(flags[1]),
    'cipher.txt': 'SYK{fdhvdu_zrxog_eh_surxg}'
  };

  const commands = {
    help: () => 'ls [-a]   cat <file>   whoami   hint   flag <value>   clear   exit',
    ls: (a) => Object.keys(files).filter((f) => a === '-a' || !f.startsWith('.')).join('   '),
    cat: (a) => Object.hasOwn(files, a) ? files[a] : 'cat: no such file',
    whoami: () => 'guest (nice try, not root)',
    sudo: () => 'Permission denied. This incident will be reported. (It will not.)',
    hint: () => { const i = flags.findIndex((f) => !found.has(f)); return i < 0 ? 'Nothing left to find.' : hints[i]; },
    flag: (a) => {
      if (!flags.includes(a)) return 'Wrong flag.';
      found.add(a);
      return found.size < flags.length
        ? `Correct. ${found.size}/${flags.length} captured.`
        : 'ACCESS GRANTED. All 3 flags captured.\nMail praaneshiremath@gmail.com with the subject "I got root".';
    },
    clear: () => { out.textContent = ''; },
    exit: () => { toggle(false); }
  };

  const run = (line) => {
    print('$ ' + line);
    if (/<\s*\w+/.test(line)) return print('XSS attempt noticed. Input here is printed as text, never run.');
    const [name, ...rest] = line.split(/\s+/);
    const result = Object.hasOwn(commands, name) ? commands[name](rest.join(' ')) : 'command not found. Type help.';
    if (result) print(result);
  };

  function toggle(open) {
    win.classList.toggle('open', open);
    if (open) {
      if (!out.childElementCount) print('3 flags are hidden on this site. Type help to start, hint if stuck.');
      input.focus();
    } else btn.focus();
  }

  btn.addEventListener('click', () => toggle(!win.classList.contains('open')));
  close.addEventListener('click', () => toggle(false));
  form.addEventListener('submit', (e) => { e.preventDefault(); const v = input.value.trim(); input.value = ''; if (v) run(v); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && win.classList.contains('open')) toggle(false); });

  console.log('%cCurious? Good. Flag 1: ' + flags[0], 'color:#e8622c;font-size:14px');

  // "Decrypt" headings as they scroll into view
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const glyphs = '01#$%&<>/\\*+=';
  const decrypt = (h) => {
    const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push([walker.currentNode, walker.currentNode.nodeValue]);
    let frame = 0;
    const total = 18;
    const timer = setInterval(() => {
      frame++;
      nodes.forEach(([node, text]) => {
        const shown = Math.floor((frame / total) * text.length);
        node.nodeValue = text.slice(0, shown) + text.slice(shown).replace(/\S/g, () => glyphs[Math.random() * glyphs.length | 0]);
      });
      if (frame >= total) clearInterval(timer);
    }, 40);
  };
  const seen = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { seen.unobserve(en.target); decrypt(en.target); }
  }), { threshold: 0.6 });
  document.querySelectorAll('main h1, main h2').forEach((h) => seen.observe(h));
})();
