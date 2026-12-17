
// REVISED_USABILITY_FIXES_V2

// 기존 저장 데이터의 테스트 계정 PIN도 변경
if (S.profiles?.[QUICK_STUDENT_ID]) {
  S.profiles[QUICK_STUDENT_ID].pin = '000000';
  save();
}

let activeKeypadTarget = '';

function selectKeypadTarget(inputId) {
  activeKeypadTarget = inputId;

  document.querySelectorAll('.kiosk-number-input').forEach(input => {
    input.classList.toggle('keypad-active', input.id === inputId);
  });

  const input = document.getElementById(inputId);
  const label = document.getElementById('keypad-target-label');

  if (input && label) {
    label.textContent = input.dataset.keypadLabel || '숫자 입력';
  }
}

function keypadNumber(number) {
  const input = document.getElementById(activeKeypadTarget);

  if (!input) return;

  const maximum = Number(input.maxLength) || 20;

  if (input.value.length < maximum) {
    input.value += number;
  }
}

function keypadBackspace() {
  const input = document.getElementById(activeKeypadTarget);

  if (!input) return;

  input.value = input.value.slice(0, -1);
}

function keypadClear() {
  const input = document.getElementById(activeKeypadTarget);

  if (input) input.value = '';
}

function kioskNumericKeypad() {
  return `
    <section class="touch-keypad">
      <strong id="keypad-target-label">숫자 입력</strong>

      <div class="touch-key-grid">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(number => `
          <button
            type="button"
            onclick="keypadNumber('${number}')"
          >
            ${number}
          </button>
        `).join('')}

        <button
          type="button"
          class="keypad-function"
          onclick="keypadClear()"
        >
          전체삭제
        </button>

        <button
          type="button"
          onclick="keypadNumber('0')"
        >
          0
        </button>

        <button
          type="button"
          class="keypad-function"
          onclick="keypadBackspace()"
        >
          ←
        </button>
      </div>
    </section>
  `;
}

// 간편 로그인: 학번과 PIN 모두 키패드 입력
V.quickLogin = function () {
  requestAnimationFrame(() => {
    selectKeypadTarget('quick-student-id');
  });

  return {
    m: `
      <h2>간편 로그인</h2>

      <div class="login-form card">
        <label>
          학번
          <input
            id="quick-student-id"
            class="kiosk-number-input"
            data-keypad-label="학번 입력"
            inputmode="none"
            maxlength="10"
            readonly
            placeholder="학번을 입력해 주세요"
            onclick="selectKeypadTarget('quick-student-id')"
          >
        </label>

        <label>
          6자리 개인 PIN
          <input
            id="quick-pin"
            class="kiosk-number-input"
            data-keypad-label="PIN 입력"
            type="password"
            inputmode="none"
            maxlength="6"
            readonly
            placeholder="••••••"
            onclick="selectKeypadTarget('quick-pin')"
          >
        </label>

        <div class="err" id="quick-login-error"></div>
      </div>

      ${kioskNumericKeypad()}

      <button onclick="submitQuickLogin()">
        로그인
      </button>

      <button class="text-action" onclick="showPinHelp()">
        PIN을 잊으셨나요?
      </button>
    `
  };
};

// 간편 로그인 등록: 고정 학번 제외, 전화번호와 PIN만 키패드 입력
V.quickRegisterForm = function () {
  requestAnimationFrame(() => {
    selectKeypadTarget('register-phone');
  });

  return {
    m: `
      <h2>간편 로그인 등록</h2>

      <div class="login-form card">
        <label>
          학생증에서 인식된 학번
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
            class="kiosk-number-input"
            data-keypad-label="전화번호 입력"
            inputmode="none"
            maxlength="13"
            value="010"
            readonly
            placeholder="010-1234-5678"
            onclick="selectKeypadTarget('register-phone')"
          >
        </label>

        <label>
          6자리 개인 PIN
          <input
            id="register-pin"
            class="kiosk-number-input"
            data-keypad-label="PIN 입력"
            type="password"
            inputmode="none"
            maxlength="6"
            readonly
            placeholder="••••••"
            onclick="selectKeypadTarget('register-pin')"
          >
        </label>

        <label>
          PIN 다시 입력
          <input
            id="register-pin-confirm"
            class="kiosk-number-input"
            data-keypad-label="PIN 다시 입력"
            type="password"
            inputmode="none"
            maxlength="6"
            readonly
            placeholder="••••••"
            onclick="selectKeypadTarget('register-pin-confirm')"
          >
        </label>

        <div class="err" id="register-error"></div>
      </div>

      ${kioskNumericKeypad()}

      <button onclick="submitQuickRegistration()">
        등록 완료
      </button>
    `
  };
};

// 이용 시작 전 화면: 예약 완료 표현 제거
V.confirm = function () {
  return {
    m: `
      <h2>이용 정보를 확인해 주세요</h2>

      ${info([
        ['좌석 번호', d.seat],
        ['사물함 번호', d.locker + '번'],
        ['총 이용 시간', fD(d.min)],
        ['이용 시작 시간', '이용 시작 버튼을 누른 시각'],
        ['이용 종료 예정 시간', '이용 시작 후 ' + fD(d.min)],
        ['전화번호', fmtPh(d.phone)]
      ])}

      <p class="start-information">
        아래 버튼을 누르면 좌석 이용이 시작됩니다.
      </p>

      <button onclick="startUse()">
        이용 시작하기
      </button>

      <div class="sms-rules-note">
        💬 이용 정보와 전체 이용 수칙 링크를 문자로 보내드려요.
      </div>
    `,
    nb: 1,
    nh: 1
  };
};

function removeLegacyStartButton(view) {
  if (!view?.m) return view;

  view.m = view.m.replace(
    /<button[^>]*onclick="startScreen\(\)"[^>]*>\s*처음 화면으로\s*<\/button>/g,
    ''
  );

  return view;
}

// 자동 복귀 카드가 있는 화면에서는 기존 처음 화면 버튼 제거
const fixedBaseActive = V.active;
V.active = function () {
  return removeLegacyStartButton(fixedBaseActive());
};

const fixedBaseExitDone = V.exitDone;
V.exitDone = function () {
  return removeLegacyStartButton(fixedBaseExitDone());
};

const fixedBaseWaitCancelDone = V.waitCancelDone;
V.waitCancelDone = function () {
  return removeLegacyStartButton(fixedBaseWaitCancelDone());
};

// 만석 화면 제목 수정
V.waitFull = function () {
  const queue = S.wait.length;

  return {
    m: `
      <h2>대기 등록 정보를 확인해 주세요</h2>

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

// 대기 완료 화면 간소화
V.waitDone = function () {
  const index = S.wait.findIndex(waiter => waiter.sid === sid);

  return {
    m: `
      <h2>대기 등록이 완료되었습니다</h2>

      ${info([
        ['현재 대기 순서', (index + 1) + '번째'],
        ['내 앞 대기 인원', index + '명'],
        ['예상 대기 시간', '약 ' + est(index) + '분']
      ])}

      <div class="message-sent-notice">
        <span>💬</span>

        <p>
          입력한 번호로 실시간 대기 현황 링크를
          전송했습니다.
        </p>
      </div>

      <p class="auto-return">
        10초 후 처음 화면으로 돌아갑니다.
      </p>
    `,
    nb: 1,
    nh: 1
  };
};

DICT.push(
  ['이용 정보를 확인해 주세요', 'Please check your usage information'],
  ['대기 등록 정보를 확인해 주세요', 'Please check your waitlist information'],
  ['입력한 번호로 실시간 대기 현황 링크를 전송했습니다.', 'A live waitlist link was sent to your phone.'],
  ['학생증에서 인식된 학번', 'Student ID read from your card']
);

render();
