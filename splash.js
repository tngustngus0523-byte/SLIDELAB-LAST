/* SlideRead 스플래시 화면 (약 5초)
   index.html·app.html 의 <body> 바로 다음 줄에서 불러와요: <script src="splash.js"></script>
   - 앱을 새로 열거나 새로고침하면 매번 보여요. 앱 안에서 페이지를 옮길 때만 건너뛰어요. 화면을 누르면 바로 넘어가요.
   - 주소 끝에 ?splash=1 → 매번 보기 / ?splash=still → 마지막 장면에서 멈춤 (앱스토어용 이미지 캡처)
   흐름: 가는 선 하나 → 선이 펼쳐져 큰 슬라이드 → 내용이 채워짐 → 뒤로 슬라이드 두 장이 겹쳐 덱이 됨
        → 빛이 한 번 지나감 → 로고·문구 → 화면 안으로 부드럽게 빨려 들어가며 시작 */
(function () {
  'use strict';
  var q = location.search, force = /[?&]splash=(1|still)/.test(q), still = /[?&]splash=still/.test(q);
  /* 언제 보여 줄까: 앱을 새로 열거나 새로고침할 때는 항상 보여 주고,
     앱 안에서 페이지를 옮길 때(홈페이지 ↔ 앱, 뒤로 가기)만 건너뛰어요. */
  function markSkip() { try { sessionStorage.setItem('sr.skip', '1'); } catch (e) {} }
  window.SRSplashSkip = markSkip;   // 앱 안에서 코드로 페이지를 옮길 때 부르면 다음 페이지에서 건너뛰어요
  document.addEventListener('click', function (e) {   // 앱 안 링크(홈페이지 ↔ 앱)를 누르면 다음 화면에서 건너뛰기
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var href = a.getAttribute('href') || '';
    if (/^(index|app)\.html/.test(href) && a.target !== '_blank') markSkip();
  }, true);
  try {
    var nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
    var skipOnce = sessionStorage.getItem('sr.skip') === '1'; sessionStorage.removeItem('sr.skip');
    if (!force && (skipOnce || nav.type === 'back_forward')) return;
  } catch (e) {}
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TOTAL = 5000;                                   // 전체 길이(ms) — 늘리거나 줄이려면 이 값만 바꾸세요
  var E = 'cubic-bezier(.65,0,.35,1)', OUT = 'cubic-bezier(.16,1,.3,1)';

  var css = [
    '#sr-splash{position:fixed;inset:0;z-index:2147483000;background:#0d0d0f;color:#f3f3ef;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(36px,7vh,64px);font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Pretendard","Malgun Gothic","Segoe UI",sans-serif;-webkit-font-smoothing:antialiased;overflow:hidden;cursor:pointer;padding:env(safe-area-inset-top) 20px env(safe-area-inset-bottom);opacity:0;animation:srIn .6s ease forwards}',
    '#sr-splash.out{animation:srOut .7s ' + E + ' forwards}',
    '#sr-splash.out .deck{animation:srZoom .7s ' + E + ' forwards}',
    /* 배경: 아주 옅은 빛 */
    '#sr-splash .halo{position:absolute;left:50%;top:44%;width:140vmax;height:140vmax;transform:translate(-50%,-50%);background:radial-gradient(closest-side,rgba(255,255,255,.06),rgba(255,255,255,0) 55%);opacity:0;animation:srFade 2.2s 1.2s ease forwards;pointer-events:none}',
    /* 덱 */
    '#sr-splash .deck{position:relative;width:min(640px,78vw,88vh);aspect-ratio:16/10}',
    '#sr-splash .sl{position:absolute;inset:0;border-radius:clamp(14px,2.4vw,20px)}',
    /* 첫 장면: 가로선 */
    '#sr-splash .line{position:absolute;left:0;right:0;top:50%;height:2px;margin-top:-1px;background:#f3f3ef;border-radius:2px;transform:scaleX(0);animation:srLine .9s .25s ' + E + ' forwards, srHide .01s 1.35s forwards}',
    /* 앞 슬라이드: 선에서 펼쳐짐 */
    '#sr-splash .front{background:#f3f3ef;transform:scaleY(0);transform-origin:center;animation:srUnfold .75s 1.15s ' + E + ' forwards;box-shadow:0 30px 80px rgba(0,0,0,.55);overflow:hidden}',
    '#sr-splash .front svg{position:absolute;inset:0;width:100%;height:100%}',
    '#sr-splash .tx{fill:#0d0d0f;transform-box:fill-box;transform-origin:left center;transform:scaleX(0)}',
    '#sr-splash .t1{animation:srGrow .7s 1.75s ' + OUT + ' forwards}',
    '#sr-splash .t2{fill:#8a8a85;animation:srGrow .7s 1.9s ' + OUT + ' forwards}',
    '#sr-splash .t3{fill:#8a8a85;animation:srGrow .7s 2.0s ' + OUT + ' forwards}',
    '#sr-splash .t4{fill:#8a8a85;animation:srGrow .7s 2.1s ' + OUT + ' forwards}',
    '#sr-splash .br{fill:#1f7a5c;transform-box:fill-box;transform-origin:center bottom;transform:scaleY(0)}',
    '#sr-splash .b1{animation:srRise .8s 2.05s ' + OUT + ' forwards}',
    '#sr-splash .b2{animation:srRise .8s 2.17s ' + OUT + ' forwards}',
    '#sr-splash .b3{animation:srRise .8s 2.29s ' + OUT + ' forwards}',
    '#sr-splash .b4{animation:srRise .8s 2.41s ' + OUT + ' forwards}',
    '#sr-splash .tl{fill:#d9d9d4}',
    '#sr-splash .tp{fill:#0d0d0f;transform-box:fill-box;transform-origin:left center;transform:scaleX(0);animation:srGrow 1.6s 2.2s ' + E + ' forwards}',
    /* 빛 한 번 지나감 */
    '#sr-splash .sheen{position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.75) 50%,transparent 65%);transform:translateX(-120%);animation:srSheen 1.1s 2.75s ' + E + ' forwards;mix-blend-mode:soft-light;pointer-events:none}',
    /* 뒤 슬라이드 두 장: 덱이 됨 */
    '#sr-splash .back{background:#2a2a2e;border:1px solid rgba(255,255,255,.06);opacity:0}',
    '#sr-splash .bk1{animation:srBack1 1s 2.35s ' + OUT + ' forwards}',
    '#sr-splash .bk2{background:#1e1e21;animation:srBack2 1s 2.45s ' + OUT + ' forwards}',
    /* 로고 */
    '#sr-splash .word{display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center}',
    '#sr-splash .name{font-size:clamp(40px,10vw,68px);font-weight:800;letter-spacing:.02em;line-height:1;opacity:0;filter:blur(10px);animation:srWord 1.1s 2.9s ' + OUT + ' forwards}',
    '#sr-splash .rule{width:0;height:1px;background:rgba(243,243,239,.35);animation:srRule .9s 3.3s ' + E + ' forwards}',
    '#sr-splash .tag{font-size:clamp(13px,3.4vw,15px);color:rgba(243,243,239,.6);letter-spacing:.32em;padding-left:.32em;opacity:0;animation:srTag 1s 3.45s ' + OUT + ' forwards}',
    '#sr-splash .skip{position:absolute;bottom:calc(22px + env(safe-area-inset-bottom));font-size:11px;letter-spacing:.08em;color:rgba(243,243,239,.28);opacity:0;animation:srFade .6s 1.2s forwards}',
    /* 키프레임 */
    '@keyframes srIn{to{opacity:1}}',
    '@keyframes srFade{to{opacity:1}}',
    '@keyframes srHide{to{opacity:0}}',
    '@keyframes srLine{0%{transform:scaleX(0)}100%{transform:scaleX(1)}}',
    '@keyframes srUnfold{0%{transform:scaleY(.006)}100%{transform:scaleY(1)}}',
    '@keyframes srGrow{to{transform:scaleX(1)}}',
    '@keyframes srRise{to{transform:scaleY(1)}}',
    '@keyframes srSheen{to{transform:translateX(120%)}}',
    '@keyframes srBack1{0%{opacity:0;transform:translate(0,0) rotate(0)}100%{opacity:1;transform:translate(5%,-7%) rotate(3deg) scale(.96)}}',
    '@keyframes srBack2{0%{opacity:0;transform:translate(0,0) rotate(0)}100%{opacity:1;transform:translate(9%,-13%) rotate(6deg) scale(.92)}}',
    '@keyframes srWord{0%{opacity:0;filter:blur(10px);letter-spacing:.18em}100%{opacity:1;filter:blur(0);letter-spacing:-.03em}}',
    '@keyframes srRule{to{width:min(220px,50vw)}}',
    '@keyframes srTag{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
    '@keyframes srZoom{to{transform:scale(1.18);filter:blur(4px)}}',
    '@keyframes srOut{0%{opacity:1}100%{opacity:0}}',
    /* 정지 화면(캡처용)·동작 줄이기 */
    '#sr-splash.still,#sr-splash.still *{animation-duration:.001s!important;animation-delay:0s!important}',
    '#sr-splash.still .skip{display:none}',
    '#sr-splash.still .sheen{display:none}',
    '@media (prefers-reduced-motion:reduce){#sr-splash,#sr-splash *{animation-duration:.001s!important;animation-delay:0s!important}#sr-splash .sheen{display:none}}'
  ].join('\n');

  var el = document.createElement('div');
  el.id = 'sr-splash';
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', 'SlideRead — 혼자서도 리허설까지');
  if (still) el.className = 'still';
  el.innerHTML =
    '<div class="halo"></div>' +
    '<div class="deck">' +
      '<div class="sl back bk2"></div>' +
      '<div class="sl back bk1"></div>' +
      '<div class="line"></div>' +
      '<div class="sl front">' +
        '<svg viewBox="0 0 320 200" preserveAspectRatio="none" aria-hidden="true">' +
          '<rect class="tx t1" x="26" y="30" width="150" height="15" rx="7.5"/>' +
          '<rect class="tx t2" x="26" y="66" width="122" height="8" rx="4"/>' +
          '<rect class="tx t3" x="26" y="84" width="104" height="8" rx="4"/>' +
          '<rect class="tx t4" x="26" y="102" width="114" height="8" rx="4"/>' +
          '<rect class="br b1" x="190" y="118" width="20" height="40" rx="4"/>' +
          '<rect class="br b2" x="218" y="98" width="20" height="60" rx="4"/>' +
          '<rect class="br b3" x="246" y="78" width="20" height="80" rx="4"/>' +
          '<rect class="br b4" x="274" y="54" width="20" height="104" rx="4"/>' +
          '<rect class="tl" x="26" y="176" width="268" height="4" rx="2"/>' +
          '<rect class="tp" x="26" y="176" width="268" height="4" rx="2"/>' +
        '</svg>' +
        '<div class="sheen"></div>' +
      '</div>' +
    '</div>' +
    '<div class="word"><div class="name">SlideRead</div><div class="rule"></div><div class="tag">혼자서도 리허설까지</div></div>' +
    '<div class="skip">화면을 누르면 바로 시작해요</div>';

  var st = document.createElement('style');
  st.textContent = css;
  (document.head || document.documentElement).appendChild(st);
  (document.body || document.documentElement).appendChild(el);

  var meta = document.querySelector('meta[name=theme-color]'), prevColor = meta && meta.content;
  if (meta) meta.content = '#0d0d0f';
  var prevOverflow = document.documentElement.style.overflow;
  document.documentElement.style.overflow = 'hidden';

  var closed = false;
  function done() {
    if (closed) return; closed = true;
    el.classList.add('out');
    if (meta && prevColor) meta.content = prevColor;
    document.documentElement.style.overflow = prevOverflow;
    setTimeout(function () { el.remove(); st.remove(); }, 720);
  }
  if (still) return;
  el.addEventListener('click', done);
  document.addEventListener('keydown', function k(e) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { done(); document.removeEventListener('keydown', k); } });
  setTimeout(done, reduced ? 900 : TOTAL);
})();
