
// REVISED_IDENTITY_TIME_FIX_V3

// 기존 테스트 데이터의 학번을 통합 계정으로 이전
Object.values(S.seats).forEach(seat => {
  if (seat.sid === '2024001') {
    seat.sid = QUICK_STUDENT_ID;
  }

  if (seat.waitSid === '2024001') {
    seat.waitSid = QUICK_STUDENT_ID;
  }
});

S.wait.forEach(waiter => {
  if (waiter.sid === '2024001') {
    waiter.sid = QUICK_STUDENT_ID;
  }
});

save();

// 학생증·QR 인증도 간편 로그인과 동일한 학생 계정으로 처리
completeCardLogin = function () {
  const profile = S.profiles?.[QUICK_STUDENT_ID];

  revisedLogin(
    QUICK_STUDENT_ID,
    profile?.phone || null,
    d.method || 'nfc'
  );
};

// 기존 인증 함수가 호출되어도 같은 학번 사용
authOk = function () {
  sid = QUICK_STUDENT_ID;

  const profile = S.profiles?.[QUICK_STUDENT_ID];

  revisedSession = {
    sid: QUICK_STUDENT_ID,
    phone: profile?.phone || null,
    method: d.method || 'nfc'
  };

  home();
};

// 선택할 수 없는 시간 항목 관리
updateUnavailable = function () {
  const hourWheel = document.getElementById('wh');
  const minuteWheel = document.getElementById('wm');

  if (!hourWheel || !minuteWheel) return;

  const hour = Math.round(hourWheel.scrollTop / 56);

  const zeroMinute = minuteWheel.children[0];
  const fortyFiveMinute = minuteWheel.children[3];

  // 0시간일 때 00분 숨김
  if (zeroMinute) {
    zeroMinute.classList.toggle(
      'unavailable',
      hour === 0
    );
  }

  // 2시간일 때 45분 숨김
  if (fortyFiveMinute) {
    fortyFiveMinute.classList.toggle(
      'unavailable',
      hour === 2
    );
  }
};

// 숨겨진 시간은 클릭해도 선택되지 않도록 처리
wpick = function (wheelId, index) {
  const hourWheel = document.getElementById('wh');
  const wheel = document.getElementById(wheelId);

  if (!hourWheel || !wheel) return;

  const hour = Math.round(hourWheel.scrollTop / 56);

  if (
    wheelId === 'wm' &&
    (
      (hour === 0 && index === 0) ||
      (hour === 2 && index === 3)
    )
  ) {
    return;
  }

  wheel.scrollTo({
    top: index * 56,
    behavior: 'smooth'
  });
};

initWheel = function () {
  const hourWheel = document.getElementById('wh');
  const minuteWheel = document.getElementById('wm');

  if (!hourWheel || !minuteWheel) return;

  let currentMinutes = Math.max(15, Math.min(150, d.min));

  hourWheel.scrollTop =
    Math.floor(currentMinutes / 60) * 56;

  minuteWheel.scrollTop =
    ((currentMinutes % 60) / 15) * 56;

  updateUnavailable();

  let timer;

  const settleWheel = () => {
    updateUnavailable();
    clearTimeout(timer);

    timer = setTimeout(() => {
      let hour = Math.round(hourWheel.scrollTop / 56);
      let minuteIndex = Math.round(
        minuteWheel.scrollTop / 56
      );

      // 0시간 00분은 오류를 보여주지 않고 15분으로 이동
      if (hour === 0 && minuteIndex === 0) {
        minuteIndex = 1;

        minuteWheel.scrollTo({
          top: 56,
          behavior: 'smooth'
        });
      }

      // 2시간 45분은 2시간 30분으로 이동
      if (hour === 2 && minuteIndex === 3) {
        minuteIndex = 2;

        minuteWheel.scrollTo({
          top: 112,
          behavior: 'smooth'
        });
      }

      const selectedMinutes = Math.max(
        15,
        Math.min(
          150,
          hour * 60 + minuteIndex * 15
        )
      );

      d.min = selectedMinutes;
      d.timeChosen = true;

      const information = document.getElementById('tinfo');

      if (information) {
        information.innerHTML = tinfo();
      }

      updateUnavailable();
    }, 140);
  };

  hourWheel.addEventListener('scroll', settleWheel);
  minuteWheel.addEventListener('scroll', settleWheel);
};
