const serviceName = "책들"
let isSubscribed = false;
let submitCount = 0;

function makeSubscribeMessage(email, subscribed) {
    if (subscribed == true) {
        return email + "로 신청이 완료되었습니다. 이제 책을 다 읽으면 기록 묶음이 발송됩니다.";
    }
    return "이메일을 입력한 뒤 신청해 주세요.";
}

const subscribeForm = document.querySelector("#subscribe-form");
const emailInput = document.querySelector("#email");
const subscribeButton = document.querySelector("#subscribeButton");
const subscribeMessage = document.querySelector("#subscribeMessage");

function handleSubscribe(event) {
    event.preventDefault();

    const subscriberEmail = emailInput.value.trim();

    if (subscriberEmail === "") {
        subscribeMessage.textContent = 
            "이메일을 입력한 뒤 신청해 주세요.";
        emailInput.focus();
        return;
    }

    isSubscribed = true;
    submitCount += 1;

    subscribeMessage.textContent 
        = makeSubscribeMessage(subscriberEmail, isSubscribed);

    subscribeMessage.classList.add("is-success");

    subscribeButton.textContent = "신청 완료";
    subscribeButton.disabled = true;
}

function handleEmailInput() {
    if (isSubscribed) {
        isSubscribed = false;
        subscribeButton.disabled = false;
        subscribeButton.textContent = "기록 묶음 신청";
        subscribeMessage.textContent = "이메일을 입력한 뒤 신청해 주세요.";
        subscribeMessage.classList.remove("is-success");
    }
}

subscribeForm.addEventListener("submit", handleSubscribe);
emailInput.addEventListener("input", handleEmailInput);

const themeButton = document.querySelector("#themeButton");
const agreeCheck = document.querySelector("#agreeCheck");
const agreeMessage = document.querySelector("#agreeMessage");
const startButton = document.querySelector("#startButton");

function handleThemeClick() {
    const isDark = document.body.classList.toggle("dark");

    themeButton.textContent = isDark ? "라이트 모드" : "다크 모드";
    themeButton.setAttribute("aria-pressed", String(isDark));
}

themeButton.addEventListener("click", handleThemeClick);

const agreeArea = document.querySelector("#agree-area");
const agreedKey = "books-agreed-v1";

function loadAgreed() {
    try {
        return localStorage.getItem(agreedKey) === "yes";
    } catch {
        return false;
    }
}

function saveAgreed() {
    try {
        localStorage.setItem(agreedKey, "yes");
    } catch {
        // 저장할 수 없으면
    }
}

let hasAgreed = loadAgreed();

function applyAgreedState() {
    agreeArea.hidden = hasAgreed;
    if (!hasAgreed) return;

    bookFlow.hidden = false;
    if (!restoreDraft()) showStep(0, false);
}

function handleAgreeChange() {
    const agreed = agreeCheck.checked;

    startButton.disabled = !agreed;
    agreeMessage.textContent = agreed
        ? "확인이 완료되었습니다. 책 추가를 시작할 수 있습니다."
        : "이용 방법 확인 후 책 추가를 시작할 수 있습니다.";

    agreeMessage.classList.toggle("is-ready", agreed);
}

agreeCheck.addEventListener("change", handleAgreeChange);

startButton.addEventListener("click", () => {
    hasAgreed = true;
    saveAgreed();
    agreeArea.hidden = true;
    startAddFlow();
});

const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".panel");

function resetTabsAndPanels() {
    tabs.forEach(function (tab) {
        tab.classList.remove("is-active");
        tab.setAttribute("aria-selected", "false");
    });
    panels.forEach(function (panel) {
        panel.classList.remove("is-active");
        panel.hidden = true;
    });
}

function activateTab(clickedTab) {
    const targetSelector = clickedTab.dataset.target;
    const targetPanel = document.querySelector(targetSelector);

    clickedTab.classList.add("is-active");
    clickedTab.setAttribute("aria-selected", "true");

    targetPanel.classList.add("is-active");
    targetPanel.hidden = false;
}

function handleTabClick(event) {
    resetTabsAndPanels();
    activateTab(event.currentTarget);
}

tabs.forEach(function (tab) {
    tab.addEventListener("click", handleTabClick);
});

const bookFlow = document.querySelector("#book-flow");
const flowSteps = bookFlow.querySelectorAll(".step");
const progressItems = bookFlow.querySelectorAll(".progress_item");
const titleInput = document.querySelector("#book-title");
const titleError = document.querySelector("#title-error");
const titleNext = document.querySelector("#title-next");
const isReading = document.querySelector("#is-reading");
const readingDetails = document.querySelector("#reading-details");
const startDateInput = document.querySelector("#start-date");
const optionPrev = document.querySelector("#option-prev");
const optionNext = document.querySelector("#option-next");
const summaryPrev = document.querySelector("#summary-prev");
const finishButton = document.querySelector("#finish-button");
const restartButton = document.querySelector("#restart-button");
const summaryTitle = document.querySelector("#summary-title");
const summaryStatus = document.querySelector("#summary-status");
const summaryUnit = document.querySelector("#summary-unit");
const summaryDate = document.querySelector("#summary-date");
const bookForm = document.querySelector("#book-form");
const titleField = document.querySelector("#title-field");
const titleHelp = document.querySelector("#title-help");
const titleHelpText = "읽고 있거나 읽을 책의 제목을 적어 주세요.";
const titleCount = document.querySelector("#title-count");
const dateField = document.querySelector("#date-field");
const dateError = document.querySelector("#date-error");
const submitStatus = document.querySelector("#submit-status");
const completeMessage = document.querySelector("#complete-message");
const forceSaveFailure = new URLSearchParams(location.search).has("save-error");

const bookData = {
    title: "", unit: "page", isReadingNow: false, startDate: ""
};

let currentStep = 0;
let isSaving = false;

function showStep(index, moveFocus) {
    currentStep = index;
    flowSteps.forEach((step, i) => { step.hidden = i !== index; });
    progressItems.forEach((item, i) => {
        item.classList.toggle("is-active", i === index);
        item.classList.toggle("is-done", i < index);
        if (i === index) item.setAttribute("aria-current", "step");
        else item.removeAttribute("aria-current");
    });

    if (index <= 2) saveDraft();

    if (moveFocus === false) return;

    const heading = flowSteps[index].querySelector("h3");
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
}

function startAddFlow() {
    bookFlow.hidden = false;
    clearDraft();
    resetBookForm();
    showStep(0);
    goToSection("#book-flow");
    titleInput.focus({ preventScroll: true });
}

function setFieldError(field, input, errorElement, message) {
    input.setAttribute("aria-invalid", "true");
    errorElement.textContent = message;
    field.classList.remove("is-valid");
    field.classList.add("has-error");

    if (field === titleField) {
        if (message.includes("이미")) {
            titleHelp.textContent = "다른 책이라면 저자나 출판사를 덧붙여 구분해 주세요.";
        } else {
            titleHelp.textContent = titleHelpText;
        }
    }
}

function clearFieldError(field, input, errorElement) {
    input.removeAttribute("aria-invalid");
    errorElement.textContent = "";
    field.classList.remove("has-error");
}

function normalizeTitle(text) {
    return text.replace(/\s+/g, "").toLowerCase();
}

function isDuplicateTitle(title) {
    const target = normalizeTitle(title);
    let found = false;

    books.forEach((book) => {
        if (normalizeTitle(book.title) === target) found = true;
    });

    return found;
}

function updateTitleExperience() {
    const trimmed = titleInput.value.trim();
    const isInvalid = titleInput.getAttribute("aria-invalid") === "true";
    const enough = trimmed.length > 0;

    titleCount.textContent = titleInput.value.length + " / 60자";
    titleField.classList.toggle("is-valid", enough && !isInvalid);

    if (!isInvalid) {
        titleHelp.textContent = enough ? "입력 조건을 충족했어요." : titleHelpText;
    }
}

function validateTitle() {
    const rawValue = titleInput.value;
    const title = rawValue.trim();

    if (!title) {
        const message = rawValue.length > 0
            ? "공백이 아닌 글자를 입력해 주세요."
            : "책 제목을 입력해 주세요.";
        setFieldError(titleField, titleInput, titleError, message);
        return false;
    }

    if (isDuplicateTitle(title)) {
        setFieldError(
            titleField, titleInput, titleError,
            "같은 제목의 책이 이미 책장에 있어요."
        );
        return false;
    }

    clearFieldError(titleField, titleInput, titleError);
    updateTitleExperience();
    bookData.title = title;
    return true;
}

titleInput.addEventListener("input", () => {
    updateTitleExperience();

    if (titleInput.getAttribute("aria-invalid") === "true") {
        validateTitle();
    }
});

titleNext.addEventListener("click", () => {
    if (!validateTitle()) {
        titleInput.focus();
        return;
    }
    showStep(1);
});

function getTodayString() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return now.getFullYear() + "-" + month + "-" + day;
}

function syncReadingFields() {
    const open = isReading.checked;

    isReading.setAttribute("aria-expanded", String(open));
    readingDetails.hidden = !open;
    startDateInput.disabled = !open;
    startDateInput.max = getTodayString();

    if (!open) clearFieldError(dateField, startDateInput, dateError);
}

function validateStartDate() {
    if (!isReading.checked) {
        clearFieldError(dateField, startDateInput, dateError);
        document.querySelector("#date-help").textContent = "책을 읽기 시작한 날짜를 입력해 보세요.";
        return true;
    }

    if (startDateInput.validity.badInput) {
        setFieldError(
            dateField, startDateInput, dateError,
            "존재하지 않거나 올바르지 않은 날짜예요."
        );
        document.querySelector("#date-help").textContent = "";
        return false;
    }

    if (!startDateInput.value) {
        clearFieldError(dateField, startDateInput, dateError);
        document.querySelector("#date-help").textContent = "책을 읽기 시작한 날짜를 입력해 보세요.";
        return true;
    }

    if (startDateInput.value > getTodayString()) {
        setFieldError(
            dateField, startDateInput, dateError,
            "오늘 이후의 날짜는 선택할 수 없어요."
        );
        document.querySelector("#date-help").textContent = "";
        return false;
    }

    clearFieldError(dateField, startDateInput, dateError);
    document.querySelector("#date-help").textContent = "선택한 날짜로 기록됩니다.";
    return true;
}

isReading.addEventListener("change", syncReadingFields);
startDateInput.addEventListener("input", validateStartDate);
startDateInput.addEventListener("change", validateStartDate);
startDateInput.addEventListener("blur", validateStartDate);
syncReadingFields();

optionPrev.addEventListener("click", () => showStep(0));

function formatStartDate(date) {
    return date ? date : "입력 안 함";
}

function updateSummary() {
    const selectedUnitRadio = document.querySelector('input[name="record-unit"]:checked');
    bookData.unit = selectedUnitRadio ? selectedUnitRadio.value : "page";
    bookData.isReadingNow = isReading.checked;
    bookData.startDate = bookData.isReadingNow ? startDateInput.value : "";

    summaryTitle.textContent = bookData.title;
    summaryStatus.textContent = bookData.isReadingNow ? "읽는 중" : "읽을 예정";
    summaryUnit.textContent = (bookData.unit === "page") ? "페이지" : "퍼센트";
    summaryDate.textContent = formatStartDate(bookData.startDate);
}

optionNext.addEventListener("click", () => {
    if (!validateStartDate()) {
        startDateInput.focus();
        return;
    }

    updateSummary();
    showStep(2);
});

summaryPrev.addEventListener("click", () => showStep(1));

function setSubmitState(loading, message, isError) {
    isSaving = loading;
    bookForm.setAttribute("aria-busy", String(loading));
    finishButton.disabled = loading;
    draftDiscard.disabled = loading;
    finishButton.textContent = loading ? "담는 중…" : "책 추가 완료";
    submitStatus.textContent = message;
    submitStatus.classList.toggle("is-error", isError === true);
}

function wait(milliseconds) {
    return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

async function persistBook(book) {
    await wait(600);

    if (forceSaveFailure) {
        throw new Error("저장 실패 시험");
    }

    books.push(book);
    return saveBooks();
}

bookForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (currentStep === 0) { titleNext.click(); return; }
    if (currentStep === 1) { optionNext.click(); return; }
    if (currentStep !== 2 || isSaving) return;

    if (!validateTitle()) {
        showStep(0);
        titleInput.focus();
        return;
    }
    if (!validateStartDate()) {
        showStep(1);
        startDateInput.focus();
        return;
    }

    const book = {
        title: bookData.title,
        unit: bookData.unit,
        status: bookData.isReadingNow ? "읽는 중" : "읽을 예정",
        startDate: bookData.startDate
    };

    setSubmitState(true, "책장에 담는 중…", false);

    let savedInBrowser = true;
    try {
        savedInBrowser = await persistBook(book);
    } catch {
        setSubmitState(
            false,
            "책장에 담지 못했어요. 입력한 내용은 그대로 두었으니 다시 시도해 주세요.",
            true
        );
        return;
    }

    clearDraft();
    renderBookShelf();
    completeMessage.textContent =
        "'" + book.title + "' 책이 아래 내 책장에 담겼습니다. 책장에서 확인하거나 다른 책을 더 추가해 보세요."
        + (savedInBrowser ? "" : " (브라우저 저장 공간을 사용할 수 없어 새로고침하면 사라질 수 있어요.)");
    setSubmitState(false, "", false);
    showStep(3);
});

function resetBookForm() {
    bookForm.reset();

    bookData.title = "";
    bookData.unit = "page";
    bookData.isReadingNow = false;
    bookData.startDate = "";

    clearFieldError(titleField, titleInput, titleError);
    clearFieldError(dateField, startDateInput, dateError);
    updateTitleExperience();
    syncReadingFields();

    summaryTitle.textContent = "";
    summaryStatus.textContent = "";
    summaryUnit.textContent = "";
    summaryDate.textContent = "";
    setSubmitState(false, "", false);
}

restartButton.addEventListener("click", startAddFlow);

const bookShelf = document.querySelector("#book-shelf");
const bookListEmpty = document.querySelector("#bookListEmpty");
const bookCards = document.querySelector("#bookCards");
const goShelfButton = document.querySelector("#go-shelf-button");
const bookDetailDialog = document.querySelector("#bookDetailDialog");
const detailTitle = document.querySelector("#detailTitle");
const detailStatusRadios = document.querySelectorAll('input[name="detail-status"]');
const detailMessage = document.querySelector("#detailMessage");
let detailBook = null;
const detailUnit = document.querySelector("#detailUnit");
const detailStartDate = document.querySelector("#detailStartDate");
const detailCloseButton = document.querySelector("#detailCloseButton");
const shelfGuide = document.querySelector("#shelf-guide");
const shelfFilters = document.querySelector("#shelf-filters");
const filterButtons = document.querySelectorAll(".filter-button");
const countAll = document.querySelector("#count-all");
const countReading = document.querySelector("#count-reading");
const countPlanned = document.querySelector("#count-planned");
const shelfStatus = document.querySelector("#shelf-status");
const emptyTitle = bookListEmpty.querySelector("h3");
const emptyDescription = bookListEmpty.querySelector("p");
const emptyAction = bookListEmpty.querySelector("a");

const storageKey = "books-shelf-v1";

function createText(tag, className, content) {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = content;
    return element;
}

function loadBooks() {
    try {
        const stored = JSON.parse(localStorage.getItem(storageKey) || "[]");
        if (!Array.isArray(stored)) return [];

        return stored
            .filter((book) => book && typeof book.title === "string")
            .map((book) => ({
                title: book.title,
                unit: book.unit === "percent" ? "percent" : "page",
                status: book.status === "읽는 중" ? "읽는 중" : "읽을 예정",
                startDate: typeof book.startDate === "string" ? book.startDate : ""
            }));
    } catch {
        return [];
    }
}

function saveBooks() {
    try {
        localStorage.setItem(storageKey, JSON.stringify(books));
        return true;
    } catch {
        return false;
    }
}

const books = loadBooks();

let currentFilter = "all";

function setStatusPill(element, status) {
    element.textContent = status;
    element.classList.toggle("is-reading", status === "읽는 중");
}

function openBookDetail(book) {
    detailBook = book;
    detailTitle.textContent = book.title;
    detailStatusRadios.forEach((radio) => {
        radio.checked = radio.value === book.status;
    });
    detailUnit.textContent = book.unit === "page" ? "페이지" : "퍼센트";
    detailStartDate.textContent = formatStartDate(book.startDate);
    detailMessage.textContent = "";
    bookDetailDialog.showModal();
}

function changeBookStatus(newStatus) {
    if (!detailBook || detailBook.status === newStatus) return;

    detailBook.status = newStatus;
    detailBook.startDate = newStatus === "읽는 중"
        ? detailBook.startDate || getTodayString()
        : "";

    saveBooks();
    detailStartDate.textContent = formatStartDate(detailBook.startDate);
    renderBookShelf();

    detailMessage.textContent = "‘" + detailBook.title + "’ 책을 " + newStatus + "으로 바꿨어요.";

    const visibleCount = getVisibleBooks().length;
    const filterName = currentFilter === "all" ? "전체" : currentFilter;
    shelfStatus.textContent = visibleCount > 0
        ? filterName + " 책 " + visibleCount + "권이 표시됩니다."
        : filterName + " 책이 없습니다. 다른 상태를 선택해 보세요.";
}

detailStatusRadios.forEach((radio) => {
    radio.addEventListener("change", () => changeBookStatus(radio.value));
});

detailCloseButton.addEventListener("click", () => bookDetailDialog.close());

bookDetailDialog.addEventListener("close", () => {
    detailBook = null;
});

goShelfButton.addEventListener("click", () => goToSection("#book-shelf"));

function createBookCard(book) {
    const card = document.createElement("li");
    const cardButton = document.createElement("button");
    cardButton.type = "button";
    cardButton.className = "book-card-button";
    cardButton.setAttribute("aria-label", book.title + ", " + book.status + ". 정보 보기");

    const title = createText("span", "book-title", book.title);
    const pill = createText("span", "status-pill", "");
    setStatusPill(pill, book.status);

    cardButton.append(title, pill);
    card.append(cardButton);

    cardButton.addEventListener("click", () => openBookDetail(book));

    return card;
}

function getVisibleBooks() {
    const visible = [];

    books.forEach((book) => {
        if (currentFilter === "all" || book.status === currentFilter) {
            visible.push(book);
        }
    });

    return visible;
}

function renderBookShelf() {
    bookCards.replaceChildren();

    const visibleBooks = getVisibleBooks();
    const hasBooks = books.length > 0;

    let readingCount = 0;
    let plannedCount = 0;

    books.forEach((book) => {
        if (book.status === "읽는 중") readingCount += 1;
        else if (book.status === "읽을 예정") plannedCount += 1;
    });

    countAll.textContent = books.length;
    countReading.textContent = readingCount;
    countPlanned.textContent = plannedCount;

    const filteredEmpty = hasBooks && visibleBooks.length === 0;

    if (!hasBooks) {
        emptyTitle.textContent = "책장에 담긴 책이 없어요.";
        emptyDescription.textContent = "위에서 새로운 책을 추가해 보세요.";
    } else if (filteredEmpty) {
        emptyTitle.textContent = "선택한 상태의 책이 없어요.";
        emptyDescription.textContent = "전체 보기를 누르면 책장의 모든 책을 볼 수 있어요.";
    }

    emptyAction.textContent = filteredEmpty ? "전체 보기" : "책 추가하러 가기";
    emptyAction.href = filteredEmpty ? "#book-shelf" : "#start";

    shelfStatus.textContent = "";
    shelfGuide.hidden = !hasBooks;
    shelfFilters.hidden = !hasBooks;
    bookListEmpty.hidden = visibleBooks.length > 0;

    visibleBooks.forEach((book) => {
        bookCards.append(createBookCard(book));
    });
}

function selectFilter(filter) {
    currentFilter = filter;

    filterButtons.forEach((button) => {
        const selected = button.dataset.filter === filter;
        button.classList.toggle("is-active", selected);
        button.setAttribute("aria-pressed", String(selected));
    });

    renderBookShelf();

    const count = getVisibleBooks().length;
    const filterName = filter === "all" ? "전체" : filter;
    shelfStatus.textContent = count > 0
        ? filterName + " 책 " + count + "권이 표시됩니다."
        : filterName + " 책이 없습니다. 다른 상태를 선택해 보세요.";
}

filterButtons.forEach((button) => {
    button.addEventListener("click", () => selectFilter(button.dataset.filter));
});

emptyAction.addEventListener("click", (event) => {
    if (currentFilter === "all") return;

    event.preventDefault();
    selectFilter("all");
    document.querySelector('[data-filter="all"]').focus();
});

const draftKey = "books-add-draft-v1";
const draftStatus = document.querySelector("#draft-status");
const draftDiscard = document.querySelector("#draft-discard");

function getDraftValues() {
    const unitRadio = document.querySelector('input[name="record-unit"]:checked');

    return {
        title: titleInput.value,
        unit: unitRadio ? unitRadio.value : "page",
        isReadingNow: isReading.checked,
        startDate: startDateInput.value,
        step: currentStep
    };
}

function hasDraftInput(draft) {
    return Boolean(draft.title || draft.unit !== "page" ||
        draft.isReadingNow);
}

function saveDraft() {
    const draft = getDraftValues();
    if (!hasDraftInput(draft)) {
        clearDraft();
        return;
    }
    try {
        sessionStorage.setItem(draftKey, JSON.stringify(draft));
        const savedMessage = "작성 내용을 임시 보관했어요.";
        if (draftStatus.textContent !== savedMessage) {
            draftStatus.textContent = savedMessage;
        }
    } catch {
        draftStatus.textContent =
            "작성 내용을 임시 보관하지 못했어요. 새로고침하면 작성 내용이 사라질 수 있어요.";
    }
}

bookForm.addEventListener("input", saveDraft);
bookForm.addEventListener("change", saveDraft);

function readDraft() {
    try {
        const draft = JSON.parse(sessionStorage.getItem(draftKey));
        if (!draft || typeof draft.title !== "string") {
            return null;
        }
        return draft;
    } catch {
        return null;
    }
}

function restoreDraft() {
    const draft = readDraft();
    if (!draft) return false;

    titleInput.value = draft.title.slice(0, 60);
    updateTitleExperience();

    const unit = ["page", "percent"].includes(draft.unit)
        ? draft.unit : "page";
    bookForm.elements.namedItem("record-unit").value = unit;
    isReading.checked = draft.isReadingNow === true;
    startDateInput.value = String(draft.startDate || "");
    syncReadingFields();

    const validStep = Number.isInteger(draft.step)
        && draft.step >= 0 && draft.step <= 2;
    const step = validStep && validateTitle() ? draft.step : 0;
    if (step === 2) updateSummary();
    showStep(step);
    draftStatus.textContent =
        "작성 내용을 불러왔어요. 현재 단계부터 이어서 작성하세요.";
    draftDiscard.hidden = false;
    return true;
}

function clearDraft() {
    try { sessionStorage.removeItem(draftKey); }
    catch { /* 저장소를 쓸 수 없는 경우 */ }
    draftDiscard.hidden = true;
    draftStatus.textContent = "";
}

draftDiscard.addEventListener("click", () => {
    if (isSaving) return;
    clearDraft();
    resetBookForm();
    showStep(0);
    draftStatus.textContent = "처음부터 입력할 수 있어요.";
});

renderBookShelf();
applyAgreedState();

const navLinks = document.querySelectorAll(".main-nav a");
const menuToggle = document.querySelector("#menu-toggle");
const mainNav = document.querySelector("#main-nav");
const brandLink = document.querySelector(".brand");

function updateCurrentNav() {
    const currentHash = window.location.hash;

    navLinks.forEach((link) => {
        const current = currentHash
            ? link.getAttribute("href") === currentHash
            : link === navLinks[0];

        link.classList.toggle("is-current", current);

        if (current) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    });

    const currentLink = document.querySelector('.main-nav a[aria-current="location"]');
    const pageName = currentLink && currentHash ? currentLink.textContent.trim() : "홈";
    document.title = pageName + " | " + serviceName;
}

window.addEventListener("hashchange", updateCurrentNav);
updateCurrentNav();

function goToSection(id) {
    if (window.location.hash === id) {
        document.querySelector(id).scrollIntoView({ behavior: "smooth" });
    } else {
        window.location.hash = id;
    }
}

function setMenuOpen(open) {
    mainNav.classList.toggle("is-open", open);
    menuToggle.textContent = open ? "메뉴 닫기" : "메뉴 열기";
    menuToggle.setAttribute("aria-expanded", String(open));
}

menuToggle.addEventListener("click", () => {
    setMenuOpen(!mainNav.classList.contains("is-open"));
});

document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !mainNav.classList.contains("is-open")) return;

    setMenuOpen(false);
    menuToggle.focus();
});

navLinks.forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
});
brandLink.addEventListener("click", () => setMenuOpen(false));

if (window.location.hash === "#book-flow" && bookFlow.hidden) {
    window.history.replaceState(null, "", "#start");
    document.getElementById("start").scrollIntoView();
}