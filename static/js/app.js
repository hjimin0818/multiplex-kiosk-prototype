const STORAGE_KEY = "swu-multiplex-kiosk-v5";

const SEAT_IDS = [
    "A-1", "A-2", "A-3", "A-4",
    "B-1", "B-2", "B-3",
    "C-1", "C-2", "C-3",
    "D-1", "D-2", "D-3",
    "F-1", "F-2", "F-3", "F-4",
    "F-5", "F-6", "F-7"
];

const LOCKER_IDS = [
    "L-1", "L-2", "L-3", "L-4", "L-5",
    "L-6", "L-7", "L-8", "L-9", "L-10",
    "L-11", "L-12", "L-13", "L-14", "L-15",
    "L-16", "L-17", "L-18", "L-19", "L-20"
];

const TEST_USER = {
    id: "2026****",
    name: "김슈니"
};

let state = loadState();
let session = createEmptySession();

let currentScreen = "home";
let navigationHistory = [];

let toastTimer = null;
let autoReturnTimer = null;


function createEmptySession() {
    return {
        mode: null,
        authMethod: null,
        user: null,

        selectedSeat: null,
        durationMinutes: 60,

        useLocker: null,
        selectedLocker: null,

        phone: "010",
        error: "",

        reservationId: null,
        checkoutModal: false,
        waitCancelModal: false
    };
}


function createInitialState() {
    const seats = {};
    const lockers = {};

    SEAT_IDS.forEach((seatId) => {
        seats[seatId] = null;
    });

    LOCKER_IDS.forEach((lockerId) => {
        lockers[lockerId] = null;
    });

    const now = Date.now();

    const examples = [
        ["A-4", 15, null],
        ["B-2", 30, "L-2"],
        ["C-1", 129, "L-5"],
        ["D-3", 44, null],
        ["F-2", 62, "L-8"]
    ];

    examples.forEach(
        ([seatId, remainingMinutes, lockerId], index) => {
            const reservation = {
                id: `demo-${index + 1}`,
                userId: `demo-user-${index + 1}`,
                userName: "이용자",
                phone: "01000000000",

                seatId,
                lockerId,

                durationMinutes: remainingMinutes + 20,
                status: "active",

                confirmedAt: now - 20 * 60 * 1000,
                startAt: now - 20 * 60 * 1000,
                endAt:
                    now + remainingMinutes * 60 * 1000,

                holdUntil: null,
                notified10: false,
                notified5: false
            };

            seats[seatId] = {
                ...reservation
            };

            if (lockerId) {
                lockers[lockerId] = {
                    ...reservation
                };
            }
        }
    );

    return {
        seats,
        lockers,
        queue: []
    };
}


function loadState() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (!saved) {
            const initial = createInitialState();
            localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
            return initial;
        }

        const parsed = JSON.parse(saved);

        if (!parsed.seats || !parsed.lockers || !parsed.queue) {
            throw new Error("저장 데이터 형식 오류");
        }

        return parsed;
    } catch (error) {
        const initial = createInitialState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
    }
}


function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}


function releaseReservation(reservationId) {
    let changed = false;

    SEAT_IDS.forEach((seatId) => {
        const reservation = state.seats[seatId];

        if (reservation && reservation.id === reservationId) {
            state.seats[seatId] = null;
            changed = true;
        }
    });

    LOCKER_IDS.forEach((lockerId) => {
        const reservation = state.lockers[lockerId];

        if (reservation && reservation.id === reservationId) {
            state.lockers[lockerId] = null;
            changed = true;
        }
    });

    if (changed) {
        saveState();
    }
}


function cleanupExpiredReservations() {
    const now = Date.now();
    const expiredIds = new Set();

    Object.values(state.seats).forEach((reservation) => {
        if (!reservation) {
            return;
        }

        const expiredHold =
            reservation.status === "reserved" &&
            reservation.holdUntil &&
            reservation.holdUntil <= now;

        const expiredUsage =
            reservation.status === "active" &&
            reservation.endAt &&
            reservation.endAt <= now;

        if (expiredHold || expiredUsage) {
            expiredIds.add(reservation.id);
        }
    });

    expiredIds.forEach((reservationId) => {
        releaseReservation(reservationId);
    });
}


function getAvailableSeats() {
    cleanupExpiredReservations();

    return SEAT_IDS.filter((seatId) => !state.seats[seatId]);
}


function getAvailableLockers() {
    cleanupExpiredReservations();

    return LOCKER_IDS.filter((lockerId) => !state.lockers[lockerId]);
}


function getUserReservation() {
    cleanupExpiredReservations();

    return Object.values(state.seats).find((reservation) => {
        return (
            reservation &&
            reservation.userId === TEST_USER.id &&
            ["reserved", "active"].includes(reservation.status)
        );
    }) || null;
}

function getUserActiveReservation() {
    return Object.values(state.seats).find((reservation) => {
        return (
            reservation &&
            reservation.userId === TEST_USER.id &&
            reservation.status === "active"
        );
    }) || null;
}


function getUserQueueEntry() {
    const index = state.queue.findIndex((entry) => {
        return entry.userId === TEST_USER.id;
    });

    if (index < 0) {
        return null;
    }

    return {
        ...state.queue[index],
        position: index + 1
    };
}

function findReservationById(reservationId) {
    return Object.values(state.seats).find((reservation) => {
        return reservation && reservation.id === reservationId;
    }) || null;
}


function calculateExpectedWait(queueOffset = state.queue.length) {
    const endTimes = Object.values(state.seats)
        .filter((reservation) => {
            return (
                reservation &&
                reservation.status === "active" &&
                reservation.endAt
            );
        })
        .map((reservation) => reservation.endAt)
        .sort((a, b) => a - b);

    if (endTimes.length === 0) {
        return 0;
    }

    const index = Math.min(queueOffset, endTimes.length - 1);

    return Math.max(
        1,
        Math.ceil((endTimes[index] - Date.now()) / 60000)
    );
}


function formatClock(timestamp) {
    if (!timestamp) {
        return "-";
    }

    return new Intl.DateTimeFormat("ko-KR", {
        hour: "numeric",
        minute: "2-digit"
    }).format(new Date(timestamp));
}


function formatDuration(totalMinutes) {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    if (hours === 0) {
        return `${minutes}분`;
    }

    if (minutes === 0) {
        return `${hours}시간`;
    }

    return `${hours}시간 ${minutes}분`;
}


function getRemainingMinutes(reservation) {
    if (!reservation || !reservation.endAt) {
        return 0;
    }

    return Math.max(
        0,
        Math.ceil((reservation.endAt - Date.now()) / 60000)
    );
}


function formatRemaining(reservation) {
    const total = getRemainingMinutes(reservation);
    const hours = Math.floor(total / 60);
    const minutes = total % 60;

    if (hours === 0) {
        return `${minutes}분 남음`;
    }

    return `${String(hours).padStart(2, "0")}시간 ${String(minutes).padStart(2, "0")}분 남음`;
}


function formatPhone(phone) {
    const digits = phone.replace(/\D/g, "").slice(0, 11);

    if (digits.length <= 3) {
        return digits;
    }

    if (digits.length <= 7) {
        return `${digits.slice(0, 3)}-${digits.slice(3)}`;
    }

    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
}


function maskPhone(phone) {
    if (phone.length !== 11) {
        return formatPhone(phone);
    }

    return `${phone.slice(0, 3)}-****-${phone.slice(7)}`;
}


function isValidPhone(phone) {
    return /^010\d{8}$/.test(phone);
}


function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}


function clearAutoReturn() {
    if (autoReturnTimer) {
        clearInterval(autoReturnTimer);
        autoReturnTimer = null;
    }
}


function startAutoReturn(seconds = 5) {
    clearAutoReturn();

    let remaining = seconds;

    const updateText = () => {
        const countdown = document.getElementById("auto-return-count");

        if (countdown) {
            countdown.textContent = remaining;
        }
    };

    updateText();

    autoReturnTimer = setInterval(() => {
        remaining -= 1;
        updateText();

        if (remaining <= 0) {
            clearAutoReturn();
            goHome();
        }
    }, 1000);
}


function autoReturnNotice() {
    return `
        <div class="remaining-box">
            <strong>
                <span id="auto-return-count">5</span>초 후
            </strong>
            <span>자동 로그아웃 후 첫 화면으로 돌아갑니다.</span>
        </div>
    `;
}


function navigate(screen) {
    clearAutoReturn();

    navigationHistory.push(currentScreen);
    currentScreen = screen;

    render();
}


function goBack() {
    clearAutoReturn();

    if (currentScreen === "reservation-review" && session.reservationId) {
        releaseReservation(session.reservationId);
        session.reservationId = null;
    }

    currentScreen = navigationHistory.pop() || "home";
    render();
}


function goHome() {
    clearAutoReturn();

    if (session.reservationId) {
        const reservation = findReservationById(session.reservationId);

        if (reservation && reservation.status === "reserved") {
            releaseReservation(session.reservationId);
        }
    }

    session = createEmptySession();
    currentScreen = "home";
    navigationHistory = [];

    render();
}


function page(title, content, options = {}) {
    const showBack = options.showBack !== false;
    const showHome = options.showHome !== false;

    return `
        <main class="kiosk">
            <header class="screen-header">
                ${
                    showBack
                        ? `
                            <button
                                class="header-button"
                                onclick="goBack()"
                                aria-label="뒤로 가기"
                            >
                                ←
                            </button>
                        `
                        : `<div class="header-placeholder"></div>`
                }

                <h1>${title}</h1>

                ${
                    showHome
                        ? `
                            <button
                                class="header-button"
                                onclick="goHome()"
                                aria-label="홈으로"
                            >
                                ⌂
                            </button>
                        `
                        : `<div class="header-placeholder"></div>`
                }
            </header>

            <section class="screen-body">
                ${content}
            </section>
        </main>
    `;
}


function render() {
    clearAutoReturn();
    cleanupExpiredReservations();

    const app = document.getElementById("app");

    const screens = {
        home: renderHome,
        "auth-method": renderAuthMethod,
        "auth-scan": renderAuthScan,

        "seat-select": renderSeatSelect,
        duration: renderDuration,
        locker: renderLocker,
        phone: renderPhone,
        precautions: renderPrecautions,
        "reservation-review": renderReservationReview,

        active: renderActive,
        "no-info": renderNoInfo,
        "duplicate-usage": renderDuplicateUsage,

        "wait-review": renderWaitReview,
        "wait-complete": renderWaitComplete,
        "wait-info": renderWaitInfo,
        "wait-cancel-complete": renderWaitCancelComplete,

        "checkout-info": renderCheckoutInfo,
        "checkout-complete": renderCheckoutComplete
    };

    const renderer = screens[currentScreen] || renderHome;

    app.innerHTML = renderer();

    const autoReturnScreens = [
        "active",
        "no-info",
        "duplicate-usage",
        "wait-info",
        "wait-complete",
        "wait-cancel-complete",
        "checkout-complete"
    ];

    const waitCancelPopupOpen =
        currentScreen === "wait-info" &&
        session.waitCancelModal;

    if (
        autoReturnScreens.includes(currentScreen) &&
        !waitCancelPopupOpen
    ) {
        startAutoReturn(5);
    }
}


function renderHome() {
    const availableCount = getAvailableSeats().length;
    const occupiedCount = SEAT_IDS.length - availableCount;
    const isFull = availableCount === 0;

    const waitMinutes =
        isFull || state.queue.length > 0
            ? calculateExpectedWait()
            : null;

    return `
        <main class="kiosk">
            <section class="home-hero">
                <p class="university">서울여자대학교 중앙도서관</p>

                <h1>
                    멀티플렉스존<br>
                    이용 키오스크
                </h1>

                <p>
                    좌석 등록·대기·퇴장 처리를 이용할 수 있습니다.
                </p>
            </section>

            <section class="home-content">
                ${
                    isFull
                        ? `
                            <div class="full-notice">
                                <strong>현재 모든 좌석이 이용 중입니다.</strong>
                                <span>
                                    예상 대기 시간을 확인하고
                                    대기를 등록할 수 있습니다.
                                </span>
                            </div>
                        `
                        : ""
                }

                <div class="stats">
                    <div class="stat-card">
                        이용 가능
                        <strong>${availableCount}석</strong>
                    </div>

                    <div class="stat-card">
                        이용 중
                        <strong>${occupiedCount}석</strong>
                    </div>

                    ${
                        waitMinutes !== null
                            ? `
                                <div class="stat-card">
                                    현재 대기
                                    <strong>${state.queue.length}명</strong>
                                </div>

                                <div class="stat-card">
                                    예상 대기
                                    <strong>약 ${waitMinutes}분</strong>
                                </div>
                            `
                            : ""
                    }
                </div>

                <div class="card">
                    <h2>실시간 좌석 현황</h2>
                    ${renderSeatMap(false)}
                </div>

                <div class="button-stack">
                    ${
                        isFull
                            ? `
                                <button
                                    class="primary-button"
                                    onclick="beginFlow('wait')"
                                >
                                    대기 등록하기
                                </button>
                            `
                            : `
                                <button
                                    class="primary-button"
                                    onclick="beginFlow('register')"
                                >
                                    이용 등록하기
                                </button>
                            `
                    }

                    <button
                        class="secondary-button"
                        onclick="beginFlow('checkout')"
                    >
                        퇴장 처리
                    </button>

                    <button
                        class="secondary-button"
                        onclick="beginFlow('info')"
                    >
                        내 정보 확인하기
                    </button>
                </div>
            </section>

            <button
                class="prototype-shortcut-fixed"
                onclick="${
                    isFull
                        ? "showNormalPrototype()"
                        : "makeAllSeatsFull()"
                }"
            >
                ${
                    isFull
                        ? "일반 화면 보기"
                        : "만석 화면 보기"
                }
            </button>
        </main>
    `;
}


function beginFlow(mode) {
    clearAutoReturn();

    session = createEmptySession();
    session.mode = mode;

    navigationHistory = ["home"];
    currentScreen = "auth-method";

    render();
}


function renderAuthMethod() {
    const flowName = {
        register: "이용 등록",
        wait: "대기 등록",
        checkout: "퇴장 처리",
        info: "내 정보 확인"
    }[session.mode];

    return page(
        "본인 인증",
        `
            <div class="card">
                <h2>${flowName}</h2>

                <p class="instruction">
                    본인 인증 방법을 선택해 주세요.
                </p>

                <div class="option-grid">
                    <button
                        class="option-button"
                        onclick="selectAuthMethod('card')"
                    >
                        <span class="option-icon">▣</span>
                        학생증 태그
                    </button>

                    <button
                        class="option-button"
                        onclick="selectAuthMethod('qr')"
                    >
                        <span class="option-icon">▦</span>
                        도서관 모바일<br>출입증 QR
                    </button>
                </div>
            </div>
        `
    );
}


function selectAuthMethod(method) {
    session.authMethod = method;
    navigate("auth-scan");
}


function renderAuthScan() {
    const isCard = session.authMethod === "card";

    return page(
        "본인 인증",
        `
            <div class="card">
                <h2>
                    ${
                        isCard
                            ? "학생증을 태그해 주세요"
                            : "QR 코드를 스캔해 주세요"
                    }
                </h2>

                <div class="authentication-visual">
                    <span class="large-icon">
                        ${isCard ? "▣" : "▦"}
                    </span>

                    ${
                        isCard
                            ? "학생증을 인식 장치에 가까이 대 주세요."
                            : "도서관 모바일 출입증 QR을 카메라에 보여 주세요."
                    }
                </div>

                <button
                    class="primary-button"
                    onclick="simulateAuthentication()"
                >
                    테스트 인증 성공
                </button>
            </div>
        `
    );
}


function simulateAuthentication() {
    session.user = TEST_USER;

    showToast("본인 인증이 완료되었습니다.");

    const activeReservation = getUserActiveReservation();
    const queueEntry = getUserQueueEntry();

    if (session.mode === "checkout") {
        navigate("checkout-info");
        return;
    }

    if (session.mode === "info") {
        if (activeReservation) {
            session.reservationId = activeReservation.id;
            navigate("active");
            return;
        }

        if (queueEntry) {
            navigate("wait-info");
            return;
        }

        navigate("no-info");
        return;
    }

    if (
        session.mode === "register" ||
        session.mode === "wait"
    ) {
        if (activeReservation) {
            session.reservationId = activeReservation.id;
            navigate("duplicate-usage");
            return;
        }
    }

    if (session.mode === "wait" && queueEntry) {
        navigate("wait-info");
        return;
    }

    if (
        session.mode === "wait" ||
        getAvailableSeats().length === 0
    ) {
        session.mode = "wait";
        navigate("phone");
        return;
    }

    navigate("seat-select");
}


function renderSeatMap(selectable) {
    const tierRows = [
        {
            label: "A",
            seats: ["A-1", "A-2", "A-3", "A-4"]
        },
        {
            label: "B",
            seats: ["B-1", "B-2", "B-3"]
        },
        {
            label: "C",
            seats: ["C-1", "C-2", "C-3"]
        },
        {
            label: "D",
            seats: ["D-1", "D-2", "D-3"]
        }
    ];

    const floorRows = [
        ["F-1", "F-2", "F-3"],
        ["F-4", "F-5"],
        ["F-6", "F-7"]
    ];

    return `
        <div class="seat-map">
            <section class="seat-zone tier-zone">
                <h3 class="seat-zone-title">
                    계단식 휴식 구역
                    <span>13석</span>
                </h3>

                <div class="tier-list">
                    ${tierRows.map((row) => `
                        <div class="tier-row">
                            <div class="tier-label">
                                ${row.label}
                            </div>

                            <div
                                class="
                                    tier-seat-grid
                                    ${
                                        row.seats.length === 4
                                            ? "four-seats"
                                            : "three-seats"
                                    }
                                "
                            >
                                ${row.seats.map((seatId) => {
                                    return renderSeat(
                                        seatId,
                                        selectable
                                    );
                                }).join("")}
                            </div>
                        </div>
                    `).join("")}
                </div>
            </section>

            <section class="seat-zone floor-zone">
                <h3 class="seat-zone-title">
                    바닥 휴식 구역
                    <span>7석</span>
                </h3>

                ${floorRows.map((row) => `
                    <div
                        class="
                            floor-seat-row
                            ${
                                row.length === 3
                                    ? "three-seats"
                                    : "two-seats"
                            }
                        "
                    >
                        ${row.map((seatId) => {
                            return renderSeat(
                                seatId,
                                selectable
                            );
                        }).join("")}
                    </div>
                `).join("")}
            </section>
        </div>

        <div class="legend">
            <span class="legend-item">
                <span class="legend-dot available"></span>
                이용 가능
            </span>

            <span class="legend-item">
                <span class="legend-dot occupied"></span>
                이용 중
            </span>

            <span class="legend-item">
                <span class="legend-dot selected"></span>
                선택한 자리
            </span>
        </div>
    `;
}


function renderSeat(seatId, selectable) {
    const reservation = state.seats[seatId];
    const selected = session.selectedSeat === seatId;

    let className = "available";
    let status = "이용 가능";
    let disabled = "";

    if (reservation) {
        const remaining = getRemainingMinutes(reservation);

        className = remaining <= 10 ? "warning" : "occupied";
        status = formatRemaining(reservation);
        disabled = "disabled";
    }

    if (selected) {
        className = "selected";
        status = "선택됨";
    }

    const clickAction =
        selectable && !reservation
            ? `onclick="selectSeat('${seatId}')"`
            : "";

    return `
        <button
            class="seat ${className}"
            ${disabled}
            ${clickAction}
        >
            <span class="seat-id">${seatId}</span>
            <span class="seat-status">${status}</span>
        </button>
    `;
}


function renderSeatSelect() {
    return page(
        "좌석을 선택해 주세요",
        `
            <div class="card">
                ${renderSeatMap(true)}

                <div class="selection-summary">
                    ${
                        session.selectedSeat
                            ? `선택한 자리 ${session.selectedSeat}`
                            : "빈 좌석을 선택해 주세요."
                    }
                </div>

                <div class="button-stack">
                    <button
                        class="primary-button"
                        onclick="continueFromSeat()"
                        ${session.selectedSeat ? "" : "disabled"}
                    >
                        다음으로
                    </button>
                </div>
            </div>
        `
    );
}


function selectSeat(seatId) {
    if (state.seats[seatId]) {
        showToast("이미 이용 중인 좌석입니다.");
        return;
    }

    session.selectedSeat = seatId;
    render();
}


function continueFromSeat() {
    if (!session.selectedSeat) {
        return;
    }

    if (state.seats[session.selectedSeat]) {
        session.selectedSeat = null;
        showToast("다른 사용자가 먼저 선택했습니다.");
        render();
        return;
    }

    navigate("duration");
}


function renderDuration() {
    const selectedHours = Math.floor(session.durationMinutes / 60);
    const selectedMinutes = session.durationMinutes % 60;

    const expectedEnd =
        Date.now() + session.durationMinutes * 60 * 1000;

    const minuteOptions = [0, 15, 30, 45];

    return page(
        "이용 시간을 선택해 주세요",
        `
            <div class="card">
                <p class="instruction">
                    15분 단위로 이용 시간을 선택할 수 있습니다.
                </p>

                <p class="duration-limit-note">
                    ※ 1회 최대 이용 시간은 2시간 30분입니다.
                </p>

                <div class="wheel-area">
                    <div class="wheel-column">
                        <label for="hours">시간</label>

                        <select
                            id="hours"
                            size="3"
                            onchange="updateDuration()"
                        >
                            ${[0, 1, 2].map((hour) => `
                                <option
                                    value="${hour}"
                                    ${hour === selectedHours ? "selected" : ""}
                                >
                                    ${hour}
                                </option>
                            `).join("")}
                        </select>
                    </div>

                    <div class="wheel-column">
                        <label for="minutes">분</label>

                        <select
                            id="minutes"
                            size="4"
                            onchange="updateDuration()"
                        >
                            ${minuteOptions.map((minute) => {
                                const disabled =
                                    selectedHours === 2 &&
                                    minute > 30;

                                return `
                                    <option
                                        value="${minute}"
                                        ${minute === selectedMinutes ? "selected" : ""}
                                        ${disabled ? "disabled" : ""}
                                    >
                                        ${String(minute).padStart(2, "0")}
                                        ${disabled ? " · 선택 불가" : ""}
                                    </option>
                                `;
                            }).join("")}
                        </select>
                    </div>
                </div>

                ${
                    selectedHours === 2
                        ? `
                            <p class="disabled-time-message">
                                2시간 선택 시 30분까지만 추가할 수 있습니다.
                            </p>
                        `
                        : ""
                }

                <div class="time-preview">
                    선택한 이용 시간
                    <strong>${formatDuration(session.durationMinutes)}</strong>

                    <br>

                    종료 예정
                    <strong>${formatClock(expectedEnd)}</strong>
                </div>

                <div class="button-stack">
                    <button
                        class="primary-button"
                        onclick="navigate('locker')"
                    >
                        다음으로
                    </button>
                </div>
            </div>
        `
    );
}


function updateDuration() {
    const hours = Number(
        document.getElementById("hours").value
    );

    let minutes = Number(
        document.getElementById("minutes").value
    );

    if (hours === 2 && minutes > 30) {
        minutes = 30;
    }

    let total = hours * 60 + minutes;

    if (total === 0) {
        total = 15;
    }

    if (total > 150) {
        total = 150;
    }

    session.durationMinutes = total;
    render();
}


function renderLocker() {
    const availableLockers = getAvailableLockers();

    return page(
        "사물함 이용",
        `
            <div class="card">
                <p class="instruction">
                    좌석 이용 시간 동안 사물함을 함께 이용할 수 있습니다.
                </p>

                <div class="two-buttons">
                    <button
                        class="option-button ${session.useLocker === true ? "selected" : ""}"
                        onclick="setLockerUse(true)"
                    >
                        사물함 이용하기
                    </button>

                    <button
                        class="option-button ${session.useLocker === false ? "selected" : ""}"
                        onclick="setLockerUse(false)"
                    >
                        이용하지 않기
                    </button>
                </div>

                ${
                    session.useLocker === true
                        ? `
                            <h3 style="margin-top: 26px;">
                                사물함을 선택해 주세요
                            </h3>

                            <div class="locker-map">
                                <div class="seat-row">
                                    ${LOCKER_IDS.map((lockerId) => {
                                        return renderLockerButton(lockerId);
                                    }).join("")}
                                </div>
                            </div>

                            <div class="selection-summary">
                                ${
                                    session.selectedLocker
                                        ? `선택한 사물함 ${session.selectedLocker}`
                                        : `이용 가능 ${availableLockers.length}개`
                                }
                            </div>
                        `
                        : ""
                }

                <div class="button-stack">
                    <button
                        class="primary-button"
                        onclick="continueFromLocker()"
                        ${
                            session.useLocker === null ||
                            (
                                session.useLocker === true &&
                                !session.selectedLocker
                            )
                                ? "disabled"
                                : ""
                        }
                    >
                        다음으로
                    </button>
                </div>
            </div>
        `
    );
}


function renderLockerButton(lockerId) {
    const reservation = state.lockers[lockerId];
    const selected = session.selectedLocker === lockerId;

    let className = "available";
    let status = "이용 가능";
    let disabled = "";

    if (reservation) {
        const remaining = getRemainingMinutes(reservation);

        className = remaining <= 10 ? "warning" : "occupied";
        status = formatRemaining(reservation);
        disabled = "disabled";
    }

    if (selected) {
        className = "selected";
        status = "선택됨";
    }

    return `
        <button
            class="locker ${className}"
            ${disabled}
            ${
                !reservation
                    ? `onclick="selectLocker('${lockerId}')"`
                    : ""
            }
        >
            <span class="locker-id">${lockerId}</span>
            <span class="locker-status">${status}</span>
        </button>
    `;
}


function setLockerUse(useLocker) {
    session.useLocker = useLocker;

    if (!useLocker) {
        session.selectedLocker = null;
    }

    render();
}


function selectLocker(lockerId) {
    if (state.lockers[lockerId]) {
        showToast("이미 이용 중인 사물함입니다.");
        return;
    }

    session.selectedLocker = lockerId;
    render();
}


function continueFromLocker() {
    if (session.useLocker === null) {
        return;
    }

    if (session.useLocker && !session.selectedLocker) {
        return;
    }

    navigate("phone");
}


function renderPhone() {
    const isWaiting = session.mode === "wait";

    return page(
        "전화번호 입력",
        `
            <div class="card">
                <p class="instruction">
                    ${
                        isWaiting
                            ? "대기 현황 링크를 받을 전화번호를 입력해 주세요."
                            : "종료 안내 문자를 받을 전화번호를 입력해 주세요."
                    }
                </p>

                <div class="phone-display">
                    ${formatPhone(session.phone)}
                </div>

                <p class="instruction" style="margin-top: 14px;">
                    전화번호 8자리를 입력해 주세요.
                </p>

                <div class="keypad">
                    ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => `
                        <button onclick="phoneDigit('${digit}')">
                            ${digit}
                        </button>
                    `).join("")}

                    <button onclick="clearPhone()">전체 삭제</button>
                    <button onclick="phoneDigit('0')">0</button>
                    <button onclick="deletePhoneDigit()">⌫</button>
                </div>

                ${
                    session.error
                        ? `<div class="error-message">${session.error}</div>`
                        : ""
                }

                <div class="button-stack">
                    <button
                        class="primary-button"
                        onclick="continueFromPhone()"
                    >
                        다음으로
                    </button>
                </div>
            </div>
        `
    );
}


function phoneDigit(digit) {
    if (session.phone.length >= 11) {
        return;
    }

    session.phone += digit;
    session.error = "";
    render();
}


function deletePhoneDigit() {
    if (session.phone.length <= 3) {
        return;
    }

    session.phone = session.phone.slice(0, -1);
    session.error = "";
    render();
}


function clearPhone() {
    session.phone = "010";
    session.error = "";
    render();
}


function continueFromPhone() {
    if (!isValidPhone(session.phone)) {
        session.error =
            "010 뒤의 8자리 전화번호를 모두 입력해 주세요.";
        render();
        return;
    }

    if (session.mode === "wait") {
        navigate("wait-review");
        return;
    }

    navigate("precautions");
}


function renderPrecautions() {
    return page(
        "이용 주의사항",
        `
            <div class="card">
                <h2>예약 전 반드시 확인해 주세요</h2>

                <ul class="notice-list">
                    <li>
                        좌석은 예약한 시간 동안만 이용할 수 있습니다.
                    </li>

                    <li>
                        이용 종료 10분 전부터 좌석과 개인 물품을
                        정리하고 퇴실을 준비해 주세요.
                    </li>

                    <li>
                        사물함을 이용한 경우 퇴장 전에 개인 물품을
                        모두 챙기고 사물함을 비워 주세요.
                    </li>

                    <li>
                        소음이 발생할 수 있는 비닐봉지와 통행을 방해하는
                        부피가 큰 짐은 가급적 사물함에 보관해 주세요.
                    </li>

                    <li>
                        모든 이용자가 편안하게 휴식할 수 있도록
                        대화를 자제하고 조용하고 차분한 분위기를 유지해 주세요.
                    </li>

                    <li>
                        다른 이용자를 위해 시설과 물품을
                        깨끗하게 사용해 주세요.
                    </li>

                    <li>
                        이용 시간 변경이 필요한 경우
                        키오스크 안내를 따라 주세요.
                    </li>
                </ul>

                <div class="two-buttons">
                    <button
                        class="secondary-button"
                        onclick="goBack()"
                    >
                        취소
                    </button>

                    <button
                        class="primary-button"
                        onclick="confirmReservation()"
                    >
                        확인 및 예약 확정
                    </button>
                </div>
            </div>
        `
    );
}


function confirmReservation() {
    const activeReservation = getUserActiveReservation();

    if (activeReservation) {
        session.reservationId = activeReservation.id;
        currentScreen = "duplicate-usage";
        navigationHistory = [];

        render();
        return;
    }

    if (state.seats[session.selectedSeat]) {
        showToast("선택한 좌석이 더 이상 비어 있지 않습니다.");

        currentScreen = "seat-select";
        navigationHistory = ["home"];

        render();
        return;
    }

    if (
        session.selectedLocker &&
        state.lockers[session.selectedLocker]
    ) {
        showToast("선택한 사물함이 더 이상 비어 있지 않습니다.");

        currentScreen = "locker";
        navigationHistory = [
            "home",
            "seat-select",
            "duration"
        ];

        render();
        return;
    }

    const reservationId = `reservation-${Date.now()}`;

    const reservation = {
        id: reservationId,

        userId: session.user.id,
        userName: session.user.name,
        phone: session.phone,

        seatId: session.selectedSeat,
        lockerId: session.selectedLocker,

        durationMinutes: session.durationMinutes,
        status: "reserved",

        confirmedAt: Date.now(),
        startAt: null,
        endAt: null,

        holdUntil: Date.now() + 5 * 60 * 1000,

        notified10: false,
        notified5: false
    };

    state.seats[session.selectedSeat] = {
        ...reservation
    };

    if (session.selectedLocker) {
        state.lockers[session.selectedLocker] = {
            ...reservation
        };
    }

    saveState();

    session.reservationId = reservationId;

    navigate("reservation-review");
}


function infoRow(label, value) {
    return `
        <div class="info-row">
            <span class="label">${label}</span>
            <span class="value">${value}</span>
        </div>
    `;
}


function renderReservationReview() {
    const reservation = findReservationById(session.reservationId);

    if (!reservation) {
        return page(
            "예약 정보",
            `
                <div class="card">
                    <p class="instruction">
                        예약 정보가 만료되었습니다.
                    </p>

                    <button
                        class="primary-button"
                        onclick="goHome()"
                    >
                        처음으로
                    </button>
                </div>
            `
        );
    }

    const expectedEnd =
        Date.now() + reservation.durationMinutes * 60 * 1000;

    return page(
        "예약 정보 확인",
        `
            <div class="card">
                <div class="info-table">
                    ${infoRow("이용자", reservation.userName)}
                    ${infoRow("좌석", reservation.seatId)}
                    ${infoRow(
                        "사물함",
                        reservation.lockerId || "이용하지 않음"
                    )}
                    ${infoRow(
                        "총 이용 시간",
                        formatDuration(reservation.durationMinutes)
                    )}
                    ${infoRow(
                        "이용 시작 시간",
                        "이용 시작 버튼을 누른 시점"
                    )}
                    ${infoRow(
                        "종료 예정 시간",
                        formatClock(expectedEnd)
                    )}
                    ${infoRow(
                        "전화번호",
                        maskPhone(reservation.phone)
                    )}
                </div>

                <div class="button-stack">
                    <button
                        class="primary-button"
                        onclick="startUsage()"
                    >
                        이용 시작하기
                    </button>
                </div>
            </div>
        `
    );
}


function startUsage() {
    const reservation = findReservationById(
        session.reservationId
    );

    if (!reservation) {
        showToast("예약 정보가 만료되었습니다.");
        goHome();
        return;
    }

    reservation.status = "active";
    reservation.startAt = Date.now();
    reservation.endAt =
        Date.now() +
        reservation.durationMinutes * 60 * 1000;

    reservation.holdUntil = null;

    state.seats[reservation.seatId] = {
        ...reservation
    };

    if (reservation.lockerId) {
        state.lockers[reservation.lockerId] = {
            ...reservation
        };
    }

    state.queue = state.queue.filter((entry) => {
        return entry.userId !== reservation.userId;
    });

    saveState();

    currentScreen = "active";
    navigationHistory = [];

    render();
}


function renderActive() {
    const reservation =
        findReservationById(session.reservationId) ||
        getUserReservation();

    if (!reservation || reservation.status !== "active") {
        return page(
            "현재 이용 정보",
            `
                <div class="card completion">
                    <h2>현재 이용 중인 정보가 없습니다.</h2>

                    ${autoReturnNotice()}
                </div>
            `,
            {
                showBack: false
            }
        );
    }

    checkUsageNotifications(reservation);

    const remaining = getRemainingMinutes(reservation);

    return page(
        "현재 이용 정보",
        `
            <div class="card">
                <div class="info-table">
                    ${infoRow("이용자", reservation.userName)}
                    ${infoRow("학번", reservation.userId)}
                    ${infoRow("좌석", reservation.seatId)}
                    ${infoRow(
                        "사물함",
                        reservation.lockerId || "이용하지 않음"
                    )}
                    ${infoRow(
                        "이용 시작",
                        formatClock(reservation.startAt)
                    )}
                    ${infoRow(
                        "종료 예정",
                        formatClock(reservation.endAt)
                    )}
                    ${infoRow(
                        "남은 시간",
                        formatRemaining(reservation)
                    )}
                </div>

                ${
                    remaining <= 10
                        ? `
                            <div class="warning-box">
                                이용 종료가 가까워졌습니다.<br>
                                좌석과 개인 물품을 정리해 주세요.
                            </div>
                        `
                        : ""
                }

                ${autoReturnNotice()}
            </div>
        `,
        {
            showBack: false
        }
    );
}


function renderNoInfo() {
    return page(
        "내 정보 확인",
        `
            <div class="card completion">
                <div class="completion-icon">!</div>

                <h2>현재 이용 중인 정보가 없습니다.</h2>

                <p>
                    등록된 좌석 또는 사물함 이용 정보가 없습니다.
                </p>

                ${autoReturnNotice()}
            </div>
        `,
        {
            showBack: false
        }
    );
}

function renderDuplicateUsage() {
    const reservation =
        getUserActiveReservation() ||
        findReservationById(session.reservationId);

    if (!reservation) {
        return page(
            "중복 이용 안내",
            `
                <div class="card completion">
                    <h2>현재 이용 정보를 확인할 수 없습니다.</h2>

                    ${autoReturnNotice()}
                </div>
            `,
            {
                showBack: false
            }
        );
    }

    return page(
        "중복 이용 안내",
        `
            <div class="card completion">
                <div class="completion-icon">!</div>

                <h2>이미 이용 중인 좌석이 있습니다.</h2>

                <p>
                    멀티플렉스존은 한 사람당 한 자리만
                    이용할 수 있습니다.
                </p>

                <div class="info-table">
                    ${infoRow("현재 좌석", reservation.seatId)}

                    ${infoRow(
                        "사물함",
                        reservation.lockerId || "이용하지 않음"
                    )}

                    ${infoRow(
                        "종료 예정",
                        formatClock(reservation.endAt)
                    )}

                    ${infoRow(
                        "남은 시간",
                        formatRemaining(reservation)
                    )}
                </div>

                <p>
                    기존 이용을 종료한 후 다시 등록해 주세요.
                </p>

                ${autoReturnNotice()}
            </div>
        `,
        {
            showBack: false
        }
    );
}

function checkUsageNotifications(reservation) {
    const remaining = getRemainingMinutes(reservation);
    let changed = false;

    if (remaining <= 10 && !reservation.notified10) {
        reservation.notified10 = true;
        changed = true;
        showToast("이용 종료 10분 전입니다.");
    }

    if (remaining <= 5 && !reservation.notified5) {
        reservation.notified5 = true;
        changed = true;
        showToast("이용 종료 5분 전입니다. 퇴장을 준비해 주세요.");
    }

    if (changed) {
        state.seats[reservation.seatId] = { ...reservation };

        if (reservation.lockerId) {
            state.lockers[reservation.lockerId] = { ...reservation };
        }

        saveState();
    }
}


function renderWaitReview() {
    const position = state.queue.length + 1;
    const expectedWait = calculateExpectedWait(state.queue.length);

    return page(
        "대기 정보 확인",
        `
            <div class="card">
                <div class="info-table">
                    ${infoRow("현재 대기 순서", `${position}번째`)}
                    ${infoRow(
                        "예상 대기 시간",
                        `약 ${expectedWait}분`
                    )}
                    ${infoRow(
                        "전화번호",
                        maskPhone(session.phone)
                    )}
                </div>

                <div class="button-stack">
                    <button
                        class="primary-button"
                        onclick="submitWaitRegistration()"
                    >
                        대기 등록하기
                    </button>
                </div>
            </div>
        `
    );
}


function submitWaitRegistration() {
    let queueEntry = state.queue.find((entry) => {
        return entry.userId === TEST_USER.id;
    });

    if (!queueEntry) {
        queueEntry = {
            id: `queue-${Date.now()}`,
            userId: TEST_USER.id,
            userName: TEST_USER.name,
            phone: session.phone,
            createdAt: Date.now()
        };

        state.queue.push(queueEntry);
    } else {
        queueEntry.phone = session.phone;
    }

    saveState();

    currentScreen = "wait-complete";
    navigationHistory = ["home"];

    render();
}


function renderWaitComplete() {
    const index = state.queue.findIndex((entry) => {
        return entry.userId === TEST_USER.id;
    });

    const position =
        index >= 0
            ? index + 1
            : state.queue.length + 1;

    const expectedWait = calculateExpectedWait(
        Math.max(0, position - 1)
    );

    return page(
        "대기 등록 완료",
        `
            <div class="card completion">
                <div class="completion-icon">✓</div>

                <h2>대기 등록이 완료되었습니다.</h2>

                <div class="info-table">
                    ${infoRow(
                        "현재 대기 순서",
                        `${position}번째`
                    )}

                    ${infoRow(
                        "예상 대기 시간",
                        `약 ${expectedWait}분`
                    )}

                    ${infoRow(
                        "연락처",
                        maskPhone(session.phone)
                    )}
                </div>

                <p>
                    입력한 전화번호로 실시간 대기 현황을
                    확인할 수 있는 링크를 발송했습니다.
                </p>

                ${autoReturnNotice()}
            </div>
        `,
        {
            showBack: false
        }
    );
}

function renderWaitInfo() {
    const queueEntry = getUserQueueEntry();

    if (!queueEntry) {
        return page(
            "현재 대기 정보",
            `
                <div class="card completion">
                    <h2>현재 등록된 대기 정보가 없습니다.</h2>

                    ${autoReturnNotice()}
                </div>
            `,
            {
                showBack: false
            }
        );
    }

    const expectedWait = calculateExpectedWait(
        queueEntry.position - 1
    );

    return page(
        "현재 대기 정보",
        `
            <div class="card">
                <div class="info-table">
                    ${infoRow("이용자", queueEntry.userName)}

                    ${infoRow(
                        "대기 등록 시각",
                        formatClock(queueEntry.createdAt)
                    )}

                    ${infoRow(
                        "현재 대기 순서",
                        `${queueEntry.position}번째`
                    )}

                    ${infoRow(
                        "전체 대기 인원",
                        `${state.queue.length}명`
                    )}

                    ${infoRow(
                        "예상 대기 시간",
                        `약 ${expectedWait}분`
                    )}

                    ${infoRow(
                        "전화번호",
                        maskPhone(queueEntry.phone)
                    )}
                </div>

                <div style="text-align: center; margin-top: 22px;">
                    <button
                        class="danger-button"
                        style="
                            width: auto;
                            min-height: 50px;
                            padding: 11px 26px;
                            font-size: 18px;
                        "
                        onclick="openWaitCancelModal()"
                    >
                        대기 취소
                    </button>
                </div>

                ${autoReturnNotice()}
            </div>

            ${
                session.waitCancelModal
                    ? renderWaitCancelModal()
                    : ""
            }
        `,
        {
            showBack: false
        }
    );
}


function openWaitCancelModal() {
    clearAutoReturn();

    session.waitCancelModal = true;
    render();
}


function closeWaitCancelModal() {
    session.waitCancelModal = false;
    render();
}


function renderWaitCancelModal() {
    return `
        <div class="modal-backdrop">
            <div class="modal">
                <h2>대기를 취소하시겠습니까?</h2>

                <p>
                    취소하면 현재 대기 순서가 사라지며
                    되돌릴 수 없습니다.
                </p>

                <div class="two-buttons">
                    <button
                        class="secondary-button"
                        onclick="closeWaitCancelModal()"
                    >
                        아니요
                    </button>

                    <button
                        class="danger-button"
                        onclick="confirmWaitCancellation()"
                    >
                        네, 대기 취소할게요
                    </button>
                </div>
            </div>
        </div>
    `;
}


function confirmWaitCancellation() {
    state.queue = state.queue.filter((entry) => {
        return entry.userId !== TEST_USER.id;
    });

    saveState();

    session.waitCancelModal = false;

    currentScreen = "wait-cancel-complete";
    navigationHistory = [];

    render();
}


function renderWaitCancelComplete() {
    return page(
        "대기 취소 완료",
        `
            <div class="card completion">
                <div class="completion-icon">✓</div>

                <h2>대기가 취소되었습니다.</h2>

                <p>
                    대기 명단에서 삭제되었습니다.
                </p>

                ${autoReturnNotice()}
            </div>
        `,
        {
            showBack: false
        }
    );
}

function renderCheckoutInfo() {
    const reservation = getUserReservation();

    if (!reservation || reservation.status !== "active") {
        return page(
            "퇴장 처리",
            `
                <div class="card completion">
                    <h2>현재 이용 중인 좌석이 없습니다.</h2>

                    <button
                        class="primary-button"
                        onclick="goHome()"
                    >
                        홈으로
                    </button>
                </div>
            `
        );
    }

    session.reservationId = reservation.id;

    return page(
        "퇴장 처리",
        `
            <div class="card">
                <h2>현재 이용 정보</h2>

                <div class="info-table">
                    ${infoRow("이용자", reservation.userName)}
                    ${infoRow("학번", reservation.userId)}
                    ${infoRow("좌석", reservation.seatId)}
                    ${infoRow(
                        "사물함",
                        reservation.lockerId || "이용하지 않음"
                    )}
                    ${infoRow(
                        "종료 예정",
                        formatClock(reservation.endAt)
                    )}
                    ${infoRow(
                        "남은 시간",
                        formatRemaining(reservation)
                    )}
                </div>

                ${
                    reservation.lockerId
                        ? `
                            <div class="warning-box">
                                퇴장 전에 ${reservation.lockerId} 사물함의
                                개인 물품을 모두 챙겨 주세요.
                            </div>
                        `
                        : ""
                }

                <div style="text-align: center; margin-top: 22px;">
                    <button
                        class="danger-button"
                        style="
                            width: auto;
                            min-height: 50px;
                            padding: 11px 26px;
                            font-size: 18px;
                        "
                        onclick="openCheckoutModal()"
                    >
                        퇴장 처리하기
                    </button>
                </div>
            </div>

            ${
                session.checkoutModal
                    ? renderCheckoutModal(reservation)
                    : ""
            }
        `
    );
}


function openCheckoutModal() {
    session.checkoutModal = true;
    render();
}


function closeCheckoutModal() {
    session.checkoutModal = false;
    render();
}


function renderCheckoutModal(reservation) {
    return `
        <div class="modal-backdrop">
            <div class="modal">
                <h2>정말 퇴장하시겠습니까?</h2>

                <p>
                    퇴장 처리 후에는 좌석 ${reservation.seatId}와
                    ${
                        reservation.lockerId
                            ? `사물함 ${reservation.lockerId}`
                            : "연결된 이용 정보"
                    }가 이용 가능한 상태로 변경됩니다.
                </p>

                <div class="two-buttons">
                    <button
                        class="secondary-button"
                        onclick="closeCheckoutModal()"
                    >
                        아니요
                    </button>

                    <button
                        class="danger-button"
                        onclick="confirmCheckout()"
                    >
                        네, 퇴장할게요
                    </button>
                </div>
            </div>
        </div>
    `;
}


function confirmCheckout() {
    if (session.reservationId) {
        releaseReservation(session.reservationId);
    }

    session.checkoutModal = false;

    currentScreen = "checkout-complete";
    navigationHistory = [];

    render();
}


function renderCheckoutComplete() {
    return page(
        "퇴장 완료",
        `
            <div class="card completion">
                <div class="completion-icon">✓</div>

                <h2>퇴장 처리가 완료되었습니다.</h2>

                <p>
                    좌석과 사물함이 다시 이용 가능한 상태로 변경되었습니다.
                </p>

                ${autoReturnNotice()}
            </div>
        `,
        {
            showBack: false
        }
    );
}

function showNormalPrototype() {
    clearAutoReturn();

    state = createInitialState();
    state.queue = [];

    saveState();

    session = createEmptySession();
    currentScreen = "home";
    navigationHistory = [];

    render();

    showToast("일반 이용 화면으로 변경했습니다.");
}

function makeAllSeatsFull() {
    const now = Date.now();

    SEAT_IDS.forEach((seatId, index) => {
        if (state.seats[seatId]) {
            return;
        }

        const remainingMinutes = 15 + (index % 8) * 15;

        state.seats[seatId] = {
            id: `full-demo-${seatId}-${Date.now()}`,
            userId: `full-demo-user-${seatId}`,
            userName: "이용자",
            phone: "01000000000",

            seatId,
            lockerId: null,

            durationMinutes: remainingMinutes,
            status: "active",

            confirmedAt: now,
            startAt: now,
            endAt: now + remainingMinutes * 60 * 1000,

            holdUntil: null,
            notified10: false,
            notified5: false
        };
    });

    saveState();
    render();

    showToast("모든 좌석을 만석 상태로 변경했습니다.");
}


function resetPrototype() {
    const shouldReset = window.confirm(
        "모든 테스트 데이터를 초기 상태로 되돌릴까요?"
    );

    if (!shouldReset) {
        return;
    }

    clearAutoReturn();

    state = createInitialState();
    saveState();

    session = createEmptySession();
    navigationHistory = [];
    currentScreen = "home";

    render();

    showToast("테스트 데이터가 초기화되었습니다.");
}


setInterval(() => {
    cleanupExpiredReservations();

    const liveScreens = [
        "home",
        "seat-select",
        "locker",
        "wait-review",
        "wait-complete",
        "checkout-info"
    ];

    if (liveScreens.includes(currentScreen)) {
        render();
    }
}, 5000);


render();