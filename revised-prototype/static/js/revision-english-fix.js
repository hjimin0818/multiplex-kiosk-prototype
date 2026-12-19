
// REVISED_ENGLISH_TRANSLATION_FIX

const REVISED_ENGLISH_ENTRIES = [
  // 홈
  ['멀티플렉스존 좌석 현황', 'Multiplex Zone Seat Status'],
  ['로그인 중', 'Signed in'],
  ['로그아웃', 'Log out'],
  ['이용 등록', 'Register for a seat'],
  ['대기 등록', 'Join the waitlist'],
  ['좌석 현황', 'Seat status'],
  ['현재 만석입니다', 'Currently full'],
  ['프로토타입 테스트 전용', 'Prototype test tools'],
  ['만석 상태 만들기', 'Make all seats occupied'],
  ['데이터 초기화', 'Reset test data'],
  ['← 이전', '← Back'],

  // 로그인
  ['학생증·모바일 출입증으로 인증', 'Verify with student ID or mobile pass'],
  ['간편 로그인', 'Quick login'],
  ['간편 로그인 등록', 'Register quick login'],
  ['간편 로그인 등록 완료', 'Quick login registration complete'],
  ['학번', 'Student ID number'],
  ['학번 입력', 'Enter student ID number'],
  ['학번을 입력해 주세요', 'Enter your student ID number'],
  ['6자리 개인 PIN', '6-digit personal PIN'],
  ['PIN 다시 입력', 'Re-enter PIN'],
  ['로그인', 'Log in'],
  ['로그아웃', 'Log out'],
  ['PIN을 잊으셨나요?', 'Forgot your PIN?'],
  ['본인 확인을 위해 학생증을 태그해 주세요.', 'Tap your student ID card to verify your identity.'],
  ['학생증 인식 완료', 'Student ID recognized'],
  ['학생증에서 인식된 학번', 'Student ID number read from card'],
  ['인식된 학번', 'Recognized student ID number'],
  ['전화번호 입력', 'Enter phone number'],
  ['PIN 입력', 'Enter PIN'],
  ['PIN 다시 입력', 'Re-enter PIN'],
  ['등록 완료', 'Complete registration'],
  ['다음부터 학번과 6자리 PIN으로 로그인할 수 있습니다.', 'You can now log in with your student ID number and 6-digit PIN.'],

  // 로그인 오류
  ['학번 또는 PIN을 확인해 주세요.', 'Check your student ID number and PIN.'],
  ['PIN은 숫자 6자리로 입력해 주세요.', 'Enter a 6-digit numeric PIN.'],
  ['PIN이 서로 일치하지 않습니다.', 'The PINs do not match.'],
  ['숫자 입력', 'Enter numbers'],

  // PIN 안내
  ['학생증 또는 모바일 출입증으로 이용할 수 있습니다. PIN 재설정은 도서관 데스크에 문의해 주세요.', 'You can use your student ID card or mobile pass. Contact the library desk to reset your PIN.'],
  ['확인', 'OK'],
  ['닫기', 'Close'],

  // 이용 등록
  ['이용 정보를 확인해 주세요', 'Check your usage information'],
  ['이용 시작 버튼을 누른 시각', 'When you press Start'],
  ['이용 시작 후', 'After starting'],
  ['아래 버튼을 누르면 좌석 이용이 시작됩니다.', 'Press the button below to start using the seat.'],
  ['이용 정보와 전체 이용 수칙 링크를 문자로 보내드려요.', 'We will text your usage information and a link to the full rules.'],
  ['이용 정보와 전체 이용 수칙 링크를', 'Usage information and a link to the full rules'],
  ['문자로 보내드려요.', 'will be sent by text message.'],

  // 사물함
  ['신발과 개인 물품은 사물함에 보관하고,', 'Store your shoes and belongings in a locker,'],
  ['퇴장 전 모두 비워 주세요.', 'and empty it before leaving.'],

  // 전화번호
  ['실시간으로 업데이트되는 대기 현황 링크를 문자로 보내드려요.', 'We will text you a link with live waitlist updates.'],
  ['좌석 이용 정보와 이용 종료 안내를 문자로 보내드려요.', 'We will text your seat information and usage-end reminder.'],

  // 대기 등록
  ['대기 등록 정보를 확인해 주세요', 'Check your waitlist information'],
  ['내 예상 대기 순서', 'My estimated queue position'],
  ['대기 등록이 완료되었습니다', 'Waitlist registration complete'],
  ['입력한 번호로 실시간 대기 현황 링크를 전송했습니다.', 'A live waitlist link was sent to your phone.'],
  ['입력한 번호로 실시간 대기 현황 링크를', 'A live waitlist link was'],
  ['전송했습니다.', 'sent to your phone.'],

  // 좌석 배정
  ['좌석이 예약되었습니다', 'A seat has been held for you'],
  ['예약 좌석', 'Held seat'],
  ['좌석 상태', 'Seat status'],
  ['대기자 예약', 'Held for waitlist user'],
  ['입장 가능 시간', 'Entry deadline'],
  ['15분 안에 키오스크에서 입장 절차를 진행해 주세요.', 'Complete the entry process at the kiosk within 15 minutes.'],
  ['예약 및 대기 취소', 'Cancel seat hold and waitlist'],
  ['대기자 예약 · 15분간 이용 불가', 'Held for a waitlist user · Unavailable for 15 minutes'],
  ['15분간 이용 불가', 'Unavailable for 15 minutes'],

  // 대기 정보
  ['현재 대기 정보', 'Current waitlist information'],
  ['내 앞 대기 인원', 'People ahead of me'],
  ['등록 시각', 'Registered at'],
  ['문자 링크에서 실시간 대기 현황과 전체 이용 수칙을', 'The text message link provides live waitlist updates'],
  ['확인할 수 있습니다.', 'and the full usage rules.'],

  // 자동 로그아웃
  ['자동으로 로그아웃됩니다.', 'You will be logged out automatically.'],
  ['바로 처음 화면으로', 'Return to start now'],

  // 새 좌석 배치
  ['계단형 빈백 구역 · 13석', 'Tiered beanbag zone · 13 seats'],
  ['바닥 매트 구역 · 4석', 'Floor mat zone · 4 seats'],
  ['계단형 빈백 구역', 'Tiered beanbag zone'],
  ['바닥 매트 구역', 'Floor mat zone'],
  ['이동 통로', 'Aisle'],
  ['빈 사물함', 'Available locker'],

  // 테스트 알림
  ['현재 이용 중인 좌석이 없습니다.', 'You do not currently have a seat in use.'],
  ['현재 대기 중인 내역이 없습니다.', 'You do not currently have a waitlist entry.'],
  ['만석 및 가상 대기자 1명이 설정되었습니다.', 'All seats and one sample waitlist user have been created.'],
  ['수정 프로토타입 데이터가 초기화되었습니다.', 'The revised prototype data has been reset.'],

  // 시간 선택
  ['스크롤하여 선택 · 15분 단위 · 최대 2시간 30분', 'Scroll to select · 15-minute intervals · Maximum 2 hours 30 minutes']
];

// 기존 번역을 갱신하거나 새 번역 추가
REVISED_ENGLISH_ENTRIES.forEach(([korean, english]) => {
  const existing = DICT.find(entry => entry[0] === korean);

  if (existing) {
    existing[1] = english;
  } else {
    DICT.push([korean, english]);
  }
});

// 긴 문장을 먼저 번역하도록 재정렬
DICT.sort((a, b) => b[0].length - a[0].length);

// 동적으로 생성되는 문장 번역
RX1.unshift(
  [
    /대기자에게 (\S+) 좌석이 15분 동안 예약되었습니다\./g,
    'Seat $1 has been held for the first waitlist user for 15 minutes.'
  ],
  [
    /사물함 (\d+)번의 신발과 개인 물품을 모두 챙겼는지 확인해 주세요\./g,
    'Make sure you have collected your shoes and belongings from locker No. $1.'
  ],
  [
    /(\d{2}:\d{2})까지/g,
    'by $1'
  ],
  [
    /현재 만석입니다 · 대기 (\d+)명/g,
    'Currently full · $1 waiting'
  ]
);

// 화면 생성 후 열리는 모달도 번역
openKioskModal = function (
  title,
  message,
  confirmText,
  confirmAction
) {
  closeKioskModal();

  const overlay = document.createElement('div');
  overlay.className = 'kiosk-modal-overlay';

  overlay.innerHTML = `
    <div
      class="kiosk-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kiosk-modal-title"
    >
      <h3 id="kiosk-modal-title">${T(title)}</h3>
      <p>${T(message)}</p>

      <div class="kiosk-modal-actions">
        <button
          type="button"
          class="modal-cancel"
        >
          ${T('돌아가기')}
        </button>

        <button
          type="button"
          class="modal-confirm"
        >
          ${T(confirmText)}
        </button>
      </div>
    </div>
  `;

  overlay
    .querySelector('.modal-cancel')
    .addEventListener('click', closeKioskModal);

  overlay
    .querySelector('.modal-confirm')
    .addEventListener('click', () => {
      closeKioskModal();

      if (typeof confirmAction === 'function') {
        confirmAction();
      }
    });

  document.getElementById('app').appendChild(overlay);

  overlay.querySelector('.modal-cancel').focus();
};

// 언어 선택 모달
openLanguageChooser = function () {
  closeKioskModal();

  const overlay = document.createElement('div');

  overlay.className =
    'kiosk-modal-overlay language-modal-overlay';

  overlay.innerHTML = `
    <div class="kiosk-modal language-modal">
      <h3>언어 선택 · Language</h3>

      <button onclick="chooseLanguage('ko')">
        한국어
      </button>

      <button class="sec" onclick="chooseLanguage('en')">
        English
      </button>

      <button
        class="text-action"
        onclick="closeKioskModal()"
      >
        ${T('닫기')}
      </button>
    </div>
  `;

  document.getElementById('app').appendChild(overlay);
};

// 키패드에서 현재 입력 항목 이름 번역
selectKeypadTarget = function (inputId) {
  activeKeypadTarget = inputId;

  document.querySelectorAll('.kiosk-number-input')
    .forEach(input => {
      input.classList.toggle(
        'keypad-active',
        input.id === inputId
      );
    });

  const input = document.getElementById(inputId);
  const label = document.getElementById(
    'keypad-target-label'
  );

  if (input && label) {
    label.textContent = T(
      input.dataset.keypadLabel || '숫자 입력'
    );
  }
};

// 로그인 오류 번역
submitQuickLogin = function () {
  const studentId = document
    .getElementById('quick-student-id')
    .value
    .trim();

  const pin = document
    .getElementById('quick-pin')
    .value
    .trim();

  const error = document.getElementById(
    'quick-login-error'
  );

  const profile = S.profiles?.[studentId];

  if (!profile || profile.pin !== pin) {
    error.textContent = T(
      '학번 또는 PIN을 확인해 주세요.'
    );

    return;
  }

  revisedLogin(studentId, profile.phone, 'pin');
};

// 간편 로그인 등록 오류 번역
submitQuickRegistration = function () {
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

  const error = document.getElementById(
    'register-error'
  );

  if (!/^010\d{8}$/.test(phone)) {
    error.textContent = T(
      '올바른 전화번호를 입력해 주세요.'
    );

    return;
  }

  if (!/^\d{6}$/.test(pin)) {
    error.textContent = T(
      'PIN은 숫자 6자리로 입력해 주세요.'
    );

    return;
  }

  if (pin !== pinConfirm) {
    error.textContent = T(
      'PIN이 서로 일치하지 않습니다.'
    );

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
};

// 전화번호 오류 번역
finishPhoneStep = function () {
  if (!/^010\d{8}$/.test(d.phone || '')) {
    document.getElementById('err').textContent = T(
      '올바른 전화번호를 입력해 주세요.'
    );

    return;
  }

  if (flow === 'wait') {
    go('waitInfo');
  } else {
    confirmRes();
  }
};

// 자동 로그아웃 문구는 render 이후 삽입되므로 별도 처리
updateLogoutCountdown = function (seconds) {
  document.querySelectorAll('.auto-return')
    .forEach(message => {
      if (lang === 'en') {
        message.innerHTML = `
          <strong>
            Returning to the start screen in
            <span class="countdown-number">
              ${seconds}
            </span>
            seconds.
          </strong>

          <small>
            You will be logged out automatically.
          </small>

          <button
            class="auto-home-button"
            onclick="startScreen()"
          >
            Return to start now
          </button>
        `;
      } else {
        message.innerHTML = `
          <strong>
            <span class="countdown-number">
              ${seconds}
            </span>초 후 처음 화면으로 돌아갑니다.
          </strong>

          <small>
            자동으로 로그아웃됩니다.
          </small>

          <button
            class="auto-home-button"
            onclick="startScreen()"
          >
            바로 처음 화면으로
          </button>
        `;
      }
    });
};

render();
