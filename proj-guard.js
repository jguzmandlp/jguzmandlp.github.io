/* Candado para las páginas de proyectos privados.
   Se carga en el <head> de cada página protegida. Usa la misma clave y el mismo
   sessionStorage que el modal del index: si ya pusiste la clave ahí, entra directo.
   Para cambiar la clave, cambia PASS_HASH aquí Y en index.html.
   Ojo: es un sitio estático; esto oculta el contenido a la vista, no es seguridad de servidor. */
(function () {
  var PASS_HASH = '292ff9b57506228af93442578476732c8effef45a2ef9f67031788ce9c8d017e';
  var UNLOCK_KEY = 'jg-proj-unlocked';
  try { if (sessionStorage.getItem(UNLOCK_KEY) === '1') return; } catch (e) {}

  var script = document.currentScript;
  var home = (script && script.getAttribute('data-home')) || 'index.html';
  var en = true;
  try { en = localStorage.getItem('jg_site_lang_v2') !== 'es'; } catch (e) {}
  var T = en
    ? { title: 'Password-protected project', sub: 'This case study is private. Enter the password to view it.', label: 'Password', enter: 'Enter', back: 'Back', empty: 'Enter the password.', wrong: 'Wrong password. Try again.', nocrypto: 'Your browser can’t check the password.', show: 'Show password', hide: 'Hide password' }
    : { title: 'Proyecto protegido con clave', sub: 'Este caso de estudio es privado. Ingresa la clave para verlo.', label: 'Clave', enter: 'Entrar', back: 'Volver', empty: 'Escribe la clave.', wrong: 'Clave incorrecta. Intenta de nuevo.', nocrypto: 'Tu navegador no puede verificar la clave.', show: 'Mostrar clave', hide: 'Ocultar clave' };

  var css = document.createElement('style');
  css.textContent =
    'html,body{background:#060606!important;overflow:hidden!important}' +
    'body>*:not(#pg-gate){display:none!important}' +
    '#pg-gate{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:20px;background:#060606}' +
    '#pg-gate .b{background:#0d0d0d;border:1px solid rgba(192,32,26,.35);border-radius:10px;padding:34px 30px;max-width:380px;width:100%;box-sizing:border-box;text-align:center;font-family:"Space Mono","Courier New",monospace;color:#eee;box-shadow:0 24px 70px rgba(0,0,0,.6)}' +
    '#pg-gate .ey{display:inline-flex;align-items:center;gap:8px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#c0201a;margin-bottom:16px}' +
    '#pg-gate .ey svg{width:14px;height:14px}' +
    '#pg-gate h1{font-size:18px;margin:0 0 10px;color:#fff;font-weight:700}' +
    '#pg-gate p.s{font-size:13px;line-height:1.65;color:#999;margin:0 0 24px}' +
    '#pg-gate form{text-align:left}' +
    '#pg-gate label{display:block;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#999;margin-bottom:8px}' +
    '#pg-gate .f{position:relative}' +
    '#pg-gate input{width:100%;box-sizing:border-box;font:inherit;font-size:14px;letter-spacing:.06em;color:#fff;background:#060606;border:1px solid rgba(255,255,255,.2);border-radius:4px;padding:12px 46px 12px 14px}' +
    '#pg-gate input:focus{outline:none;border-color:#c0201a;box-shadow:0 0 0 3px rgba(192,32,26,.25)}' +
    '#pg-gate input[aria-invalid=true]{border-color:#e0271f}' +
    '#pg-gate .eye{position:absolute;top:50%;right:4px;transform:translateY(-50%);width:38px;height:38px;display:flex;align-items:center;justify-content:center;background:none;border:none;border-radius:4px;color:#999;cursor:pointer}' +
    '#pg-gate .eye:hover{color:#fff}#pg-gate .eye svg{width:18px;height:18px}' +
    '#pg-gate .eye .off{display:none}#pg-gate .eye[aria-pressed=true] .on{display:none}#pg-gate .eye[aria-pressed=true] .off{display:block}' +
    '#pg-gate .err{min-height:18px;font-size:12px;color:#ff5a52;margin:8px 0 14px}' +
    '#pg-gate .ac{display:flex;gap:10px}' +
    '#pg-gate .ac>*{flex:1;box-sizing:border-box;font-family:inherit;font-size:12px;letter-spacing:.05em;text-transform:uppercase;padding:12px 16px;border-radius:4px;cursor:pointer;text-align:center;text-decoration:none;transition:background .2s ease}' +
    '#pg-gate .go{background:#c0201a;color:#fff;border:none}#pg-gate .go:hover{background:#e0271f}#pg-gate .go[disabled]{opacity:.6;cursor:wait}' +
    '#pg-gate .bk{background:transparent;border:1px solid rgba(255,255,255,.25);color:#ddd}#pg-gate .bk:hover{background:rgba(255,255,255,.08)}' +
    '#pg-gate .go:focus-visible,#pg-gate .bk:focus-visible,#pg-gate .eye:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
    '@keyframes pgShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}' +
    '#pg-gate .f.shake{animation:pgShake .3s ease}@media (prefers-reduced-motion:reduce){#pg-gate .f.shake{animation:none}}';
  document.head.appendChild(css);

  var I = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"';
  function mount() {
    var name = (document.title || '').split(/\s[—-]\s/)[0];
    var g = document.createElement('div');
    g.id = 'pg-gate'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); g.setAttribute('aria-labelledby', 'pg-t');
    g.innerHTML =
      '<div class="b"><span class="ey"><svg ' + I + '><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><span class="n"></span></span>' +
      '<h1 id="pg-t">' + T.title + '</h1><p class="s">' + T.sub + '</p>' +
      '<form novalidate><label for="pg-p">' + T.label + '</label><div class="f">' +
      '<input id="pg-p" type="password" autocomplete="current-password" spellcheck="false" autocapitalize="off" aria-describedby="pg-e">' +
      '<button type="button" class="eye" aria-pressed="false" aria-label="' + T.show + '"><svg class="on" ' + I + '><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg><svg class="off" ' + I + '><path d="M3 3l18 18"/><path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2"/><path d="M6.6 6.6C3.9 8.4 2 12 2 12s3.5 7 10 7a9.9 9.9 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg></button>' +
      '</div><p class="err" id="pg-e" role="alert"></p><div class="ac"><button type="submit" class="go">' + T.enter + '</button><a class="bk" href="' + home + '">' + T.back + '</a></div></form></div>';
    g.querySelector('.n').textContent = name;
    document.body.appendChild(g);

    var input = g.querySelector('input'), err = g.querySelector('.err'), go = g.querySelector('.go'), eye = g.querySelector('.eye'), field = g.querySelector('.f');
    function setErr(m) { err.textContent = m || ''; input.setAttribute('aria-invalid', m ? 'true' : 'false'); }
    eye.addEventListener('click', function () {
      var show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      eye.setAttribute('aria-pressed', String(show));
      eye.setAttribute('aria-label', show ? T.hide : T.show);
      input.focus();
    });
    g.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value.trim();
      if (!v) { setErr(T.empty); input.focus(); return; }
      if (!window.crypto || !crypto.subtle) { setErr(T.nocrypto); return; }
      go.disabled = true;
      crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)).then(function (buf) {
        var h = Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
        go.disabled = false;
        if (h === PASS_HASH) {
          try { sessionStorage.setItem(UNLOCK_KEY, '1'); } catch (x) {}
          location.reload();
        } else {
          setErr(T.wrong);
          field.classList.remove('shake'); void field.offsetWidth; field.classList.add('shake');
          input.select();
        }
      });
    });
    setTimeout(function () { input.focus(); }, 50);
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
