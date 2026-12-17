
// REVISED_USABILITY_PROTOTYPE_V1

const REVISION_VERSION = 1;
const QUICK_STUDENT_ID = '2026000000';
const QUICK_TEST_PIN = '000000';
const WAIT_HOLD_MINUTES = 15;

let revisedSession = null;

function revisedSeed() {
  const state = {
    seats: {},
    lockers: {},
    wait: [],
    profiles: {
      [QUICK_STUDENT_ID]: {
        pin: QUICK_TEST_PIN,
        phone: '01012345678'
      }
    },
    revisionVersion: REVISION_VERSION
  };

  const demoSeats = [
    ['A-2', 64, 1],
    ['C-2', 7, 2],
    ['F-1', 38, 3]
  ];

  demoSeats.forEach(([id, remaining, locker], index) => {
    state.seats[id] = {
      sid: `DEMO-${index + 1}`,
      phone: '01000000000',
      start: now(),
      end: now() + 24 * 60 * 60000,
      min: 90,
      locker,
      demo: true,
      demoRemaining: remaining
    };

    state.lockers[locker] = id;
  });

  return state;
}

if (
  !S ||
  S.revisionVersion !== REVISION_VERSION ||
  !S.profiles
) {
  S = revisedSeed();
  save();
}

function revisedRemaining(seat) {
  if (seat.demo) return seat.demoRemaining;
  if (seat.end) return remM(seat.end);
  return 0;
}

est = function (queueIndex) {
  const events = Object.values(S.seats)
    .map(seat => {
      if (seat.reserved) return seat.holdUntil || seat.hold;
      if (seat.demo) return now() + seat.demoRemaining * 60000;
      return seat.end || seat.hold;
    })
    .filter(Boolean)
    .sort((a, b) => a - b);

  if (!events.length) return 0;

  const index = Math.max(0, queueIndex);
  const event = events[index % events.length];
  const cycles = Math.floor(index / events.length);

  const estimatedTime = event + cycles * 90 * 60000;

  return Math.max(1, remM(estimatedTime));
};

function nextUnassignedWaiter() {
  return S.wait.find(waiter => !waiter.seatId);
}

function reserveSeatForWaiter(seatId) {
  const waiter = nextUnassignedWaiter();

  if (!waiter) return false;

  const holdUntil = now() + WAIT_HOLD_MINUTES * 60000;

  waiter.seatId = seatId;
  waiter.holdUntil = holdUntil;

  S.seats[seatId] = {
    reserved: true,
    waitSid: waiter.sid,
    phone: waiter.phone,
    hold: holdUntil,
    holdUntil
  };

  toast(
    `대기자에게 ${seatId} 좌석이 15분 동안 예약되었습니다.`
  );

  return true;
}

release = function (seatId) {
  const seat = S.seats[seatId];

  if (!seat) return;

  if (seat.locker) delete S.lockers[seat.locker];

  if (seat.reserved) {
    const waiterIndex = S.wait.findIndex(
      waiter => waiter.sid === seat.waitSid
    );

    if (waiterIndex >= 0) {
      S.wait.splice(waiterIndex, 1);
    }
  }

  delete S.seats[seatId];

  reserveSeatForWaiter(seatId);
};

promote = function () {
  while (nextUnassignedWaiter() && free().length) {
    const seatId = free()[0];

    if (!reserveSeatForWaiter(seatId)) break;
  }
};

cancelMyWait = function () {
  const index = S.wait.findIndex(waiter => waiter.sid === sid);

  if (index >= 0) {
    const waiter = S.wait[index];
    const reservedSeat = waiter.seatId;

    S.wait.splice(index, 1);

    if (reservedSeat && S.seats[reservedSeat]?.reserved) {
      delete S.seats[reservedSeat];
      reserveSeatForWaiter(reservedSeat);
    }

    save();
  }

  hist = [];
  scr = 'waitCancelDone';
  render();
  autoReturn('waitCancelDone');
};

testFill = function () {
  const profiles = S.profiles || {};
  const filled = revisedSeed();

  filled.profiles = profiles;

  let index = 0;

  SEATS.filter(id => !filled.seats[id]).forEach(id => {
    const locker = LK.find(number => !filled.lockers[number]);

    filled.seats[id] = {
      sid: `FULL-${id}`,
      phone: '01099990000',
      start: now(),
      end: now() + (18 + index * 4) * 60000,
      min: 150,
      locker: locker || null
    };

    if (locker) filled.lockers[locker] = id;

    index += 1;
  });

  filled.wait = [{
    sid: 'DEMO-WAITER-1',
    phone: '01000001111',
    t: now() - 3 * 60000,
    demo: true
  }];

  S = filled;
  save();

  toast('만석 및 가상 대기자 1명이 설정되었습니다.');
  render();
};

testReset = function () {
  const profiles = S.profiles || {};
  S = revisedSeed();
  S.profiles = {
    ...S.profiles,
    ...profiles
  };

  revisedSession = null;
  sid = '';
  save();
  startScreen();

  toast('수정 프로토타입 데이터가 초기화되었습니다.');
};

function revisedLogin(userSid, phone, method) {
  revisedSession = {
    sid: userSid,
    phone: phone || null,
    method
  };

  sid = userSid;
  hist = [];
  scr = 'home';
  render();
}

function logoutRevised() {
  revisedSession = null;
  sid = '';
  flow = '';
  d = {};
  hist = [];
  scr = 'home';
  render();
}

startScreen = function () {
  try {
    if (location.hash) {
      history.replaceState(
        null,
        '',
        location.pathname + location.search
      );
    }
  } catch (error) {}

  logoutRevised();
};

home = function () {
  hist = [];
  scr = 'home';
  render();
};

topBack = function () {
  if (scr === 'home') return;
  back();
};

function completeCardLogin() {
  revisedLogin('2024001', null, d.method || 'nfc');
}

function submitQuickLogin() {
  const studentId = document
    .getElementById('quick-student-id')
    .value
    .trim();

  const pin = document
    .getElementById('quick-pin')
    .value
    .trim();

  const error = document.getElementById('quick-login-error');
  const profile = S.profiles?.[studentId];

  if (!profile || profile.pin !== pin) {
    error.textContent = '학번 또는 PIN을 확인해 주세요.';
    return;
  }

  revisedLogin(studentId, profile.phone, 'pin');
}

function submitQuickRegistration() {
  const phone = document
    .getElementById('register-phone')
    .value
    .replace(/\D/g, '');

  const pin = document
    .getElementById('register-pin')
    .value
    .trim();

  const pinConfirm = document
    .getElementById('register-pin-confirm')
    .value
    .trim();

  const error = document.getElementById('register-error');

  if (!/^010\d{8}$/.test(phone)) {
    error.textContent = '올바른 전화번호를 입력해 주세요.';
    return;
  }

  if (!/^\d{6}$/.test(pin)) {
    error.textContent = 'PIN은 숫자 6자리로 입력해 주세요.';
    return;
  }

  if (pin !== pinConfirm) {
    error.textContent = 'PIN이 서로 일치하지 않습니다.';
    return;
  }

  S.profiles[QUICK_STUDENT_ID] = {
    phone,
    pin
  };

  save();

  revisedSession = {
    sid: QUICK_STUDENT_ID,
    phone,
    method: 'pin'
  };

  sid = QUICK_STUDENT_ID;
  go('quickRegisterDone');
}

function showPinHelp() {
  openKioskModal(
    'PIN을 잊으셨나요?',
    '학생증 또는 모바일 출입증으로 이용할 수 있습니다. PIN 재설정은 도서관 데스크에 문의해 주세요.',
    '확인',
    closeKioskModal
  );
}

function beginAction(action) {
  if (!revisedSession) {
    go('loginChoice');
    return;
  }

  sid = revisedSession.sid;
  flow = action;
  d = {};

  const activeSeat = mine();
  const waitingIndex = S.wait.findIndex(
    waiter => waiter.sid === sid
  );

  if (action === 'exit') {
    if (!activeSeat) {
      toast('현재 이용 중인 좌석이 없습니다.');
      return;
    }

    go('exitInfo');
    return;
  }

  if (action === 'manageWait') {
    if (waitingIndex < 0) {
      toast('현재 대기 중인 내역이 없습니다.');
      return;
    }

    go('waitInfoMine');
    return;
  }

  if (activeSeat) {
    d.dupId = activeSeat;
    goAuto('duplicateUse');
    return;
  }

  if (waitingIndex >= 0) {
    goAuto('duplicateWait');
    return;
  }

  d = {
    min: 15,
    timeChosen: false,
    phone: revisedSession.phone || null
  };

  if (action === 'wait' || !free().length) {
    flow = 'wait';
    go('waitFull');
    return;
  }

  flow = 'reg';
  go('seats');
}

function continueAfterLocker() {
  if (revisedSession?.phone) {
    d.phone = revisedSession.phone;
    confirmRes();
    return;
  }

  go('phone');
}

function continueWaitRegistration() {
  flow = 'wait';
  d = {
    phone: revisedSession?.phone || null
  };

  if (d.phone) {
    go('waitInfo');
  } else {
    go('phone');
  }
}

function finishPhoneStep() {
  if (!/^010\d{8}$/.test(d.phone || '')) {
    document.getElementById('err').textContent =
      '올바른 전화번호를 입력해 주세요.';

    return;
  }

  if (flow === 'wait') {
    go('waitInfo');
  } else {
    confirmRes();
  }
}

V.loginChoice = function () {
  return {
    m: `
      <h2>로그인 방법을 선택해 주세요</h2>

      <button onclick="flow='login';go('authSel')">
        🪪 학생증·모바일 출입증으로 인증
      </button>

      <button class="sec" onclick="go('quickLogin')">
        🔢 간편 로그인
      </button>

      <button class="text-action" onclick="go('quickRegisterTag')">
        간편 로그인 등록
      </button>
    `
  };
};

V.quickLogin = function () {
  return {
    m: `
      <h2>간편 로그인</h2>

      <div class="login-form card">
        <label>
          학번
          <input
            id="quick-student-id"
            inputmode="numeric"
            maxlength="10"
            autocomplete="off"
            placeholder="학번 입력"
          >
        </label>

        <label>
          6자리 개인 PIN
          <input
            id="quick-pin"
            type="password"
            inputmode="numeric"
            maxlength="6"
            autocomplete="off"
            placeholder="••••••"
          >
        </label>

        <div class="err" id="quick-login-error"></div>
      </div>

      <button onclick="submitQuickLogin()">
        로그인
      </button>

      <button class="text-action" onclick="showPinHelp()">
        PIN을 잊으셨나요?
      </button>
    `
  };
};

V.quickRegisterTag = function () {
  return {
    m: `
      <h2>간편 로그인 등록</h2>

      <p>
        본인 확인을 위해 학생증을 태그해 주세요.
      </p>

      <div class="nfc">🪪 ))))</div>

      <button onclick="go('quickRegisterForm')">
        학생증 인식 완료
      </button>
    `
  };
};

V.quickRegisterForm = function () {
  return {
    m: `
      <h2>간편 로그인 등록</h2>

      <div class="login-form card">
        <label>
          인식된 학번
          <input
            class="fixed-student-id"
            value="${QUICK_STUDENT_ID}"
            disabled
          >
        </label>

        <label>
          전화번호
          <input
            id="register-phone"
            inputmode="numeric"
            maxlength="11"
            placeholder="01012345678"
          >
        </label>

        <label>
          6자리 개인 PIN
          <input
            id="register-pin"
            type="password"
            inputmode="numeric"
            maxlength="6"
            placeholder="••••••"
          >
        </label>

        <label>
          PIN 다시 입력
          <input
            id="register-pin-confirm"
            type="password"
            inputmode="numeric"
            maxlength="6"
            placeholder="••••••"
          >
        </label>

        <div class="err" id="register-error"></div>
      </div>

      <button onclick="submitQuickRegistration()">
        등록 완료
      </button>
    `
  };
};

V.quickRegisterDone = function () {
  return {
    m: `
      <h2>간편 로그인 등록 완료</h2>

      ${info([
        ['학번', QUICK_STUDENT_ID],
        ['전화번호', fmtPh(revisedSession.phone)]
      ])}

      <p>
        다음부터 학번과 6자리 PIN으로 로그인할 수 있습니다.
      </p>

      <button onclick="home()">
        홈으로
      </button>
    `
  };
};

V.authRun = function () {
  const isNfc = d.method === 'nfc';

  return {
    m: `
      <h2>
        ${isNfc
          ? '학생증을 단말기에 태그해 주세요'
          : '모바일 출입증 QR을 스캐너에 대 주세요'
        }
      </h2>

      <div class="nfc">
        ${isNfc ? '🪪 ))))' : '▣ QR'}
      </div>

      <button onclick="completeCardLogin()">
        인증 완료
      </button>
    `
  };
};

V.home = function () {
  const available = free().length;
  const used = SEATS.length - available;
  const queue = S.wait.length;

  const account = revisedSession
    ? `
      <div class="account-chip">
        <span>${revisedSession.sid} 로그인 중</span>
        <button onclick="logoutRevised()">로그아웃</button>
      </div>
    `
    : '';

  const actions = revisedSession
    ? `
      <button onclick="beginAction('${available ? 'reg' : 'wait'}')">
        ${available ? '이용 등록' : '대기 등록'}
      </button>

      <div class="home-management-actions">
        <button class="sec" onclick="beginAction('exit')">
          퇴장 처리
        </button>

        <button class="sec" onclick="beginAction('manageWait')">
          대기 확인·취소
        </button>
      </div>
    `
    : `
      <button onclick="go('loginChoice')">
        로그인 후 이용하기
      </button>
    `;

  return {
    m: `
      <h2>멀티플렉스존 좌석 현황</h2>

      ${account}

      <div class="stats">
        <div class="card stat stat-free">
          <small>이용 가능 좌석</small>
          <b>${available}</b>
        </div>

        <div class="card stat stat-used">
          <small>이용 중인 좌석</small>
          <b>${used}</b>
        </div>
      </div>

      ${!available
        ? `
          <div class="banner">
            현재 만석입니다 · 대기 ${queue}명<br>
            신규 예상 대기 시간 약 ${est(queue)}분
          </div>
        `
        : ''
      }

      ${actions}

      <div class="card">
        <p class="seat-status-title">좌석 현황</p>
        ${seatMap(false)}
      </div>

      <section class="prototype-tools">
        <strong>프로토타입 테스트 전용</strong>

        <div class="row">
          <button onclick="testFill()">만석 상태 만들기</button>
          <button onclick="testReset()">데이터 초기화</button>
        </div>
      </section>
    `,
    nh: 1
  };
};

const revisedBaseTime = V.time;

V.time = function () {
  const view = revisedBaseTime();

  view.m = view.m.replace(
    /go\('lockerGuide'\)/g,
    "go('lockers')"
  );

  return view;
};

const revisedBaseLockers = V.lockers;

V.lockers = function () {
  const view = revisedBaseLockers();

  view.m = view.m.replace(
    /<p>.*?<\/p>/,
    `
      <p class="locker-short-notice">
        신발과 개인 물품은 사물함에 보관하고,
        퇴장 전 모두 비워 주세요.
      </p>
    `
  );

  view.m = view.m.replace(
    /go\('phone'\)/g,
    'continueAfterLocker()'
  );

  return view;
};

V.phone = function () {
  const message = flow === 'wait'
    ? '실시간으로 업데이트되는 대기 현황 링크를 문자로 보내드려요.'
    : '좌석 이용 정보와 이용 종료 안내를 문자로 보내드려요.';

  return {
    m: `
      <h2>연락 가능한 전화번호를 입력해 주세요</h2>

      <div class="phone-purpose">
        <span>💬</span>
        <p>${message}</p>
      </div>

      ${keypad()}

      <button onclick="finishPhoneStep()">
        다음
      </button>
    `
  };
};

V.waitFull = function () {
  const queue = S.wait.length;

  return {
    m: `
      <h2>현재 이용 가능한 좌석이 없습니다</h2>

      ${info([
        ['현재 대기 인원', queue + '명'],
        ['내 예상 대기 순서', (queue + 1) + '번째'],
        ['예상 대기 시간', '약 ' + est(queue) + '분']
      ])}

      <button onclick="continueWaitRegistration()">
        대기 등록하기
      </button>
    `
  };
};

V.waitInfoMine = function () {
  const index = S.wait.findIndex(waiter => waiter.sid === sid);

  if (index < 0) return V.infoNone();

  const waiter = S.wait[index];

  if (waiter.seatId) {
    return {
      m: `
        <h2>좌석이 예약되었습니다</h2>

        ${info([
          ['예약 좌석', waiter.seatId],
          ['좌석 상태', '대기자 예약'],
          [
            '입장 가능 시간',
            fT(waiter.holdUntil) + '까지'
          ]
        ])}

        <div class="banner">
          15분 안에 키오스크에서 입장 절차를 진행해 주세요.
        </div>

        <button class="sec" onclick="openWaitCancelModal()">
          예약 및 대기 취소
        </button>
      `
    };
  }

  return {
    m: `
      <h2>현재 대기 정보</h2>

      ${info([
        ['등록 시각', fT(waiter.t)],
        ['현재 대기 순서', (index + 1) + '번째'],
        ['내 앞 대기 인원', index + '명'],
        ['예상 대기 시간', '약 ' + est(index) + '분'],
        ['전화번호', fmtPh(waiter.phone)]
      ])}

      <button class="sec" onclick="openWaitCancelModal()">
        대기 취소
      </button>
    `
  };
};

V.waitStatus = V.waitInfoMine;

const revisedBaseConfirm = V.confirm;

V.confirm = function () {
  const view = revisedBaseConfirm();

  view.m += `
    <div class="sms-rules-note">
      💬 이용 정보와 전체 이용 수칙 링크를 문자로 보내드려요.
    </div>
  `;

  return view;
};

const revisedBaseWaitDone = V.waitDone;

V.waitDone = function () {
  const view = revisedBaseWaitDone();

  view.m += `
    <div class="sms-rules-note">
      문자 링크에서 실시간 대기 현황과 전체 이용 수칙을
      확인할 수 있습니다.
    </div>
  `;

  return view;
};

const revisedBaseDiagramSeat = diagramSeat;

diagramSeat = function (id, pick) {
  const seat = S.seats[id];

  if (seat?.reserved) {
    return `
      <button
        type="button"
        class="diagram-seat reserved"
        disabled
        aria-label="${id} 대기자 예약"
      >
        <b>${id}</b>
        <small>대기자 예약</small>
      </button>
    `;
  }

  if (seat?.demo) {
    const originalEnd = seat.end;
    seat.end = now() + seat.demoRemaining * 60000;

    const result = revisedBaseDiagramSeat(id, pick);

    seat.end = originalEnd;

    return result;
  }

  return revisedBaseDiagramSeat(id, pick);
};

const revisedBaseSeatMap = seatMap;

seatMap = function (pick) {
  const map = revisedBaseSeatMap(pick);
  const hasReservedSeat = Object.values(S.seats)
    .some(seat => seat.reserved);

  return map + (
    hasReservedSeat
      ? `
        <div class="reserved-legend">
          <i></i>
          대기자 예약 · 15분간 이용 불가
        </div>
      `
      : ''
  );
};

function openLanguageChooser() {
  closeKioskModal();

  const overlay = document.createElement('div');
  overlay.className = 'kiosk-modal-overlay language-modal-overlay';

  overlay.innerHTML = `
    <div class="kiosk-modal language-modal">
      <h3>언어 선택 · Language</h3>

      <button onclick="chooseLanguage('ko')">
        한국어
      </button>

      <button class="sec" onclick="chooseLanguage('en')">
        English
      </button>

      <button class="text-action" onclick="closeKioskModal()">
        닫기
      </button>
    </div>
  `;

  document.getElementById('app').appendChild(overlay);
}

function chooseLanguage(language) {
  lang = language;
  closeKioskModal();
  render();
}

render = function () {
  const view = V[scr]();
  const app = document.getElementById('app');

  const footer = view.f || (
    view.nb && view.nh ? '' : ''
  );

  app.innerHTML = T(
    hd +
    `<main>${view.m}</main>` +
    (
      view.f
        ? `<footer>${view.f}</footer>`
        : footer
          ? `<footer>${footer}</footer>`
          : ''
    )
  );

  const nav = document.querySelector('.top-nav');

  if (nav) {
    nav.innerHTML = `
      <div class="nav-left">
        ${scr !== 'home'
          ? `
            <button class="top-back" onclick="topBack()">
              ← 이전
            </button>
          `
          : ''
        }
      </div>

      <div class="nav-right">
        ${scr !== 'home'
          ? `
            <button
              class="top-home"
              onclick="startScreen()"
              aria-label="처음 화면으로"
            >
              ⌂
            </button>
          `
          : ''
        }

        <button
          class="language-toggle"
          onclick="openLanguageChooser()"
        >
          🌐 ${lang === 'ko' ? '한국어' : 'EN'}
        </button>
      </div>
    `;
  }

  const main = document.querySelector('main');

  if (main) main.scrollTop = 0;

  if (scr === 'time') initWheel();

  requestAnimationFrame(removeSchoolLogoBackground);
};

function updateLogoutCountdown(seconds) {
  document.querySelectorAll('.auto-return').forEach(message => {
    message.innerHTML = `
      <strong>
        <span class="countdown-number">${seconds}</span>초 후
        처음 화면으로 돌아갑니다.
      </strong>

      <small>자동으로 로그아웃됩니다.</small>

      <button class="auto-home-button" onclick="startScreen()">
        바로 처음 화면으로
      </button>
    `;
  });
}

autoReturn = function (screen) {
  clearTimeout(autoReturn.timer);
  clearInterval(autoReturn.interval);

  let remaining = 10;

  updateLogoutCountdown(remaining);

  autoReturn.interval = setInterval(() => {
    if (scr !== screen) {
      clearInterval(autoReturn.interval);
      return;
    }

    remaining -= 1;

    if (remaining > 0) {
      updateLogoutCountdown(remaining);
    }
  }, 1000);

  autoReturn.timer = setTimeout(() => {
    clearInterval(autoReturn.interval);

    if (scr === screen) startScreen();
  }, 10000);
};

DICT.push(
  ['로그인 후 이용하기', 'Log in to continue'],
  ['로그인 방법을 선택해 주세요', 'Choose a login method'],
  ['간편 로그인', 'Quick login'],
  ['간편 로그인 등록', 'Register quick login'],
  ['대기 확인·취소', 'View or cancel waitlist'],
  ['대기자 예약', 'Held for waitlist user'],
  ['예약 및 대기 취소', 'Cancel reservation and waitlist'],
  ['바로 처음 화면으로', 'Return now'],
  ['신규 예상 대기 시간', 'Estimated wait for a new user']
);

scr = 'home';
hist = [];
flow = '';
d = {};
sid = '';

render();
