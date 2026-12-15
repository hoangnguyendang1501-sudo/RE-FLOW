document.addEventListener("DOMContentLoaded", () => {
    const $ = id => document.getElementById(id);
    const ZONES = {
        eye:   { id: "eye",   title: "Thư giãn mắt",        primary: "#658A91", light: "#B8DBD1" },
        neck:  { id: "neck",  title: "Thư giãn cổ vai gáy", primary: "#64839D", light: "#C4D9E8" },
        wrist: { id: "wrist", title: "Thư giãn cổ tay",     primary: "#748F79", light: "#CDDCC4" },
        body:  { id: "body",  title: "Thư giãn cơ thể",     primary: "#B98469", light: "#EBCDB5" },
        mind:  { id: "mind",  title: "Tái tập trung",       primary: "#8980AD", light: "#DAD2EB" }
    };

    /* ---------- 1. THỐNG KÊ & CHUỖI NGÀY ---------- */
    const KEY = "reflow-stats";
    let data = {};
    try { data = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
    const dkey = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const row = d => data[dkey(d)] || { s: 0, m: 0, b: 0 };
    const active = d => { const r = row(d); return r.s + r.b > 0; };

    function add(field, n) {
        const k = dkey(new Date());
        const r = data[k] || (data[k] = { s: 0, m: 0, b: 0 });
        r[field] += n;
        try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
        renderStats();
    }

    function renderStats() {
        if (!$("st-streak")) return;
        const d = new Date();
        if (!active(d)) d.setDate(d.getDate() - 1);
        let streak = 0;
        while (active(d) && streak < 3650) { streak++; d.setDate(d.getDate() - 1); }
        const t = row(new Date());
        $("st-streak").textContent = streak;
        $("st-minutes").textContent = t.m;
        $("st-sessions").textContent = t.s;
        $("st-breaks").textContent = t.b;

        const days = [], names = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
        for (let i = 6; i >= 0; i--) { const x = new Date(); x.setDate(x.getDate() - i); days.push(x); }
        const max = Math.max(1, ...days.map(x => row(x).s + row(x).b));
        $("st-bars").innerHTML = days.map((x, i) => {
            const v = row(x).s + row(x).b;
            return `<div class="${i === 6 ? "today" : ""}" title="${v} lượt"><i style="height:${Math.round(v / max * 80)}%"></i>${names[x.getDay()]}</div>`;
        }).join("");
    }

    document.addEventListener("reflow-session", e => { add("s", 1); add("m", (e.detail && e.detail.minutes) || 0); });
    document.addEventListener("reflow-break", e => {add("b", 1); window.reflowRecord({type:"exercise",...e.detail});});
    renderStats();

    /* ---------- 2. CHỌN NHANH ---------- */
    document.querySelectorAll(".quick-picks button").forEach(btn => btn.addEventListener("click", () => {
        const zone = ZONES[btn.dataset.zone];
        const dock = document.querySelector('.dock-item[href="#' + zone.id + '"]');
        if (dock) dock.click();
        document.dispatchEvent(new CustomEvent("open-exercise-library", { detail: zone }));
    }));

    /* ---------- 3. HÍT THỞ ---------- */
    if (!$("br-circle")) return;
    const PATTERNS = {
        calm:  { name: "Thư thái 4-6", steps: [["Hít vào", 4], ["Thở ra", 6]] },
        box:   { name: "Hộp 4-4-4-4", steps: [["Hít vào", 4], ["Thở ra", 4]] },
        relax: { name: "Dịu 4-7-8", steps: [["Hít vào", 3], ["Thở ra", 4]] }
    };
    const TOTAL = 5;
    let key = "calm", running = false, tm = null, iv = null;
    const stage = $("br-circle").parentElement, circle = $("br-circle"), txt = $("br-label"), num = $("br-count"), cyc = $("br-cycle"), go = $("br-go");

    function stop(msg) {
        running = false; clearTimeout(tm); clearInterval(iv);
        stage.style.setProperty("--d", "1s"); stage.dataset.state = "idle"; circle.style.transform = "scale(.6)";
        txt.textContent = msg || "Sẵn sàng"; num.textContent = "";
        go.textContent = msg ? "Bắt đầu lại" : "Bắt đầu"; if (!msg) cyc.textContent = "";
    }

    function phase(i, c) {
        if (!running) return;
        const [label, sec] = PATTERNS[key].steps[i];
        txt.textContent = label;
        stage.style.setProperty("--d", sec + "s");
        if (label === "Hít vào") { circle.style.transform = "scale(1)"; stage.dataset.state = "in"; }
        if (label === "Thở ra") { circle.style.transform = "scale(.6)"; stage.dataset.state = "out"; }
        let left = sec; num.textContent = left; cyc.textContent = "Vòng " + (c + 1) + "/" + TOTAL;
        clearInterval(iv);
        iv = setInterval(() => { left--; if (left > 0) num.textContent = left; }, 1000);
        tm = setTimeout(() => {
            const ni = (i + 1) % PATTERNS[key].steps.length, nc = ni === 0 ? c + 1 : c;
            if (nc >= TOTAL) { stop("Hoàn thành, bạn làm tốt lắm"); add("b", 1); window.reflowRecord({type:"breathing",seconds:PATTERNS[key].steps.reduce((a,b)=>a+b[1],0)*TOTAL}); return; }
            phase(ni, nc);
        }, sec * 1000);
    }

    go.addEventListener("click", () => {
        if (running) { stop(); return; }
        running = true; go.textContent = "Dừng";
        circle.style.transform = "scale(.6)";
        requestAnimationFrame(() => phase(0, 0));
    });
    document.querySelectorAll(".br-chips button").forEach(b => b.addEventListener("click", () => {
        stop(); key = b.dataset.p;
        document.querySelectorAll(".br-chips button").forEach(x => x.classList.toggle("on", x === b));
    }));
});
