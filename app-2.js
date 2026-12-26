/* =====================================================================
   효심원 리뉴얼 시안 v6 — app.js
   - 14곳 제휴 추모공원 데이터/렌더/필터
   - 질문·답변(FAQ) 검색·주제 필터·아코디언
   - Chapter.1~3 애니메이션 재생(시안: attachments 원본 임시 연결) — 상단 Chapter.3, 하단 보조 Chapter.1·2
   - 헤더 스크롤 상태 / 모바일 메뉴 / 상담 폼
   ===================================================================== */

/* =====================================================================
   상단 한 줄 공지 배너 문구 (2026-12-25)
   · 실제 문구는 같은 폴더의 notice.txt 에서 고칩니다 — GitHub 웹에서 notice.txt 를 열어
     한 줄에 문구 하나씩 적고 저장하면 홈페이지 맨 위 배너에 바로 반영됩니다.
     (#으로 시작하는 줄은 숨김 · 2줄 이상이면 5초마다 교차 전환 · 전부 막으면 배너 숨김)
   · 아래 NOTICE_MESSAGES 는 notice.txt 를 읽지 못할 때(file:// 미리보기·오프라인 등)
     대신 보여 주는 기본 문구입니다.
   ===================================================================== */
const NOTICE_TEXT_URL = 'notice.txt';                       // 공지 문구 파일 (사이트 최상위)
const NOTICE_MESSAGES = [
  // ▼ 기본 문구(notice.txt 를 못 읽을 때만 표시) — 연말연시·새해 인사 1개
  '평안한 연말연시 되시고 새해 복 많이 받으세요. 고인을 향한 마음, 효심원이 함께합니다.',
  // ▼ 시기별 예시 — notice.txt 가 없을 때의 기본값으로 쓰기
  // '성탄절·연휴 기간에도 24시간 정상 운영·상담합니다. (1800-5284)',
  // '설날 참배는 연휴 전 미리 다녀오시면 혼잡을 피하실 수 있습니다.',
];
const NOTICE_ROTATE_MS = 5000;                             // 문구 교체 간격(ms) — 문구가 2개 이상일 때만 동작
const NOTICE_STORAGE_KEY = 'hyosimwon_notice_closed_v1';   // 닫기 상태(브라우저 세션 동안 유지)

/* ---------- 14곳 제휴 추모공원 (2026-12 카탈로그·블로그 14곳 카드 기준) ---------- */
const PARKS = [
  {
    num: 1, id: 'samrangjin', name: '삼랑진추모공원', alias: '효심추모공원', zone: '직영', regionLabel: '밀양 삼랑진', rep: true, direct: true,
    lat: 35.4132851, lng: 128.8095812, point: '기독교 납골당 별도 운영',
    kinds: ['봉안당', '수목장', '평장·묘'], org: '재단법인 · 2006년 설립',
    addr: '밀양시 삼랑진읍 삼랑진로 605', ic: '삼랑진IC에서 3분 거리',
    hours: '09:00 ~ 17:00', cap: '최대 25,025기 (봉안당)',
    fee: '봉안당 1기 3만원 · 수목장 개인 6만~가족 10만원 (1년)', home: 'hyosimchumogongwon.com',
    pmin: 100, pmax: 2000, img: 'assets/parks/01_samrangjin.jpg',
    blurb: '효심원 직영 추모공원. 기독교 납골당을 별도로 운영하고 천주교관·기독교관을 따로 둔 종합 추모공원으로, 봉안당·수목장·평장까지 종교와 장법에 맞춰 모실 수 있습니다.',
    feats: ['기독교 납골당 별도 운영', '천주교관 · 기독교관 종교별 전용관', '영구봉안 · 영구안치 가능', '24시간 CCTV · 무장애 동선', '삼랑진역 셔틀버스 운행', '삼랑진IC에서 3분 거리']
  },
  {
    num: 2, id: 'jeongtosa', name: '극락전 추모공원', alias: '정토사', zone: '직영', regionLabel: '밀양 삼랑진', rep: true, direct: true,
    lat: 35.4125719, lng: 128.8110561, point: '49재 무료 봉행 · 조계종 사찰',
    kinds: ['봉안당'], org: '재단법인 · 2010년 설립',
    addr: '밀양시 삼랑진읍 삼랑진로 603', ic: '삼랑진IC에서 3분 거리',
    hours: '09:00 ~ 17:00', cap: '최대 1,869기',
    fee: '1기당 1년 2만원 · 영구안치 100만원', home: 'jeongtosa.co.kr',
    pmin: 150, pmax: 1000, img: 'assets/parks/02_jeongtosa.jpg',
    blurb: '효심원 직영 추모공원(정토사). 조계종 사찰의 실내 봉안당으로, 불교신자를 위한 봉사의 마음으로 49재(천도재)를 무료 봉행하며 초재(반혼재) 무료·영구위패전이 함께 운영됩니다.',
    feats: ['49재(천도재) 무료 봉행', '조계종 사찰 · 불교신자를 위한 봉사의 마음', '초재(반혼재) 무료 · 영구위패전', '삼랑진IC에서 3분 거리']
  },
  {
    num: 3, id: 'huian', name: '휴안추모공원', alias: '불조사 휴안추모관', zone: '김해', regionLabel: '김해 상동', rep: false, direct: false,
    lat: 35.3002, lng: 128.8934,
    kinds: ['봉안당', '수목장'], org: '불조사 · 2023년 설립',
    addr: '김해시 상동면 상동로 178-54', ic: '김해 상동 (상세 경로는 상담 안내)',
    hours: '09:00 ~ 17:00 (연중무휴)', cap: '봉안당 최대 5,000기 · 수목장 500기',
    fee: '별도 안내 (담당자 문의)', home: '—',
    pmin: null, pmax: null, img: 'assets/parks/03_huian.jpg',
    blurb: '김해 상동에 자리한 불조사 휴안추모관과 수목장을 함께 갖춘 추모공원. 2023년에 조성되어 봉안당 5,000기·수목장 500기 규모로 운영됩니다.',
    feats: ['봉안당(납골당) · 수목장', '2023년 조성', '연중무휴 09:00~17:00', '분양·안치 비용은 담당자 문의']
  },
  {
    num: 4, id: 'gimhae-haneul', name: '김해하늘공원', alias: '', zone: '김해', regionLabel: '김해 생림', rep: false,
    lat: 35.3402305, lng: 128.8528313,
    kinds: ['평장·묘', '수목장'], org: '재단법인 · 1976년 설립',
    addr: '김해시 생림면 생림대로 928번길 10-91', ic: '광제TG 9분 (8.4km)',
    hours: '08:00 ~ 17:00 (연중무휴)', cap: '최대 20,000기',
    fee: '일반형 13,000원 · 수목형 26,000원 (1기 기준)', home: 'gimhaeskypark.com',
    pmin: 388, pmax: 1731, img: 'assets/parks/04_gimhae-haneul.jpg',
    blurb: '1976년부터 운영된 김해의 재단법인 공원묘원. 평장·수목·매장·봉안묘까지 모든 장법이 한곳에서 가능합니다.',
    feats: ['평장형·수목형·매장형·봉안묘 모두 가능', '재단법인이 직접 운영하는 공원묘원', '광제TG 9분, 넓은 주차장']
  },
  {
    num: 5, id: 'sineo', name: '신어공원추모관', alias: '', zone: '김해', regionLabel: '김해 상동', rep: false,
    lat: 35.2860107, lng: 128.8951878,
    kinds: ['봉안당'], org: '재단법인 · 2002년 설립',
    addr: '김해시 상동면 소락로 23', ic: '광제TG 6분 (3.4km)',
    hours: '09:00 ~ 17:00', cap: '최대 25,000기',
    fee: '1기당 1년 3만원 (5년 선납)', home: 'sineopark.co.kr',
    pmin: 100, pmax: 2200, img: 'assets/parks/05_sineo.jpg',
    blurb: '김해 상동면의 대형 추모관. 개방형·밀폐형 봉안단과 유품·사진 보관이 가능해 실내 안치를 원하는 가족에게 적합합니다.',
    feats: ['개방형 · 밀폐형 봉안단', '유품·사진 보관 가능', '5년 선납 시 관리 편의']
  },
  {
    num: 6, id: 'daebeomnyunsa', name: '대법륜사 봉안당', alias: '', zone: '김해', regionLabel: '김해', rep: false,
    lat: 35.2246783, lng: 128.8508123,
    kinds: ['봉안당'], org: '종교법인 · 2015년 설립',
    addr: '김해시 금관대로 1088-28', ic: '서김해IC 6분 (2.2km)',
    hours: '08:00 ~ 17:00 (연중무휴)', cap: '최대 480기',
    fee: '관리비 무료', home: '—',
    pmin: 400, pmax: 1300, img: 'assets/parks/06_daebeomnyunsa.jpg',
    blurb: '대불전 2층에 조성된 480기 규모의 사찰 봉안당. 규모가 작아 조용히 모시기 좋고, 관리비가 없습니다.',
    feats: ['영구안치 · 개방형 유리안치단', '안치단 오픈 가능 (유품·사진 보관)', '관리비 무료 · 대중교통 성묘']
  },
  {
    num: 7, id: 'greenpia', name: '그린피아 수목장', alias: '', zone: '밀양', regionLabel: '밀양 삼랑진', rep: false,
    lat: 35.4106192, lng: 128.8016751,
    kinds: ['수목장', '봉안당'], org: '재단법인 · 2013년 설립',
    addr: '밀양시 삼랑진읍 화성길 13-47', ic: '삼랑진TG 7분 (4km)',
    hours: '08:00 ~ 17:00', cap: '최대 1,800기',
    fee: '관리비 별도 안내', home: 'greenpiapark.co.kr',
    pmin: 150, pmax: 4500, img: 'assets/parks/07_greenpia.jpg',
    blurb: '계단식으로 조성된 산자락 수목장. 개인목·부부목·가족목과 공동목, 봉안당까지 한 단지에서 선택할 수 있습니다.',
    feats: ['개인목·부부목·가족목·공동목', '최대 10위 가족목', '장의버스 · 전국 배송']
  },
  {
    num: 8, id: 'maneo', name: '만어추모공원', alias: '', zone: '밀양', regionLabel: '밀양 삼랑진', rep: false,
    lat: 35.4500034, lng: 128.8693157,
    kinds: ['수목장', '봉안당'], org: '재단법인 · 2010년 설립',
    addr: '밀양시 삼랑진읍 단장로 439', ic: '삼랑진TG 18분 (10km)',
    hours: '09:00 ~ 17:00', cap: '최대 8,910기',
    fee: '관리비 별도 안내', home: 'maneopark.com',
    pmin: 200, pmax: 2000, img: 'assets/parks/08_maneo.jpg',
    blurb: '만어산 기슭에 자리한 수목장과 원형 봉안당. 대가족목까지 있어 가족 단위 안치를 원할 때 살펴볼 만합니다.',
    feats: ['수목장 + 친환경 원형 봉안당', '최대 10위 대가족목', '장의버스 운행']
  },
  {
    num: 9, id: 'miryang-park', name: '밀양추모공원', alias: '', zone: '밀양', regionLabel: '밀양 무안', rep: false,
    lat: 35.5195302, lng: 128.6932722,
    kinds: ['봉안당', '평장·묘'], org: '재단법인 · 2010년 설립',
    addr: '밀양시 무안면 창밀로 2890-150', ic: '밀양TG 20분 (14km)',
    hours: '09:00 ~ 17:00', cap: '최대 5,030기',
    fee: '1기당 3만원 (10년 선납 30만원)', home: 'mycpark.appsweb.kr',
    pmin: 100, pmax: 5500, img: 'assets/parks/09_miryang-park.jpg',
    blurb: '봉안당·봉안묘·평장묘를 함께 갖춘 종합 추모공원. 일반관·불교관·기독교관을 따로 두어 종교에 맞춰 모실 수 있습니다.',
    feats: ['일반관 · 불교관 · 기독교관 운영', '개방형 유리안치단 · 영구안치', '넓은 주차공간과 진입로 확보']
  },
  {
    num: 10, id: 'sambongsa', name: '삼봉사 봉안당', alias: '', zone: '밀양', regionLabel: '밀양 삼랑진', rep: false,
    lat: 35.4472882, lng: 128.8689826,
    kinds: ['봉안당'], org: '재단법인 · 2020년 설립',
    addr: '밀양시 삼랑진읍 단장로 379-8', ic: '밀양TG 20분 (14km)',
    hours: '24시간 (운영 제한 없음)', cap: '최대 2,000기',
    fee: '관리비 무료', home: 'sambongsa.com',
    pmin: 300, pmax: 2000, img: 'assets/parks/10_sambongsa.jpg',
    blurb: '2020년에 조성된 사찰 봉안당으로 시설이 깨끗합니다. 개인단 2위, 부부단 4위까지 가능하고 24시간 출입할 수 있습니다.',
    feats: ['개방형 유리안치단 · 개별 LED 조명', '반혼제 · 설 · 추석 합동추모제 무료', '관리비 평생 무료']
  },
  {
    num: 11, id: 'gwangjeonsa', name: '광전사 봉안당', alias: '광천사', zone: '양산', regionLabel: '양산 하북', rep: false,
    lat: 35.4581023, lng: 129.0854217,
    kinds: ['봉안당'], org: '광천사 · 2003년 설립',
    addr: '양산시 하북면 백록로 116', ic: '양산TG 16분 (12km)',
    hours: '24시간 (운영 제한 없음)', cap: '최대 20,000기',
    fee: '1기당 1년 2만원 (5년 무료)', home: '—',
    pmin: 250, pmax: 600, img: 'assets/parks/11_gwangjeonsa.jpg',
    blurb: '가지산 자락 사찰 봉안당. 5년 관리비가 무료이고, 안치단을 열어 유품·사진을 두는 방식도 가능합니다.',
    feats: ['지장보살형 · 개방형 봉안단', '안치단 오픈 가능 · 영가 안치식 무료', '관리비 5년 무료']
  },
  {
    num: 12, id: 'sinbulsan', name: '신불산 추모공원', alias: '', zone: '양산', regionLabel: '양산', rep: false,
    lat: 35.4095261, lng: 129.0031726,
    kinds: ['봉안당'], org: '재단법인 · 1914년 설립',
    addr: '양산시 어실로 604', ic: '양산TG 18분 (10km)',
    hours: '09:00 ~ 17:00', cap: '최대 12,903기',
    fee: '1기당 1년 3만원 (5년 선납)', home: 'sbjs.kr',
    pmin: 200, pmax: 1000, img: 'assets/parks/12_sinbulsan.jpg',
    blurb: '신불산 아래 오랜 역사를 가진 추모공원. 개방형 봉안단과 부부·가족 합단으로 구성되어 있습니다.',
    feats: ['개방형 봉안단 · 유품·사진 보관', '부부합단 · 가족합단', '24시간 안심 CCTV']
  },
  {
    num: 13, id: 'cheonbulsa', name: '천불사 납골당', alias: '', zone: '양산', regionLabel: '양산 매곡', rep: false,
    lat: 35.3696136, lng: 129.1703974,
    kinds: ['봉안당'], org: '천불사 · 2000년 설립',
    addr: '양산시 매곡동 304', ic: '양산TG 26분 (18km)',
    hours: '09:00 ~ 16:50', cap: '최대 80,000기',
    fee: '관리비 무료', home: 'chunbulsa.co.kr',
    pmin: 250, pmax: 650, img: 'assets/parks/13_cheonbulsa.jpg',
    blurb: '8만 기 규모의 대형 납골당. 투명 강화유리 안치단과 항온·항습 시스템을 갖추고 관리비가 없습니다.',
    feats: ['투명 강화유리 안치단', '관리비 무료 · 항온항습 시스템', '넓은 주차장 · 휴게시설']
  },
  {
    num: 14, id: 'changwon', name: '창원공원묘원', alias: '', zone: '창원', regionLabel: '창원 진동', rep: false,
    lat: 35.1435518, lng: 128.5222396,
    kinds: ['평장·묘', '수목장', '봉안당'], org: '재단법인 · 1976년 설립',
    addr: '창원시 마산합포구 진동면 공원묘원로 134', ic: '주요 IC 26분 (18km)',
    hours: '09:00 ~ 17:00 (연중무휴)', cap: '최대 200,000기 이상',
    fee: '일반형 1평 17,000원 · 수목형 34,000원 · 봉안당 4만~7만원', home: 'changwonpark.kr',
    pmin: 99, pmax: 7411, img: 'assets/parks/14_changwon.jpg',
    blurb: '80만 평 규모의 대공원형 묘원. 평장·수목·봉안·매장까지 모든 장법이 가능해 선택 폭이 가장 넓습니다.',
    feats: ['모든 장법 가능 · 사계절 명당', '추모객 무료셔틀버스 운행', '24시간 안전관리 · 넓은 휴게시설']
  }
];

/* ---------- 질문과 답변 (FAQ) ---------- */
const FAQS = [
  {
    cat: '가격·비용', q: '표시된 가격이 실제 분양가인가요?',
    a: '표시된 금액은 효심원 종합 카탈로그에 안내된 최저~최고 범위입니다. 같은 시설 안에서도 단(구역)과 위치, 잔여 자리, 시기에 따라 달라지므로 정확한 금액은 상담으로 확인해 주세요. 분양가가 공개되지 않은 휴안추모공원은 “분양·안치 비용 담당자 문의”로 안내합니다.'
  },
  {
    cat: '장지·시설', q: '14곳 추모공원은 어떻게 비교해서 고르나요?',
    a: '효심원 직영 추모공원 2곳(삼랑진추모공원·극락전 추모공원)과 제휴된 공신력 있는 장지 12곳, 김해·밀양·양산·창원 14곳을 지역, 장법(수목장·봉안당·평장), 분양가 범위, 관리비, 진입로로 비교해 안내합니다. 직영 2곳은 모두 삼랑진IC에서 3분 거리입니다. 원하시는 지역과 예산, 장법을 말씀해 주시면 조건에 맞는 곳 2~3곳을 추천해 드리고, 직접 답사해 보실 수 있도록 일정을 잡아 드립니다. 상담은 010-3598-3811입니다.'
  },
  {
    cat: '가격·비용', q: '실내 납골당은 안치단 위치에 따라 가격이 다른가요?',
    a: '네. 같은 실내 봉안당 안에서도 안치단의 위치(눈높이·상단·하단)와 단별 조건에 따라 분양 금액 차이가 있습니다. 예산과 조건에 맞춰 위치별 차이를 비교해 안내해 드리고, 직접 방문해 자리를 눈으로 보고 선택하실 수 있도록 도와드립니다.'
  },
  {
    cat: '가격·비용', q: '미리 장지를 정해 두는 사전 분양이 가능한가요?',
    a: '네. 미리 장지를 정해 두고 사전에 상담·예약하시면 사전 예약 혜택(유골 봉안함 제공 등)을 받으실 수 있습니다. 자세한 혜택은 담당자와 통화 시 안내해 드립니다. 다만 상담 신청만으로 계약되지는 않으니 직접 답사한 뒤 가족과 상의해 결정하세요.'
  },
  {
    cat: '장지·시설', q: '효심원이 직접 운영하는 시설인가요?',
    a: '효심원이 직접 운영하는 직영 추모공원은 2곳입니다. 기독교 납골당을 별도로 운영하는 삼랑진추모공원과, 조계종 사찰 정토사가 49재 무료 봉행을 하는 극락전 추모공원이며, 두 곳 모두 삼랑진IC에서 3분 거리입니다. 그 외 부산·경남 장지 12곳은 효심원과 제휴된 공신력 있는 추모공원으로, 시설별 운영 주체(재단법인·사찰 등)는 각 시설 카드에 함께 표시했습니다.'
  },
  {
    cat: '장지·시설', q: '수목장·납골당·평장은 어떻게 다른가요?',
    a: '수목장은 나무 아래에 유골을 모시는 방식(개인목·부부목·가족목·공동목), 봉안당(납골당)은 실내 안치단에 유골함을 모시는 방식, 평장·묘는 잔디·자연 지형 위에 평평하게 조성한 묘역입니다. 어떤 장법을 원하시는지에 따라 알맞은 시설이 달라집니다.'
  },
  {
    cat: '장지·시설', q: '종교(불교·기독교·천주교)에 맞는 시설이 있나요?',
    a: '네. 직영 삼랑진추모공원은 기독교 납골당을 별도로 운영하며 천주교관·기독교관을 따로 두고 있습니다. 직영 극락전 추모공원(정토사)은 조계종 사찰로 불교신자를 위한 봉사의 마음으로 49재(천도재)를 무료 봉행합니다. 이 밖에도 밀양추모공원의 종교별 전용관과 삼봉사·광전사·천불사 같은 사찰 봉안당이 있으니, 원하시는 종교에 맞춰 안내해 드립니다.'
  },
  {
    cat: '장지·시설', q: '수목장 나무에 명패나 표지석을 따로 달 수 있나요?',
    a: '수목장은 나무 앞에 이름과 기일을 새긴 명패나 표지석을 설치하실 수 있습니다. 다만 설치 규격과 가능 여부, 비용은 추모공원별 규정에 따라 다르고, 분양가에 기본 명패가 포함된 곳과 별도 비용이 드는 곳이 있으니 상담 시 포함 내역까지 안내해 드립니다.'
  },
  {
    cat: '장지·시설', q: '겨울에도 답사와 상담이 가능한가요?',
    a: '네. 겨울철에도 미리 연락 주시면 자리와 주변 환경을 직접 둘러보시고 상담받으실 수 있습니다.'
  },
  {
    cat: '장지·시설', q: '상담이나 답사는 어떻게 신청하나요?',
    a: '전화 010-3598-3811로 바로 연락 주시거나, 이 페이지 아래 상담·답사 신청에 성함과 연락처를 남겨 주시면 담당자가 배정되어 연락드립니다. 관심 시설을 직접 둘러보시고 싶으시면 현장 답사 일정도 잡아 드립니다.'
  },
  {
    cat: '이장·봉안함', q: '기존 묘소에서 이장(개장)해서 모실 수 있나요?',
    a: '가능합니다. ① 관할 읍면동사무소 개장 신고 → ② 파묘(개장) 전 사진 촬영 → ③ 개장·유골 수습 → ④ 개장 완료 신고까지 효심원이 모든 절차를 대행해 안내합니다.'
  },
  {
    cat: '이장·봉안함', q: '봉안함(유골함)은 따로 구매할 수 있나요?',
    a: '네. 효심원에서 진공납골함과 일반납골함을 안내·판매합니다. 안치 시설과 안치단에 맞는 봉안함을 상담으로 골라 드리며 사전 예약 혜택과 연계해 드립니다. 종류와 가격은 시설·안치단에 따라 달라 상담으로 안내합니다.'
  },
  /* ↓↓↓ 참고 문항: 장례절차 · 효앤정 (기본 목록 맨 아래) ↓↓↓ */
  {
    cat: '장례절차', sub: true, q: '장례가 임박했는데 어떤 순서로 준비하나요?',
    a: '임종·운명 후 빈소 마련과 입관, 발인·화장, 장지 안치 순으로 진행됩니다. 장지(수목장·봉안당·평장) 안치 일정은 발인·화장 일정에 맞춰 효심원이 안내해 드립니다. 장례 절차가 궁금하시면 페이지 아래 참고 영상(Chapter.1·2)도 함께 봐 주세요.'
  },
  {
    cat: '장례절차', sub: true, q: '장례 비용은 어떻게 정해지나요?',
    a: '장례식장 빈소와 식대, 장지(수목장·봉안당·평장) 분양·안치 비용, 화장·운구·봉안함 등 준비물에 따라 달라집니다. 장지 분양·안치 비용은 14곳 카드의 분양가 범위를 참고해 주시고, 정확한 금액은 상담으로 안내해 드립니다. 장례 비용 항목은 페이지 아래 참고 영상(Chapter.2)에서도 설명합니다.'
  },
  {
    cat: '효앤정', sub: true, q: '효앤정 후불상조는 어떤 서비스인가요?',
    a: '효심원과 함께 운영하는 후불제 장례서비스입니다. 매달 불입금을 내지 않고 장례 발생 후 정산하는 후불 방식이며 회원제로 운영됩니다. 회원가입 시 진공 유골 봉안함 등을 제공하고, 49재·천도재 무료 봉행이 이루어집니다. 장지 상담과는 별도로, 필요 시 문의하실 수 있습니다. 24시간 문의는 1800-5284입니다.'
  }
];

/* ===================================================================== */
(function () {
  'use strict';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function won(n) { return n.toLocaleString('ko-KR'); }
  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  /* ---------- 상단 한 줄 공지 배너 ---------- */
  (function initNotice() {
    var ribbon = document.getElementById('notice-ribbon');
    var track = document.getElementById('notice-track');
    var closeBtn = document.getElementById('notice-close');
    if (!ribbon || !track) return;

    /* 문구 목록 다듬기 — 빈 줄·#으로 시작하는 줄은 숨김 */
    function cleanList(list) {
      return (list || []).map(function (m) { return String(m == null ? '' : m).trim(); })
        .filter(function (m) { return m && m.charAt(0) !== '#'; });
    }
    function parseNoticeText(text) {
      return cleanList(String(text || '').split(/\r?\n/));
    }
    var fallbackMsgs = cleanList(typeof NOTICE_MESSAGES !== 'undefined' ? NOTICE_MESSAGES : []);

    var closed = false;
    try { closed = sessionStorage.getItem(NOTICE_STORAGE_KEY) === '1'; } catch (e) {}
    if (closed) {
      ribbon.hidden = true;
      document.documentElement.style.setProperty('--notice-h', '0px');
      return;
    }

    var items = [], idx = 0, timer = null, paused = false;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function setHidden() {
      ribbon.hidden = true;
      document.documentElement.style.setProperty('--notice-h', '0px');
    }
    function syncHeight() {
      if (ribbon.hidden) { document.documentElement.style.setProperty('--notice-h', '0px'); return; }
      document.documentElement.style.setProperty('--notice-h', ribbon.getBoundingClientRect().height.toFixed(2) + 'px');
    }
    function next() {
      items[idx].classList.remove('is-active');
      idx = (idx + 1) % items.length;
      items[idx].classList.add('is-active');
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function start() {
      stop();
      if (items.length > 1 && !reduce) {
        timer = setInterval(function () { if (!paused) next(); }, NOTICE_ROTATE_MS);
      }
    }
    /* 문구 0개 → 배너 숨김 / 1개 → 고정 / 2개 이상 → 5초 교차 전환 */
    function render(msgs) {
      stop();
      track.innerHTML = '';
      items = [];
      idx = 0;
      if (!msgs.length) { setHidden(); return; }
      ribbon.hidden = false;
      msgs.forEach(function (m, i) {
        var item = document.createElement('span');
        item.className = 'notice-item' + (i === 0 ? ' is-active' : '');
        item.textContent = m;
        track.appendChild(item);
      });
      items = Array.prototype.slice.call(track.children);
      syncHeight();
      start();
    }

    render(fallbackMsgs);   // 먼저 기본 문구로 표시(빈 화면 깜빡임 없음) → notice.txt 를 읽으면 교체
    window.addEventListener('resize', syncHeight);
    window.addEventListener('load', syncHeight);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncHeight);

    ribbon.addEventListener('mouseenter', function () { paused = true; });
    ribbon.addEventListener('mouseleave', function () { paused = false; });
    ribbon.addEventListener('focusin', function () { paused = true; });
    ribbon.addEventListener('focusout', function () { paused = false; });

    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        stop();
        try { sessionStorage.setItem(NOTICE_STORAGE_KEY, '1'); } catch (e) {}
        setHidden();
      });
    }

    /* notice.txt — GitHub 웹에서 문구만 30초 만에 고칠 수 있는 공지 파일.
       못 읽으면(로컬 file:// 미리보기·오프라인·파일 없음) 위 기본 문구를 그대로 유지합니다. */
    if (typeof fetch === 'function' && window.location.protocol !== 'file:') {
      fetch(NOTICE_TEXT_URL + '?t=' + Date.now(), { cache: 'no-store' })
        .then(function (res) { if (!res.ok) throw new Error('notice.txt ' + res.status); return res.text(); })
        .then(function (text) {
          var isClosed = false;
          try { isClosed = sessionStorage.getItem(NOTICE_STORAGE_KEY) === '1'; } catch (e) {}
          if (isClosed) return;
          render(parseNoticeText(text));
        })
        .catch(function () { /* notice.txt 없음·실패 → 기본 문구 유지 */ });
    }
  })();

  /* ---------- Header scroll / mobile menu ---------- */
  var header = document.getElementById('site-header');
  function onScroll() {
    if (window.scrollY > 30) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var menuBtn = document.getElementById('menu-btn');
  var mobileMenu = document.getElementById('mobile-menu');
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    mobileMenu.hidden = !open;
    if (open) header.classList.add('scrolled');
    else onScroll();
  }
  menuBtn.addEventListener('click', function () {
    setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
  });
  $all('a', mobileMenu).forEach(function (a) {
    a.addEventListener('click', function () { setMenu(false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !mobileMenu.hidden) { setMenu(false); menuBtn.focus(); }
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 1119 && !mobileMenu.hidden) setMenu(false);
  });

  /* ---------- Active nav highlight ---------- */
  var navLinks = $all('.gnb a');
  var sectionIds = navLinks.map(function (a) { return a.getAttribute('href').slice(1); });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id);
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sectionIds.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  /* ---------- 장법 카드 운영 시설 수 계산 ---------- */
  function countKind(k) { return PARKS.filter(function (p) { return p.kinds.indexOf(k) > -1; }).length; }
  var cSumok = document.getElementById('type-count-sumok');
  var cBongan = document.getElementById('type-count-bongan');
  var cPyeong = document.getElementById('type-count-pyeongjang');
  if (cSumok) cSumok.textContent = '수목장 운영 ' + countKind('수목장') + '곳';
  if (cBongan) cBongan.textContent = '봉안당 운영 ' + countKind('봉안당') + '곳';
  if (cPyeong) cPyeong.textContent = '평장·묘 운영 ' + countKind('평장·묘') + '곳';

  /* ---------- 14곳 카드 렌더 / 필터 ---------- */
  var parkState = { zone: '전체', kind: '전체', sort: 'default' };
  var openedParks = {};
  var elGrid = document.getElementById('park-grid');
  var elCount = document.getElementById('park-count');

  function priceHtml(p) {
    if (p.pmin == null) return '<strong class="ask">담당자 문의</strong>';
    return '<strong>' + won(p.pmin) + '만 ~ ' + won(p.pmax) + '만원</strong>';
  }

  function filteredParks() {
    var list = PARKS.filter(function (p) {
      var zOk;
      if (parkState.zone === '전체') zOk = true;
      else if (parkState.zone === '직영') zOk = !!p.direct;
      else if (parkState.zone === '제휴') zOk = !p.direct;
      else zOk = p.zone === parkState.zone;
      var kOk = parkState.kind === '전체' || p.kinds.indexOf(parkState.kind) > -1;
      return zOk && kOk;
    });
    if (parkState.sort === 'low') {
      list.sort(function (a, b) {
        if (a.pmin == null && b.pmin == null) return a.num - b.num;
        if (a.pmin == null) return 1;
        if (b.pmin == null) return -1;
        return a.pmin - b.pmin || a.num - b.num;
      });
    } else if (parkState.sort === 'high') {
      list.sort(function (a, b) {
        if (a.pmax == null && b.pmax == null) return a.num - b.num;
        if (a.pmax == null) return 1;
        if (b.pmax == null) return -1;
        return b.pmax - a.pmax || a.num - b.num;
      });
    } else if (parkState.sort === 'name') {
      list.sort(function (a, b) { return a.name.localeCompare(b.name, 'ko'); });
    } else {
      list.sort(function (a, b) { return a.num - b.num; });
    }
    return list;
  }

  /* 장법 4칸 고정 순서: 수목장 · 봉안당 · 평장묘 · 매장(산소) */
  var KINDS4 = [
    { label: '수목장', on: function (p) { return p.kinds.indexOf('수목장') > -1; } },
    { label: '봉안당', on: function (p) { return p.kinds.indexOf('봉안당') > -1; } },
    { label: '평장묘', on: function (p) { return p.kinds.indexOf('평장·묘') > -1; } },
    { label: '매장(산소)', on: function (p) { return /매장/.test(p.blurb + ' ' + p.feats.join(' ')); } }
  ];

  function parkCard(p) {
    var zoneClass = 'park-zone' + (p.direct ? ' direct' : '');
    var zoneText = p.direct ? '직영 추모공원' : '제휴 · ' + p.regionLabel;
    var alias = p.alias ? '<span class="park-alias"> (' + esc(p.alias) + ')</span>' : '';
    var kinds = KINDS4.map(function (k) {
      var on = k.on(p);
      return '<li class="dk' + (on ? ' on' : ' off') + '">'
        + (on ? '<span class="dk-mark" aria-hidden="true"></span>' : '')
        + '<span>' + esc(k.label) + '</span>'
        + '<span class="sr-only"> ' + (on ? '지원' : '미지원') + '</span></li>';
    }).join('');
    var feats = p.feats.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('');
    var home = p.home && p.home !== '—' ? '<div><dt>홈페이지</dt><dd>' + esc(p.home) + '</dd></div>' : '';
    var isOpen = !!openedParks[p.id];
    var meta = (p.direct ? '효심원 직영 추모공원 · ' : '') + p.org;
    return '<article class="park' + (p.direct ? ' direct' : '') + '" data-id="' + p.id + '">'
      + '<div class="park-thumb">'
      + '<img src="' + p.img + '" alt="' + esc(p.name) + ' 실사 사진" loading="lazy">'
      + '<span class="park-num">' + pad2(p.num) + '</span>'
      + '<span class="' + zoneClass + '">' + esc(zoneText) + '</span>'
      + '</div>'
      + '<div class="park-body">'
      + '<p class="park-meta">' + esc(p.direct ? '효심원 직영 추모공원' : '제휴 추모공원 · ' + p.org) + (p.direct ? ' · ' + esc(p.org) : '') + '</p>'
      + '<div class="park-head"><h3>' + esc(p.name) + alias + '</h3></div>'
      + '<p class="park-addr' + (p.direct ? ' is-direct' : '') + '"><span class="park-addr-label"><span class="addr-pin" aria-hidden="true">📍</span>주소</span><strong class="park-addr-text">' + esc(p.addr) + '</strong>' + (p.direct ? '<span class="park-addr-sub">' + esc(p.ic) + '</span>' : '') + '</p>'
      + '<ul class="park-kinds" aria-label="지원 장법">' + kinds + '</ul>'
      + (p.direct ? '<p class="park-point"><span>핵심</span>' + esc(p.point) + '</p>' : '')
      + '<p class="park-blurb">' + esc(p.blurb) + '</p>'
      + '<div class="park-price"><span>분양가 (카탈로그 기준)</span>' + priceHtml(p) + '</div>'
      + '<details' + (isOpen ? ' open' : '') + '>'
      + '<summary>운영시간 · 관리비 · 상세정보 보기</summary>'
      + '<div class="park-detail">'
      + '<dl class="facts">'
      + '<div><dt>주소</dt><dd>' + esc(p.addr) + '</dd></div>'
      + '<div><dt>진입</dt><dd>' + esc(p.ic) + '</dd></div>'
      + '<div><dt>운영</dt><dd>' + esc(p.hours) + '</dd></div>'
      + '<div><dt>규모</dt><dd>' + esc(p.cap) + '</dd></div>'
      + '<div><dt>관리비</dt><dd>' + esc(p.fee) + '</dd></div>'
      + home
      + '</dl>'
      + '<ul class="park-feats">' + feats + '</ul>'
      + '<div class="park-actions">'
      + '<button class="btn btn-forest" type="button" data-consult="' + p.id + '">이 시설 상담 신청</button>'
      + '<a class="btn btn-line" href="tel:01035983811">전화 상담</a>'
      + '</div>'
      + '</div></details>'
      + '</div></article>';
  }

  function renderParks() {
    var list = filteredParks();
    elGrid.innerHTML = list.map(parkCard).join('');
    elCount.innerHTML = list.length === PARKS.length
      ? '직영 <b>2곳</b> · 제휴 <b>12곳</b> — 전체 <b>14곳</b> 표시 중'
      : '<b>' + list.length + '곳</b> 표시 중 (전체 14곳)';

    $all('.park details', elGrid).forEach(function (d) {
      var id = d.closest('.park').getAttribute('data-id');
      d.addEventListener('toggle', function () { openedParks[id] = d.open; });
    });
  }

  /* ---------- 위치 지도 마커 → 시설 선택 / 카드 이동 ---------- */
  var mapPick = document.getElementById('map-pick');

  function gotoPark(id) {
    parkState.zone = '전체'; parkState.kind = '전체';
    $all('#f-zone .chip').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-zone') === '전체'); });
    $all('#f-kind .chip').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-kind') === '전체'); });
    openedParks[id] = true;
    renderParks();
    var card = elGrid.querySelector('.park[data-id="' + id + '"]');
    if (!card) return;
    var d = card.querySelector('details');
    if (d) d.open = true;
    card.classList.add('flash');
    setTimeout(function () { card.classList.remove('flash'); }, 2600);
    setTimeout(function () { card.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
  }

  function selectPark(id) {
    var p = PARKS.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    $all('.mp-pin').forEach(function (g) { g.classList.toggle('sel', g.getAttribute('data-park') === id); });
    if (!mapPick) return;
    var badge = p.direct
      ? '<span class="pick-badge direct">직영 추모공원 ' + pad2(p.num) + ' · 삼랑진IC에서 3분 거리</span>'
      : '<span class="pick-badge partner">제휴 추모공원 · ' + esc(p.regionLabel) + '</span>';
    var price = p.pmin == null ? '담당자 문의' : won(p.pmin) + '만 ~ ' + won(p.pmax) + '만원';
    mapPick.innerHTML = '<div class="pick-inner">'
      + '<div class="pick-main">' + badge
      + '<h3>' + pad2(p.num) + '. ' + esc(p.name) + (p.alias ? ' <small>(' + esc(p.alias) + ')</small>' : '') + '</h3>'
      + '<p class="pick-line"><strong>' + esc(p.direct ? p.point : p.kinds.join(' · ')) + '</strong> · ' + esc(p.regionLabel) + ' · 분양가 ' + esc(price) + '</p>'
      + '<p class="pick-addr">' + esc(p.addr) + '</p>'
      + '</div>'
      + '<div class="pick-actions">'
      + '<button class="btn btn-forest" type="button" data-pick-goto="' + p.id + '">카드에서 자세히 보기</button>'
      + '<a class="btn btn-line" href="tel:01035983811">전화 상담</a>'
      + '</div></div>';
    var go = mapPick.querySelector('[data-pick-goto]');
    if (go) go.addEventListener('click', function () { gotoPark(id); });
  }

  $all('.mp-pin[data-park], .mp-inset-pin[data-park]').forEach(function (g) {
    g.addEventListener('click', function () { selectPark(g.getAttribute('data-park')); });
    g.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectPark(g.getAttribute('data-park')); }
    });
  });
  $all('[data-goto-park]').forEach(function (b) {
    b.addEventListener('click', function () { gotoPark(b.getAttribute('data-goto-park')); });
  });

  // 모바일: 지도를 직영 2곳(삼랑진) 부근으로 초기 스크롤
  var mapScroll = document.getElementById('map-scroll');
  function centerMapOnDirect() {
    if (!mapScroll) return;
    var canvas = mapScroll.querySelector('.map-canvas');
    if (!canvas) return;
    if (window.innerWidth <= 720 && mapScroll.scrollWidth > mapScroll.clientWidth) {
      mapScroll.scrollLeft = Math.max(0, canvas.offsetWidth * (440 / 972) - mapScroll.clientWidth / 2);
    }
  }
  window.addEventListener('load', function () { setTimeout(centerMapOnDirect, 80); });
  window.addEventListener('resize', centerMapOnDirect);

  $all('#f-zone .chip').forEach(function (c) {
    c.addEventListener('click', function () {
      $all('#f-zone .chip').forEach(function (x) { x.classList.remove('on'); });
      c.classList.add('on');
      parkState.zone = c.getAttribute('data-zone');
      renderParks();
    });
  });
  $all('#f-kind .chip').forEach(function (c) {
    c.addEventListener('click', function () {
      $all('#f-kind .chip').forEach(function (x) { x.classList.remove('on'); });
      c.classList.add('on');
      parkState.kind = c.getAttribute('data-kind');
      renderParks();
    });
  });
  document.getElementById('park-sort').addEventListener('change', function (e) {
    parkState.sort = e.target.value;
    renderParks();
  });

  /* 상담 폼: 관심 시설 select 채우기 + 카드에서 상담 신청 연결 */
  var parkSel = document.getElementById('c-park');
  parkSel.innerHTML = '<option value="">관심 시설을 선택해 주세요 (선택 안 함)</option>'
    + PARKS.map(function (p) { return '<option value="' + p.id + '">' + pad2(p.num) + ' ' + esc(p.name) + ' (' + esc(p.regionLabel) + ')</option>'; }).join('')
    + '<option value="general">시설 무관 · 이장·봉안함 상담</option>'
    + '<option value="recommend">추천받기 (조건 상담)</option>';

  $all('.btn[data-consult]').forEach(function () {
    // 정적 버튼 없음 — 동적 카드 버튼은 아래 위임 처리
  });
  elGrid.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-consult]');
    if (!btn) return;
    var id = btn.getAttribute('data-consult');
    parkSel.value = id;
    var consultTarget = document.getElementById('consult-form') || document.getElementById('consult');
    if (consultTarget) consultTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(function () {
      var name = document.getElementById('c-name');
      if (name) name.focus({ preventScroll: true });
    }, 500);
  });

  /* ---------- FAQ 검색 · 필터 · 아코디언 ---------- */
  var faqCat = '전체';
  var faqQuery = '';
  var openFaq = { 0: true };
  var faqList = document.getElementById('faq-list');
  var faqCount = document.getElementById('faq-count');
  var faqEmpty = document.getElementById('faq-empty');
  var faqSearch = document.getElementById('faq-search');
  var faqClear = document.getElementById('faq-clear');

  function renderFaq() {
    var q = faqQuery.trim().toLowerCase();
    var matched = [];
    FAQS.forEach(function (f, i) {
      var catOk = faqCat === '전체' || f.cat === faqCat;
      var textOk = !q || (f.q + ' ' + f.a + ' ' + f.cat).toLowerCase().indexOf(q) > -1;
      if (catOk && textOk) matched.push(i);
    });
    if (q && matched.length && matched.length <= 5) {
      matched.forEach(function (i) { openFaq[i] = true; });
    }
    var splitAdded = false;
    faqList.innerHTML = matched.map(function (i) {
      var f = FAQS[i];
      var open = !!openFaq[i];
      var split = '';
      if (f.sub && !splitAdded && faqCat === '전체') {
        splitAdded = true;
        split = '<div class="faq-split"><span>장례 절차 · 연계 서비스 — 필요하신 분을 위한 참고 문항</span></div>';
      }
      return split + '<article class="faq-item' + (open ? ' open' : '') + '" data-i="' + i + '">'
        + '<button class="faq-q" type="button" aria-expanded="' + (open ? 'true' : 'false') + '">'
        + '<span class="q-badge" aria-hidden="true">Q</span>'
        + '<span class="q-text">' + esc(f.q) + '</span>'
        + '<span class="q-cat">' + esc(f.cat) + '</span>'
        + '<span class="q-arrow" aria-hidden="true">＋</span>'
        + '</button>'
        + '<div class="faq-a"><span class="a-badge" aria-hidden="true">A</span>' + esc(f.a) + '</div>'
        + '</article>';
    }).join('');

    if (!matched.length) {
      faqEmpty.hidden = false;
      faqCount.textContent = '검색 결과 0개 (전체 ' + FAQS.length + '개 질문)';
    } else {
      faqEmpty.hidden = true;
      faqCount.textContent = (faqCat === '전체' && !q)
        ? '전체 ' + FAQS.length + '개 질문'
        : matched.length + '개 질문 표시 중 (전체 ' + FAQS.length + '개)';
    }
    faqClear.hidden = !faqQuery;
  }

  faqList.addEventListener('click', function (e) {
    var btn = e.target.closest('.faq-q');
    if (!btn) return;
    var item = btn.closest('.faq-item');
    var i = item.getAttribute('data-i');
    var willOpen = !item.classList.contains('open');
    item.classList.toggle('open', willOpen);
    btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    openFaq[i] = willOpen;
  });

  faqSearch.addEventListener('input', function (e) {
    faqQuery = e.target.value;
    renderFaq();
  });
  faqClear.addEventListener('click', function () {
    faqQuery = '';
    faqSearch.value = '';
    renderFaq();
    faqSearch.focus();
  });
  $all('#faq-cats .chip').forEach(function (c) {
    c.addEventListener('click', function () {
      $all('#faq-cats .chip').forEach(function (x) { x.classList.remove('on'); });
      c.classList.add('on');
      faqCat = c.getAttribute('data-cat');
      renderFaq();
    });
  });

  /* ---------- Chapter 영상 재생 (유튜브 일부공개 임베드) ---------- */
  var YT_IDS = {
    ch1: { id: '8t6-SpAYFfA', title: 'Chapter.1 장례는 어떻게 하지?' },
    ch2: { id: 'DtNdpuvjfLM', title: 'Chapter.2 장례 비용 및 절차' },
    ch3: { id: 'F4YDxHilhno', title: 'Chapter.3 장지 종류 및 비용 안내' }
  };
  function setupVideo(card) {
    var key = card.getAttribute('data-video');
    var yt = YT_IDS[key];
    var playBtn = $('.video-play', card);
    var frame = $('.video-frame', card);
    if (!playBtn || !frame) return;

    playBtn.addEventListener('click', function () {
      if (yt && yt.id) {
        card.classList.add('playing');
        var existing = $('.video-yt', frame);
        if (!existing) {
          var iframe = document.createElement('iframe');
          iframe.className = 'video-yt';
          iframe.src = 'https://www.youtube-nocookie.com/embed/' + yt.id + '?autoplay=1&rel=0&modestbranding=1';
          iframe.title = yt.title;
          iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
          iframe.setAttribute('allowfullscreen', '');
          iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
          frame.appendChild(iframe);
        }
      }
    });
  }
  $all('.video-card').forEach(setupVideo);

  /* ---------- 상담 신청 폼 — 문자(SMS) 접수 연동 ---------- */
  var form = document.getElementById('consult-form');
  var result = document.getElementById('c-result');
  var formErr = document.getElementById('c-err');
  var CONSULT_SMS_NUMBER = '01035983811';
  var CONSULT_TEL_LABEL = '010-3598-3811';

  function setInvalid(id, bad) {
    var el = document.getElementById(id);
    if (!el) return;
    el.setAttribute('aria-invalid', bad ? 'true' : 'false');
    var field = el.closest('.field');
    if (field) field.classList.toggle('is-invalid', !!bad);
  }
  function showFormError(msg, focusId) {
    result.hidden = true;
    result.innerHTML = '';
    formErr.textContent = msg;
    formErr.hidden = false;
    if (focusId) {
      var el = document.getElementById(focusId);
      if (el) el.focus();
    }
  }
  /* 휴대폰(Android/iOS)은 문자 앱 열기 시도, PC는 결과 박스에 내용·복사 버튼만 표시 */
  function isMobileUA() {
    var ua = navigator.userAgent || '';
    return /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  }
  /* iOS 는 sms:010...&body= , 그 외는 sms:010...?body= */
  function smsHrefFor(body) {
    var ua = navigator.userAgent || '';
    var isIOS = /iPhone|iPad|iPod/i.test(ua);
    return 'sms:' + CONSULT_SMS_NUMBER + (isIOS ? '&body=' : '?body=') + encodeURIComponent(body);
  }
  function buildSmsBody(info) {
    var lines = ['[효심원 상담 신청]'];
    lines.push('성함: ' + info.name);
    lines.push('연락처: ' + info.phone);
    lines.push('관심 추모공원: ' + (info.park || '선택 안 함'));
    lines.push('문의 유형: ' + info.type);
    if (info.msg) lines.push('남길 말씀: ' + info.msg);
    return lines.join('\n');
  }
  function copyText(text, onDone) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      document.body.removeChild(ta);
      onDone(ok);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { onDone(true); }, fallback);
    } else {
      fallback();
    }
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('c-name').value.trim();
      var phone = document.getElementById('c-phone').value.trim();
      var type = document.getElementById('c-type').value.trim();
      var msgEl = document.getElementById('c-msg');
      var consentEl = document.getElementById('c-consent');
      var parkOpt = parkSel.options[parkSel.selectedIndex];
      var park = parkSel.value && parkOpt ? parkOpt.textContent.trim() : '';
      var msg = msgEl ? msgEl.value.trim() : '';
      var agreed = !!(consentEl && consentEl.checked);

      setInvalid('c-name', false); setInvalid('c-phone', false);
      setInvalid('c-type', false); setInvalid('c-consent', false);

      if (!name) { setInvalid('c-name', true); showFormError('성함을 입력해 주세요.', 'c-name'); return; }
      if (!phone) { setInvalid('c-phone', true); showFormError('연락처를 입력해 주세요.', 'c-phone'); return; }
      if (phone.replace(/[^0-9]/g, '').length < 9) { setInvalid('c-phone', true); showFormError('연락처를 정확히 입력해 주세요. (예: 010-0000-0000)', 'c-phone'); return; }
      if (!type) { setInvalid('c-type', true); showFormError('문의 유형을 선택해 주세요.', 'c-type'); return; }
      if (!agreed) { setInvalid('c-consent', true); showFormError('상담 안내를 위한 개인정보(성함·연락처) 수집·이용에 동의해 주세요.', 'c-consent'); return; }

      var body = buildSmsBody({ name: name, phone: phone, park: park, type: type, msg: msg });
      var smsHref = smsHrefFor(body);

      formErr.hidden = true;
      formErr.textContent = '';
      result.hidden = false;
      result.innerHTML = ''
        + '<p class="fr-title">아래 내용으로 <b>' + CONSULT_TEL_LABEL + '</b>(운영 총괄 안경춘)에 문자를 보내 주세요.</p>'
        + '<pre class="fr-sms" id="c-sms-text"></pre>'
        + '<div class="fr-actions">'
        + '<a class="btn btn-forest" id="c-sms-open" href="' + esc(smsHref) + '">문자 앱으로 바로 보내기</a>'
        + '<button class="btn btn-line" type="button" id="c-sms-copy">문구 복사하기</button>'
        + '<a class="btn btn-line" href="tel:' + CONSULT_SMS_NUMBER + '">' + CONSULT_TEL_LABEL + ' 전화 걸기</a>'
        + '</div>'
        + '<p class="fr-note" id="c-sms-note">문자 앱에서 전송을 눌러야 접수됩니다. PC에서는 ‘문구 복사하기’ 후 ' + CONSULT_TEL_LABEL + '로 문자를 보내 주세요.</p>';
      result.querySelector('#c-sms-text').textContent = body;

      var copyBtn = document.getElementById('c-sms-copy');
      var noteEl = document.getElementById('c-sms-note');
      if (copyBtn && noteEl) {
        copyBtn.addEventListener('click', function () {
          copyText(body, function (ok) {
            noteEl.textContent = ok
              ? '문자 내용을 복사했습니다. ' + CONSULT_TEL_LABEL + '로 붙여넣어 보내 주세요.'
              : '복사가 되지 않으면 위 문자 내용을 길게 눌러 직접 복사해 주세요.';
            noteEl.classList.toggle('is-ok', !!ok);
          });
        });
      }

      /* 모바일(Android/iOS)에서는 제출 직후 문자 앱 열기 시도. PC에서는 자동 이동하지 않습니다. */
      if (isMobileUA()) {
        try { window.location.href = smsHref; } catch (err) {}
      }
    });

    ['c-name', 'c-phone', 'c-type', 'c-consent'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      var evt = (el.tagName === 'SELECT' || el.type === 'checkbox') ? 'change' : 'input';
      el.addEventListener(evt, function () {
        setInvalid(id, false);
        if (formErr && !formErr.hidden) formErr.hidden = true;
      });
    });
  }

  /* ---------- 맨 위로 ---------- */
  var toTop = document.getElementById('to-top');
  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- 초기 렌더 ---------- */
  renderParks();
  renderFaq();
})();
