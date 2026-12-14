from pathlib import Path

js_path = Path("static/js/app.js")
css_path = Path("static/css/style.css")

js = js_path.read_text(encoding="utf-8")
css = css_path.read_text(encoding="utf-8")

marker = "// HMIB_PHONE_NOTICE"

if marker in js:
    raise RuntimeError("이미 전화번호 안내 문구가 적용되었습니다.")

updates = r'''
// HMIB_PHONE_NOTICE

const originalPhoneView = V.phone;

V.phone = function () {
  const view = originalPhoneView();

  const message = flow === 'wait'
    ? '실시간으로 업데이트되는 대기 현황 링크를 문자로 보내드려요.'
    : '좌석 이용 정보와 이용 종료 안내를 문자로 보내드려요.';

  view.m = view.m.replace(
    '</h2>',
    `
      </h2>

      <div class="phone-purpose">
        <span>💬</span>
        <p>${message}</p>
      </div>
    `
  );

  return view;
};

DICT.push(
  [
    '좌석 이용 정보와 이용 종료 안내를 문자로 보내드려요.',
    'We will text your seat information and usage-end reminder.'
  ],
  [
    '실시간으로 업데이트되는 대기 현황 링크를 문자로 보내드려요.',
    'We will text you a link with live waitlist updates.'
  ]
);
'''

render_position = js.rfind("render();")

if render_position == -1:
    raise RuntimeError("app.js 마지막의 render();를 찾지 못했습니다.")

js = js[:render_position] + updates + "\n" + js[render_position:]

css += """

/* HMIB_PHONE_NOTICE */

.phone-purpose {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px 15px;
  border: 1.5px solid #d5b9b2;
  border-radius: 15px;
  background: #fff1eb;
}

.phone-purpose span {
  flex: 0 0 auto;
  font-size: 1.35rem;
}

.phone-purpose p {
  color: #70443f;
  font-size: .92rem;
  font-weight: 700;
  line-height: 1.45;
  text-align: left;
}
"""

js_path.write_text(js, encoding="utf-8")
css_path.write_text(css, encoding="utf-8")

print("전화번호 입력 목적 안내 반영 완료")