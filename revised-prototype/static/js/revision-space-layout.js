
// REVISED_SPACE_LAYOUT_V2

const REVISED_SPACE_VERSION = 2;

const REVISED_SEATS = [
  'A-1', 'A-2', 'A-3', 'A-4',
  'B-1', 'B-2', 'B-3',
  'C-1', 'C-2', 'C-3',
  'D-1', 'D-2', 'D-3',
  'E-1', 'E-2',
  'F-1', 'F-2'
];

// 기존 20석 목록을 17석으로 변경
SEATS.splice(
  0,
  SEATS.length,
  ...REVISED_SEATS
);

// 사물함도 17개로 변경
LK.splice(
  0,
  LK.length,
  ...Array.from({ length: 17 }, (_, index) => index + 1)
);

revisedSeed = function () {
  const state = {
    seats: {},
    lockers: {},
    wait: [],
    profiles: {
      [QUICK_STUDENT_ID]: {
        pin: '000000',
        phone: '01012345678'
      }
    },
    revisionVersion: REVISION_VERSION,
    spaceVersion: REVISED_SPACE_VERSION
  };

  // 시연용 이용 중·10분 이하 좌석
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
};

// 기존 20석 데이터 초기화, 로그인 정보는 유지
if (S.spaceVersion !== REVISED_SPACE_VERSION) {
  const existingProfiles = S.profiles || {};

  S = revisedSeed();

  S.profiles = {
    ...S.profiles,
    ...existingProfiles
  };

  save();
}

seatMap = function (pick) {
  const tierRows = [
    ['A', ['A-1', 'A-2', 'A-3', 'A-4']],
    ['B', ['B-1', 'B-2', 'B-3']],
    ['C', ['C-1', 'C-2', 'C-3']],
    ['D', ['D-1', 'D-2', 'D-3']]
  ];

  const floorRows = [
    ['E', ['E-1', 'E-2']],
    ['F', ['F-1', 'F-2']]
  ];

  const tiers = tierRows.map(([name, ids]) => `
    <div class="tier-row">
      <span class="zone-name">${name}</span>

      <div
        class="tier-seats"
        style="grid-template-columns:repeat(${ids.length},1fr)"
      >
        ${ids.map(id => diagramSeat(id, pick)).join('')}
      </div>
    </div>
  `).join('');

  const floors = floorRows.map(([name, ids]) => `
    <div class="floor-row revised-floor-row">
      <span class="zone-name">${name}</span>

      <div
        class="floor-seats"
        style="grid-template-columns:repeat(2,1fr)"
      >
        ${ids.map(id => diagramSeat(id, pick)).join('')}
      </div>
    </div>
  `).join('');

  const reserved = Object.values(S.seats)
    .some(seat => seat.reserved);

  return `
    <div class="seat-diagram ${pick ? 'selectable' : 'readonly'}">
      <section class="tier-zone">
        <div class="diagram-zone-title">
          <span>▰</span>
          계단형 빈백 구역 · 13석
        </div>

        ${tiers}
      </section>

      <div class="diagram-aisle">
        이동 통로
      </div>

      <section class="floor-zone">
        <div class="diagram-zone-title">
          <span>▭</span>
          바닥 매트 구역 · 4석
        </div>

        ${floors}
      </section>
    </div>

    <div class="diagram-legend">
      <span>
        <i class="legend-free"></i>
        이용 가능
      </span>

      <span>
        <i class="legend-used"></i>
        이용 중
      </span>

      ${pick
        ? `
          <span>
            <i class="legend-selected"></i>
            선택
          </span>
        `
        : ''
      }

      <span>
        <i class="legend-warning"></i>
        10분 이하
      </span>
    </div>

    ${reserved
      ? `
        <div class="reserved-legend">
          <i></i>
          대기자 예약 · 15분간 이용 불가
        </div>
      `
      : ''
    }
  `;
};

const LOCKER_POSITIONS = {
  1:  'grid-column:1;grid-row:1;',
  2:  'grid-column:2;grid-row:1;',
  3:  'grid-column:3;grid-row:1;',
  4:  'grid-column:4;grid-row:1;',
  5:  'grid-column:5;grid-row:1;',

  6:  'grid-column:1;grid-row:2;',
  7:  'grid-column:2;grid-row:2 / 4;',
  8:  'grid-column:3;grid-row:2 / 4;',
  9:  'grid-column:4;grid-row:2 / 4;',
  10: 'grid-column:5;grid-row:2;',

  11: 'grid-column:1;grid-row:3;',
  12: 'grid-column:5;grid-row:3;',

  13: 'grid-column:1;grid-row:4;',
  14: 'grid-column:2;grid-row:4;',
  15: 'grid-column:3;grid-row:4;',
  16: 'grid-column:4;grid-row:4;',
  17: 'grid-column:5;grid-row:4;'
};

lockerMap = function () {
  return `
    <div class="physical-locker-map">
      ${LK.map(number => {
        const usedBy = S.lockers[number];
        const selected = d.locker === number;

        return `
          <button
            type="button"
            style="${LOCKER_POSITIONS[number]}"
            class="locker-cell ${
              usedBy
                ? 'used'
                : selected
                  ? 'selected'
                  : ''
            }"
            ${
              usedBy
                ? 'disabled'
                : `onclick="d.locker=${number};render()"`
            }
          >
            <b>${pad(number)}</b>

            <small>
              ${
                usedBy
                  ? '사용 중'
                  : selected
                    ? '선택됨'
                    : '비어 있음'
              }
            </small>
          </button>
        `;
      }).join('')}
    </div>

    <div class="diagram-legend locker-legend">
      <span>
        <i class="legend-free"></i>
        빈 사물함
      </span>

      <span>
        <i class="legend-used"></i>
        사용 중
      </span>

      <span>
        <i class="legend-selected"></i>
        선택
      </span>
    </div>
  `;
};

render();
