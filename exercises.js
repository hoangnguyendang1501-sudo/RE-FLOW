
document.addEventListener("DOMContentLoaded", () => {

    // =================================
    // 01. EXERCISE DATABASE
    // =================================

    const exercises = {

        eye: [
            {
                title: "Quy tắc 20-20-20",
                duration: 20,
                icon: "eye",
                image: "eye-01.webp",
                instruction:
                    "Rời mắt khỏi màn hình. Nhìn vào một vật cách khoảng 6 mét trong 20 giây."
            },
            {
                title: "Chớp mắt nhẹ nhàng",
                duration: 30,
                icon: "eye",
                image: "eye-02.webp",
                instruction:
                    "Thả lỏng khuôn mặt và chớp mắt nhẹ nhàng theo nhịp tự nhiên."
            },
            {
                title: "Nhắm mắt nghỉ ngơi",
                duration: 60,
                icon: "moon",
                image: "eye-03.webp",
                instruction:
                    "Nhắm mắt nhẹ nhàng, thả lỏng khuôn mặt và hít thở bình thường."
            }
        ],

        neck: [
            {
                title: "Thả lỏng vai",
                duration: 30,
                icon: "user-round",
                image: "neck-01.webp",
                instruction:
                    "Ngồi thoải mái, thả lỏng hai vai và giữ cổ ở vị trí tự nhiên."
            },
            {
                title: "Nghiêng đầu nhẹ",
                duration: 30,
                icon: "user-round",
                image: "neck-02.webp",
                instruction:
                    "Nghiêng đầu nhẹ sang từng bên trong phạm vi thoải mái. Không dùng tay kéo đầu."
            },
            {
                title: "Điều chỉnh tư thế",
                duration: 30,
                icon: "armchair",
                image: "neck-03.webp",
                instruction:
                    "Ngồi thoải mái, đặt chân trên sàn và điều chỉnh màn hình ngang tầm mắt."
            }
        ],

        wrist: [
            {
                title: "Thả lỏng bàn tay",
                duration: 30,
                icon: "hand",
                image: "wrist-01.webp",
                instruction:
                    "Rời tay khỏi bàn phím và chuột. Để bàn tay nghỉ ở vị trí thoải mái."
            },
            {
                title: "Xòe và khép ngón tay",
                duration: 30,
                icon: "hand",
                image: "wrist-02.webp",
                instruction:
                    "Xòe các ngón tay nhẹ nhàng rồi khép lại. Không siết chặt bàn tay."
            },
            {
                title: "Xoay cổ tay nhẹ",
                duration: 30,
                icon: "rotate-cw",
                image: "wrist-03.webp",
                instruction:
                    "Xoay cổ tay chậm trong phạm vi thoải mái. Dừng lại nếu thấy đau."
            }
        ],

        body: [
            {
                title: "Vươn vai",
                duration: 30,
                icon: "person-standing",
                image: "body-01.webp",
                instruction:
                    "Đứng hoặc ngồi thoải mái, vươn tay nhẹ nhàng rồi thả lỏng."
            },
            {
                title: "Đi bộ thư giãn",
                duration: 120,
                icon: "footprints",
                image: "body-02.webp",
                instruction:
                    "Rời khỏi bàn làm việc và đi bộ nhẹ nhàng ở nơi an toàn."
            },
            {
                title: "Thả lỏng cơ thể",
                duration: 60,
                icon: "person-standing",
                image: "body-03.webp",
                instruction:
                    "Chọn tư thế thoải mái, thả lỏng vai, cánh tay và bàn tay."
            }
        ],

        mind: [
            {
                title: "Hít thở tự nhiên",
                duration: 60,
                icon: "wind",
                image: "mind-01.webp",
                instruction:
                    "Hít vào và thở ra nhẹ nhàng theo nhịp tự nhiên. Không cần nín thở."
            },
            {
                title: "Khoảng lặng",
                duration: 120,
                icon: "cloud",
                image: "mind-02.webp",
                instruction:
                    "Tạm rời màn hình, nghỉ ngơi và chú ý đến những âm thanh xung quanh."
            },
            {
                title: "Trở về hiện tại",
                duration: 60,
                icon: "brain",
                image: "mind-03.webp",
                instruction:
                    "Quan sát những gì bạn nhìn thấy, nghe thấy và cảm nhận ở hiện tại."
            }
        ]

    };


    window.reflowExercises = exercises;
    // =================================
    // 02. DOM ELEMENTS
    // =================================

    const $ = id => document.getElementById(id);

    const library = $("exercise-library");

    const grid = $("exercise-grid");
    const player = $("exercise-player");

    const libraryTitle = $("library-title");

    const exerciseTitle = $("exercise-title");
    const instruction = $("exercise-instruction");

    const image = $("exercise-image");
    const placeholder = $("exercise-placeholder");

    const timerDisplay = $("timer-display");
    const timerCircle = $("timer-circle");
    const timerStatus = $("timer-status");

    const startButton = $("start-timer");
    const resetButton = $("reset-timer");

    if (!library) return;


    // =================================
    // 03. STATE
    // =================================

    let selectedExercise = null;

    let totalTime = 0;
    let remainingTime = 0;

    let timer = null;
    let endTime = 0;

    let imageRequest = 0;


    // =================================
    // 04. HELPERS
    // =================================

    function refreshIcons() {

        if (window.lucide) {
            lucide.createIcons();
        }

    }

    function formatTime(seconds) {

        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;

        return (
            String(minutes).padStart(2, "0")
            + ":" +
            String(secs).padStart(2, "0")
        );

    }


    // =================================
    // 05. OPEN EXERCISE LIBRARY
    // =================================

    function openLibrary(zone) {

        stopTimer();

        const list = exercises[zone.id];

        if (!list) return;

        library.hidden = false;
        grid.hidden = false;
        player.hidden = true;

        libraryTitle.textContent = zone.title;

        // Đồng bộ màu với Carousel

        library.style.setProperty(
            "--zone-primary",
            zone.primary
        );

        library.style.setProperty(
            "--zone-light",
            zone.light
        );

        // Tạo danh sách bài tập

        grid.innerHTML = "";

        list.forEach(exercise => {

            const card = document.createElement("button");

            card.className = "exercise-card";
            card.type = "button";

            card.innerHTML = `

                <div class="exercise-card-visual">
                    <i data-lucide="${exercise.icon}"></i>
                </div>

                <h3>${exercise.title}</h3>

                <div class="exercise-duration">

                    <i data-lucide="clock"></i>

                    ${exercise.duration} giây

                </div>

                <div class="exercise-open">

                    Bắt đầu

                    <i data-lucide="arrow-up-right"></i>

                </div>

            `;

            card.addEventListener("click", () => {

                openExercise(exercise);

            });

            grid.appendChild(card);

        });

        refreshIcons();

        library.scrollIntoView({
            block: "start"
        });

    }


    // =================================
    // 06. LOAD EXERCISE IMAGE
    // =================================

    function loadExerciseImage(exercise) {

        const request = ++imageRequest;

        image.hidden = true;
        placeholder.hidden = false;

        const path =
            "assets/exercises/" + exercise.image;

        const newImage = new Image();

        newImage.onload = () => {

            if (request !== imageRequest) return;

            image.src = path;
            image.alt = exercise.title;

            image.hidden = false;
            placeholder.hidden = true;

        };

        newImage.onerror = () => {

            if (request !== imageRequest) return;

            image.hidden = true;
            placeholder.hidden = false;

        };

        newImage.src = path;

    }


    // =================================
    // 07. OPEN EXERCISE
    // =================================

    function openExercise(exercise) {

        stopTimer();

        selectedExercise = exercise;

        grid.hidden = true;
        player.hidden = false;

        exerciseTitle.textContent = exercise.title;

        instruction.textContent =
            exercise.instruction;

        totalTime = exercise.duration;
        remainingTime = totalTime;

        loadExerciseImage(exercise);

        resetTimer();

        player.scrollIntoView({
            block: "start"
        });

    }


    // =================================
    // 08. UPDATE TIMER UI
    // =================================

    function updateTimer() {

        timerDisplay.textContent =
            formatTime(remainingTime);

        const progress = totalTime > 0
            ? remainingTime / totalTime * 100
            : 0;

        timerCircle.style.setProperty(
            "--progress",
            progress + "%"
        );

    }


    // =================================
    // 09. START TIMER
    // =================================

    function startTimer() {

        if (!selectedExercise || timer !== null) {
            return;
        }

        if (remainingTime <= 0) {
            remainingTime = totalTime;
        }

        endTime =
            Date.now() + remainingTime * 1000;

        startButton.textContent = "Tạm dừng";

        timerStatus.textContent = "Đang thư giãn";

        updateTimer();

        timer = setInterval(() => {

            remainingTime = Math.max(
                0,
                Math.ceil(
                    (endTime - Date.now()) / 1000
                )
            );

            updateTimer();

            if (remainingTime === 0) {

                finishExercise();

            }

        }, 100);

    }


    // =================================
    // 10. PAUSE / RESET / FINISH
    // =================================

    function stopTimer() {

        clearInterval(timer);

        timer = null;

    }

    function pauseTimer() {

        remainingTime = Math.max(
            0,
            Math.ceil(
                (endTime - Date.now()) / 1000
            )
        );

        stopTimer();

        updateTimer();

        if (remainingTime === 0) {

            finishExercise();
            return;

        }

        startButton.textContent = "Tiếp tục";

        timerStatus.textContent = "Tạm dừng";

    }

    function resetTimer() {

        stopTimer();

        remainingTime = totalTime;

        startButton.textContent = "Bắt đầu";

        timerStatus.textContent = "Sẵn sàng";

        updateTimer();

    }

    function finishExercise() {

        stopTimer();

        remainingTime = 0;

        updateTimer();

        timerStatus.textContent = "Hoàn thành";

        startButton.textContent = "Thực hiện lại";

        document.dispatchEvent(new CustomEvent("reflow-break", {detail:{zone:selectedExercise.image.split("-")[0], seconds:selectedExercise.duration}}));

    }


    // =================================
    // 11. BUTTON EVENTS
    // =================================

    startButton.addEventListener("click", () => {

        if (timer !== null) {

            pauseTimer();

        } else {

            startTimer();

        }

    });

    resetButton.addEventListener(
        "click",
        resetTimer
    );

    $("back-library").addEventListener("click", () => {

        stopTimer();

        player.hidden = true;
        grid.hidden = false;

        library.scrollIntoView({
            block: "start"
        });

    });

    $("close-library").addEventListener("click", () => {

        stopTimer();

        library.hidden = true;

        $("explore-reset").focus();

    });


    // =================================
    // 12. CONNECT WITH CAROUSEL
    // =================================

    document.addEventListener(
        "open-exercise-library",
        event => {

            openLibrary(event.detail);

        }
    );

    // Đóng thư viện khi chuyển vùng Reset

    document.addEventListener(
        "reset-zone-changed",
        () => {

            stopTimer();

            library.hidden = true;

        }
    );

});
