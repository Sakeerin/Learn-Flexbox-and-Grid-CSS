// ---------- Utilities ----------
const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

// Theme helpers
const themeKey = 'gf-theme';
const applyTheme = t => document.documentElement.setAttribute('data-theme', t);

// Include HTML partials (header, content, footer) and replace placeholders
async function includeFragments() {
  const placeholders = $$('[data-include]');
  for (const ph of placeholders) {
    const url = ph.getAttribute('data-include');
    const res = await fetch(url);
    const html = await res.text();
    // Replace placeholder with actual nodes (ensures direct children for CSS Grid)
    const tmp = document.createElement('template');
    tmp.innerHTML = html.trim();
    ph.replaceWith(tmp.content.cloneNode(true));
  }
}

// Initialize site after partials loaded
function initSite() {
  // Persist theme
  const currentTheme = localStorage.getItem(themeKey);
  if (currentTheme) applyTheme(currentTheme);

  // Topbar buttons
  const btnNav = $('#btnNav');
  const btnTheme = $('#btnTheme');
  const sidebar = document.getElementById('sidebar');
  if (btnNav && sidebar) {
    btnNav.setAttribute('aria-controls', 'sidebar');
    btnNav.setAttribute('aria-expanded', 'false');
    btnNav.addEventListener('click', () => {
        const open = document.body.classList.toggle('nav-open');
        btnNav.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  btnNav?.addEventListener('click', () => document.body.classList.toggle('nav-open'));
  btnTheme?.addEventListener('click', () => {
    const now = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(now);
    localStorage.setItem(themeKey, now);
  });

  // Search filter (menu)
  const menuLinks = $$('#menu a');
  $('#searchMenu')?.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase().trim();
    menuLinks.forEach(a => {
      const text = a.textContent.toLowerCase();
      a.parentElement.style.display = text.includes(q) ? '' : 'none';
    });
  });

  // Scroll spy (active menu)
  const sections = $$('#content section[id]');
  if (sections.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          menuLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${entry.target.id}`));
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });
    sections.forEach(sec => io.observe(sec));
  }

  // ---------- Example runners ----------
  function runCSS(demoSel, cssSel) {
    const demo = document.querySelector(demoSel);
    const ta = document.querySelector(cssSel);
    if (!demo || !ta) return;
    const id = demo.id || `demo-${Math.random().toString(36).slice(2)}`;
    demo.id = id;
    const css = `#${id} { ${ta.value} }`;
    let style = document.getElementById('style-' + id);
    if (!style) {
      style = document.createElement('style');
      style.id = 'style-' + id;
      document.head.appendChild(style);
    }
    style.textContent = css;
  }
  function runCSS2(demoSel, cssSel1, cssSel2) {
    const demo = document.querySelector(demoSel);
    const id = demo.id || `demo-${Math.random().toString(36).slice(2)}`;
    demo.id = id;
    const css1 = document.querySelector(cssSel1).value;
    const css2 = document.querySelector(cssSel2).value;
    const css = `#${id} { ${css1} }\n${css2.replaceAll('#demo-', '#' + id)}`;
    let style = document.getElementById('style-' + id);
    if (!style) {
      style = document.createElement('style');
      style.id = 'style-' + id;
      document.head.appendChild(style);
    }
    style.textContent = css;
  }
  function resetCSS(demoSel, cssSel) {
    const ta = document.querySelector(cssSel);
    if (!ta) return;
    ta.value = ta.defaultValue;
    const demo = document.querySelector(demoSel);
    if (!demo) return;
    const id = demo.id;
    const style = document.getElementById('style-' + id);
    if (style) style.remove();
  }
  function resetCSS2(demoSel, cssSel1, cssSel2) {
    const ta1 = document.querySelector(cssSel1);
    const ta2 = document.querySelector(cssSel2);
    if (ta1) ta1.value = ta1.defaultValue;
    if (ta2) ta2.value = ta2.defaultValue;
    const demo = document.querySelector(demoSel);
    if (!demo) return;
    const id = demo.id;
    const style = document.getElementById('style-' + id);
    if (style) style.remove();
  }
  function copyText(txt) {
    if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(txt);
    const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
  }
  function copyHTML(demoSel) {
    const demo = document.querySelector(demoSel);
    if (!demo) return;
    const pretty = demo.cloneNode(true);
    pretty.querySelectorAll('[style]').forEach(el => el.setAttribute('style', el.getAttribute('style')));
    copyText(pretty.innerHTML.trim());
    toast('คัดลอก HTML แล้ว');
  }
  function toast(msg) {
    const t = document.createElement('div');
    t.textContent = msg;
    Object.assign(t.style, {
      position:'fixed', inset:'auto 16px 16px auto', background:'var(--card)', color:'var(--text)',
      border:'1px solid var(--border)', borderRadius:'10px', padding:'8px 12px', boxShadow:'var(--shadow)', zIndex: 99
    });
    document.body.appendChild(t);
    setTimeout(()=>t.remove(),1500);
  }

  // Hook buttons
  $$('[data-run]').forEach(btn => {
    const [demoSel, cssSel] = btn.getAttribute('data-run').split(' ');
    btn.addEventListener('click', () => { runCSS(demoSel, cssSel); toast('รันแล้ว'); });
  });
  $$('[data-reset]').forEach(btn => {
    const [demoSel, cssSel] = btn.getAttribute('data-reset').split(' ');
    btn.addEventListener('click', () => { resetCSS(demoSel, cssSel); toast('รีเซ็ตแล้ว'); });
  });
  $$('[data-run-two]').forEach(btn => {
    const [demoSel, cssSel1, cssSel2] = btn.getAttribute('data-run-two').split(' ');
    btn.addEventListener('click', () => { runCSS2(demoSel, cssSel1, cssSel2); toast('รันแล้ว'); });
  });
  $$('[data-reset-two]').forEach(btn => {
    const [demoSel, cssSel1, cssSel2] = btn.getAttribute('data-reset-two').split(' ');
    btn.addEventListener('click', () => { resetCSS2(demoSel, cssSel1, cssSel2); toast('รีเซ็ตแล้ว'); });
  });
  $$('[data-copy-css]').forEach(btn => {
    const [demoSel, cssSel] = btn.getAttribute('data-copy-css').split(' ');
    btn.addEventListener('click', () => {
      const demo = document.querySelector(demoSel);
      if (!demo) return;
      const id = demo.id || `demo-${Math.random().toString(36).slice(2)}`;
      demo.id = id;
      const css = document.querySelector(cssSel).value;
      copyText(`#${id} {\n${css}\n}`);
      toast('คัดลอก CSS แล้ว');
    });
  });
  $$('[data-copy-css-two]').forEach(btn => {
    const [demoSel, cssSel1, cssSel2] = btn.getAttribute('data-copy-css-two').split(' ');
    btn.addEventListener('click', () => {
      const demo = document.querySelector(demoSel);
      if (!demo) return;
      const id = demo.id || `demo-${Math.random().toString(36).slice(2)}`;
      demo.id = id;
      const css1 = document.querySelector(cssSel1).value;
      const css2 = document.querySelector(cssSel2).value;
      copyText(`#${id} {\n${css1}\n}\n${css2.replaceAll('#demo-', '#' + id)}`);
      toast('คัดลอก CSS แล้ว');
    });
  });
  $$('[data-copy-html]').forEach(btn => {
    const demoSel = btn.getAttribute('data-copy-html');
    btn.addEventListener('click', () => copyHTML(demoSel));
  });
  $$('[data-preset]').forEach(btn => {
    const target = btn.getAttribute('data-preset');
    const value = btn.getAttribute('data-value');
    btn.addEventListener('click', () => { document.querySelector(target).value = value; toast('ใส่พรีเซ็ตแล้ว'); });
  });

  // FLEX sliders (grow/shrink/basis)
  function bindFlexSlider(i) {
    const g = document.querySelector('#g'+i), s = document.querySelector('#s'+i), b = document.querySelector('#b'+i), v = document.querySelector('#v'+i), it = document.querySelector(`#demo-flex-3 [data-i="${i}"]`);
    if (!g || !s || !b || !v || !it) return;
    function apply() {
      const val = `${g.value} ${s.value} ${b.value}px`;
      it.style.flex = val;
      v.textContent = val;
    }
    [g,s,b].forEach(el => el && el.addEventListener('input', apply));
    apply();
  }
  [1,2,3].forEach(bindFlexSlider);

  // Playground
  const playDemo = document.querySelector('#demo-play-1');
  const playTA = document.querySelector('#css-play-1');
  const playItemsTA = document.querySelector('#css-play-1-items');
  if (playDemo && playTA && playItemsTA) {
    const playRun = () => {
      const id = playDemo.id || 'demo-play-1';
      const css = `#${id} { ${playTA.value} }\n#${id} .item { ${playItemsTA.value} }`;
      let style = document.getElementById('style-' + id);
      if (!style) { style = document.createElement('style'); style.id = 'style-' + id; document.head.appendChild(style); }
      style.textContent = css;
      toast('รันแล้ว');
    };
    document.querySelector('#runPlay')?.addEventListener('click', playRun);
    document.querySelector('#resetPlay')?.addEventListener('click', () => {
      playTA.value = playTA.defaultValue;
      playItemsTA.value = playItemsTA.defaultValue;
      const style = document.getElementById('style-' + (playDemo.id || 'demo-play-1'));
      if (style) style.remove();
      toast('รีเซ็ตแล้ว');
    });
    document.querySelector('#copyPlay')?.addEventListener('click', () => {
      const html = playDemo.innerHTML.trim();
      const css = `#${playDemo.id || 'demo-play-1'} { ${playTA.value} }\n#${playDemo.id || 'demo-play-1'} .item { ${playItemsTA.value} }`;
      copyText(`<!-- HTML -->\n${html}\n\n/* CSS */\n${css}`);
      toast('คัดลอก HTML + CSS แล้ว');
    });
    $$('input[name="mode"]').forEach(r => {
      r.addEventListener('change', () => {
        if (r.checked) {
          if (r.value === 'flex') {
            playTA.value = `display: flex;\nflex-wrap: wrap;\ngap: 12px;\njustify-content: center;\nalign-items: center;`;
          } else {
            playTA.value = `display: grid;\ngrid-template-columns: repeat(auto-fit, minmax(140px, 1fr));\ngap: 12px;\nplace-items: center;`;
          }
          playRun();
        }
      });
    });
    document.querySelector('#addItem')?.addEventListener('click', () => {
      const n = playDemo.children.length + 1;
      const d = document.createElement('div');
      d.className = 'item' + (n%3===2?' alt': n%3===0?' alt2': '');
      d.textContent = n;
      playDemo.appendChild(d);
    });
    document.querySelector('#removeItem')?.addEventListener('click', () => {
      if (playDemo.lastElementChild) playDemo.removeChild(playDemo.lastElementChild);
    });
  }

  // Close sidebar on link click (mobile)
  $$('#menu a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('nav-open')));
}

// Boot
document.addEventListener('DOMContentLoaded', async () => {
  // Apply stored theme early to avoid flash
  const currentTheme = localStorage.getItem(themeKey);
  if (currentTheme) applyTheme(currentTheme);
  await includeFragments();
  initSite();
});
