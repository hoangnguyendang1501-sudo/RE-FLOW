function initRechargeCarousel() {
    const zones = [
        ["eye", "Thư giãn mắt", "eye", "#658A91", "#B8DBD1"],
        ["neck", "Thư giãn cổ vai gáy", "user-round", "#64839D", "#C4D9E8"],
        ["wrist", "Thư giãn cổ tay", "hand", "#748F79", "#CDDCC4"],
        ["body", "Thư giãn cơ thể", "person-standing", "#B98469", "#EBCDB5"],
        ["mind", "Tái tập trung", "brain", "#8980AD", "#DAD2EB"]
    ].map(([id, title, icon, primary, light]) => ({id, title, icon, primary, light, image: `assets/images/${id}-reset.webp`}));

    const carousel =
        document.getElementById("reset-carousel");

    if (!carousel) return;

    const title =
        document.getElementById("reset-title");

    const image =
        document.getElementById("reset-image");

    const placeholder =
        document.getElementById("image-placeholder");

    const resetIcon =
        document.getElementById("reset-icon");

    const prevIcon =
        document.getElementById("prev-icon");

    const nextIcon =
        document.getElementById("next-icon");

    const prevButton =
        document.getElementById("prev-reset");

    const nextButton =
        document.getElementById("next-reset");

    const pagination =
        document.getElementById("carousel-pagination");

    const visual =
        carousel.querySelector(".reset-visual");

    const info =
        carousel.querySelector(".reset-info");

    const exploreButton =
        document.getElementById("explore-reset");

    let currentIndex = 0;

    let imageRequest = 0;

    function loadImage(zone) {

        const request = ++imageRequest;

        image.hidden = true;
        placeholder.hidden = false;

        const newImage = new Image();

        newImage.onload = () => {

            if (request !== imageRequest) return;

            image.src = zone.image;
            image.alt = zone.title;

            image.hidden = false;
            placeholder.hidden = true;
        };

        newImage.onerror = () => {

            if (request !== imageRequest) return;

            image.hidden = true;
            placeholder.hidden = false;
        };

        newImage.src = zone.image;
    }

    function showZone(index, direction = "") {

        const total = zones.length;

        currentIndex =
            ((index % total) + total) % total;

        const zone = zones[currentIndex];

        const previous =
            zones[(currentIndex - 1 + total) % total];

        const next =
            zones[(currentIndex + 1) % total];

        document.dispatchEvent(
        new CustomEvent("reset-zone-changed")
        );


        // 1. Thay đổi tiêu đề

        title.textContent = zone.title;


        // 2. Thay đổi màu sắc

        carousel.style.setProperty(
            "--zone-primary", zone.primary
        );

        carousel.style.setProperty(
            "--zone-light", zone.light
        );


        // 3. Thay đổi icon

        resetIcon.innerHTML =
            `<i data-lucide="${zone.icon}"></i>`;

        placeholder.innerHTML =
            `<i data-lucide="${zone.icon}"></i>`;

        prevIcon.innerHTML =
            `<i data-lucide="${previous.icon}"></i>`;

        nextIcon.innerHTML =
            `<i data-lucide="${next.icon}"></i>`;

        prevIcon.style.backgroundColor = previous.primary;
        nextIcon.style.backgroundColor = next.primary;


        // 4. Thay đổi ảnh

        loadImage(zone);


        // 5. Hiệu ứng chuyển cảnh

        [visual, info].forEach(element => {

            element.classList.remove(
                "slide-next",
                "slide-prev"
            );

            void element.offsetWidth;

            if (direction) {

                element.classList.add(
                    "slide-" + direction
                );

            }
        });


        // 6. Cập nhật pagination

        pagination
            .querySelectorAll(".pagination-dot")
            .forEach((dot, i) => {

                dot.classList.toggle(
                    "active",
                    i === currentIndex
                );

                dot.setAttribute(
                    "aria-pressed",
                    String(i === currentIndex)
                );
            });


        // 7. Khởi tạo lại Lucide

        if (window.lucide) {
            lucide.createIcons();
        }
        updateDock();
    }

    nextButton.addEventListener("click", () => {

        showZone(currentIndex + 1, "next");

    });

    prevButton.addEventListener("click", () => {

        showZone(currentIndex - 1, "prev");

    });



    // Tạo 5 chấm pagination

    zones.forEach((zone, index) => {

        const dot = document.createElement("button");

        dot.className = "pagination-dot";
        dot.type = "button";

        dot.setAttribute("aria-label", zone.title);

        dot.addEventListener("click", () => {

            const direction =
                index >= currentIndex
                    ? "next"
                    : "prev";

            showZone(index, direction);

        });

        pagination.appendChild(dot);
    });

    let startX = 0;
    let startY = 0;

    carousel.addEventListener("touchstart", e => {

        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;

    }, { passive: true });


    carousel.addEventListener("touchend", e => {

        const endX = e.changedTouches[0].clientX;
        const endY = e.changedTouches[0].clientY;

        const distanceX = startX - endX;
        const distanceY = startY - endY;

        if (
            Math.abs(distanceX) < 50 ||
            Math.abs(distanceX) <= Math.abs(distanceY)
        ) {
            return;
        }

        if (distanceX > 0) {

            showZone(currentIndex + 1, "next");

        } else {

            showZone(currentIndex - 1, "prev");

        }

    }, { passive: true });


    // Điều hướng bằng bàn phím

    carousel.addEventListener("keydown", e => {

        if (e.key === "ArrowRight") {

            e.preventDefault();
            showZone(currentIndex + 1, "next");

        }

        if (e.key === "ArrowLeft") {

            e.preventDefault();
            showZone(currentIndex - 1, "prev");

        }

    });

    // Nút khám phá bài tập

    exploreButton.addEventListener("click", () => {

    const zone = zones[currentIndex];

    document.dispatchEvent(

        new CustomEvent("open-exercise-library", {

            detail: zone

        })

    );

});



    // Hiển thị Eye Reset mặc định

    const items = [...document.querySelectorAll(".dock-item")];
    const menu = document.getElementById("menu-button");
    const recharge = document.getElementById("recharge");
    function updateDock() {
        const home = recharge.getBoundingClientRect().top > innerHeight * .45;
        const sb = document.getElementById("smart-break");
        const r = sb && sb.getBoundingClientRect();
        const inSb = r && r.top < innerHeight * .5 && r.bottom > innerHeight * .3;
        const hash = inSb ? "#smart-break" : home ? "#home" : "#" + zones[currentIndex].id;
        items.forEach(item => {
            const active = item.hash === hash;
            item.classList.toggle("active", active);
            if (active) item.setAttribute("aria-current", "location");
            else item.removeAttribute("aria-current");
        });
        document.body.style.setProperty("--dock-accent", zones[currentIndex].light);
    }
    items.forEach(item => item.addEventListener("click", event => {
        const index = zones.findIndex(zone => "#" + zone.id === item.hash);
        if (index !== -1) {
            event.preventDefault();
            showZone(index, index >= currentIndex ? "next" : "prev");
            recharge.scrollIntoView();
        }
        document.body.classList.remove("menu-open");
        menu?.setAttribute("aria-expanded", "false");
    }));
    menu?.addEventListener("click", () => {
        const open = document.body.classList.toggle("menu-open");
        menu.setAttribute("aria-expanded", String(open));
        if (open) items[0]?.focus();
    });
    window.addEventListener("scroll", updateDock, {passive: true});
    window.addEventListener("resize", updateDock);
    showZone(0);
}



// Khởi tạo Carousel

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initRechargeCarousel
    );

} else {

    initRechargeCarousel();

}

// About dialog: native focus trapping and Escape support.
(() => {
    const dialog = document.getElementById('about');
    if (!dialog) return;
    let trigger = null;
    document.querySelectorAll('[data-about-open]').forEach(link => {
        link.addEventListener('click', event => {
            event.preventDefault();
            if (dialog.open) return;
            trigger = link;
            dialog.showModal();
            document.body.classList.add('rf-about-open');
        });
    });
    dialog.querySelector('.rf-about-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
        if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
        document.body.classList.remove('rf-about-open');
        trigger?.focus({preventScroll: true});
    });
})();
