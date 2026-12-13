/* SlideRead 공통 설정 — 홈페이지(index.html)와 앱(app.html)이 함께 써요.
   ───────────────────────────────────────────────────────────────
   회원가입·로그인을 실제 서비스로 쓰려면 Supabase(무료) 프로젝트를 만들고 아래 두 값을 넣으세요.
   비워 두면 '이 기기에서만 쓰는 체험 계정'으로 동작해요 (다른 기기·브라우저에서는 로그인 안 됨).
   - SUPABASE_URL      : Supabase → Project Settings → API → Project URL
   - SUPABASE_ANON_KEY : Publishable key(sb_publishable_…) 또는 anon public 키 (공개돼도 되는 키예요. secret·service_role 키는 절대 넣지 마세요)
*/
window.SR_CONFIG = {
  SUPABASE_URL: '',           // ← 여기에 Project URL (https://xxxx.supabase.co) 을 넣으세요
  SUPABASE_ANON_KEY: 'sb_publishable_AgXpiOoxhyirH70pjGB1Hg_gpzzPFva',  // Publishable key (공개돼도 되는 키)
  SOCIAL: ['google'],         // 켜 둔 소셜 로그인. 카카오도 켜면 ['google', 'kakao']
  ALLOW_GUEST: true,          // '로그인 없이 둘러보기' 허용
  CONTACT_EMAIL: 'tngustngus0523@gmail.com',

  // 요금제 — 홈페이지와 앱의 요금제 창이 모두 이 값을 써요. url에 결제 페이지 주소를 넣으면 버튼이 결제로 연결돼요.
  PLANS: [
    { id: 'free', name: '무료', price: '0원', per: '', desc: '기본 기능',
      features: ['발표 점검 점수·피드백', '대본 초안', '예상 질문·퀴즈', '리허설·음성 분석', '레벨·배지'] },
    { id: 'lite', name: '라이트', price: '1,900원', per: '/ 월', desc: '광고 없이 깔끔하게', url: '',
      features: ['무료 기능 전부', '광고 없음', '발표 무제한 저장 (무료는 3개)', 'Word·PDF로 내보내기', '테마 5종·골드 배지 테두리'] },
    { id: 'pro', name: 'PRO', price: '4,900원', per: '/ 월', desc: 'AI가 직접 고쳐 줘요', tag: '추천', url: '',
      features: ['라이트 기능 전부', 'AI 정밀 분석 (문장·논리)', '목표 시간 맞춤 AI 대본', 'AI 문장 다듬기', '맞춤 예상 질문·모범 답변', 'AI 코치 대화'] },
    { id: 'team', name: '팀·학교', price: '9,900원', per: '/ 월 · 5명', desc: '함께 준비하는 발표', url: '',
      features: ['PRO 기능 전부', '공유 파일로 발표 함께 보기', '슬라이드별 팀 코멘트', '팀원 리허설 현황', '5명 = 이용권 5개'] },
  ],
};
