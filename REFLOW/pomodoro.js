document.addEventListener("DOMContentLoaded", () => {
    const $ = id => document.getElementById(id);
    const card = $("sb-card");
    if (!card) return;

    const POMO = { focus: 25, brk: 5, long: 15, cycles: 4 };
    const KEY = "reflow-smart-break";
    const TIPS = {
        focus: ["Một việc tại một thời điểm. Tắt thông báo không cần thiết.", "Để điện thoại xa tầm tay trong phiên này.", "Viết ra mục tiêu của phiên tập trung trước khi bắt đầu."],
        break: ["Nhìn ra xa 6 mét trong 20 giây để mắt nghỉ.", "Uống một ly nước và thả lỏng vai.", "Đứng dậy vươn vai, xoay cổ tay nhẹ nhàng.", "Hít thở chậm vài nhịp, đừng mở thêm màn hình khác."],
        long: ["Đi bộ vài phút, rời khỏi bàn làm việc.", "Ăn nhẹ, uống nước và để đầu óc trống một chút."]
    };

    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}

    const today = new Date().toDateString();
    const state = {
        mode: saved.mode === "flex" ? "flex" : "pomodoro",
        flex: Object.assign({ focus: 50, brk: 10, long: 20, cycles: 4 }, saved.flex),
        auto: !!saved.auto,
        sound: saved.sound !== false,
        done: saved.date === today ? saved.done || 0 : 0
    };

    // Vùng bài tập gợi ý cho từng loại giờ nghỉ (khớp với carousel)
    const ZONES = {
        eye:   { id: "eye",   title: "Thư giãn mắt",      primary: "#658A91", light: "#B8DBD1" },
        neck:  { id: "neck",  title: "Thư giãn cổ vai gáy", primary: "#64839D", light: "#C4D9E8" },
        wrist: { id: "wrist", title: "Thư giãn cổ tay",   primary: "#748F79", light: "#CDDCC4" },
        body:  { id: "body",  title: "Thư giãn cơ thể",   primary: "#B98469", light: "#EBCDB5" },
        mind:  { id: "mind",  title: "Tái tập trung",     primary: "#8980AD", light: "#DAD2EB" }
    };

    function breakZone() {
        const list = phase === "long" ? ["body", "mind"] : ["eye", "neck", "wrist"];
        return ZONES[list[Math.max(0, state.done - 1) % list.length]];
    }

    let phase = "focus", cycle = 0, remaining = 0, total = 0, endTime = 0, timer = null;
    const SESSION = KEY + "-session";
    let sessionId = "", restoring = false;
    const uid = () => Date.now().toString(36)+Math.random().toString(36).slice(2);
    function persist(){ if(restoring) return; try {localStorage.setItem(SESSION,JSON.stringify({phase,cycle,remaining,total,endTime,running:!!timer,sessionId,mode:state.mode}));} catch(e){} }

    const cfg = () => state.mode === "pomodoro" ? POMO : state.flex;
    const phaseMin = p => cfg()[p === "focus" ? "focus" : p === "break" ? "brk" : "long"];

    function save() {
        try {
            localStorage.setItem(KEY, JSON.stringify({ mode: state.mode, flex: state.flex, auto: state.auto, sound: state.sound, date: today, done: state.done }));
        } catch (e) {}
    }

    const fmt = s => String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
    const pick = list => (list && list.length) ? list[Math.floor(Math.random() * list.length)] : "";

    function render() {
        const names = { focus: "Tập trung", break: "Nghỉ ngắn", long: "Nghỉ dài" };
        $("sb-display").textContent = fmt(remaining);
        $("sb-phase").textContent = names[phase];
        $("sb-ring").style.strokeDashoffset = 565.5 * (1 - (total ? remaining / total : 0));
        card.dataset.phase = phase;
        $("sb-start").textContent = timer ? "Tạm dừng" : remaining < total ? "Tiếp tục" : "Bắt đầu";
        const n = cfg().cycles;
        $("sb-dots").innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i < cycle % n || (cycle && cycle % n === 0 && phase === "long") ? "on" : ""}"></i>`).join("");
        $("sb-stats").textContent = `Hôm nay: ${state.done} phiên tập trung hoàn thành`;
        const ex = $("sb-exercise");
        ex.hidden = phase === "focus";
        if (!ex.hidden) $("sb-exercise-text").textContent = "Tạo khoảng nghỉ cá nhân hóa";
        if (timer) document.title = `${fmt(remaining)} · ${names[phase]} | RE-FLOW`;
    }

    function setPhase(p) {
        stop();
        phase = p;
        total = remaining = Math.round(phaseMin(p) * 60);
        $("sb-tip").textContent = pick(TIPS[p]);
        document.title = "RE-FLOW - Nạp lại năng lượng, giữ nhịp giữa guồng quay";
        sessionId = uid(); endTime = 0;
        render(); persist();
    }

    function stop() { clearInterval(timer); timer = null; }

    function beep() {
        if (!state.sound) return;
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            [0, 0.25, 0.5].forEach((t, i) => {
                const o = ctx.createOscillator(), g = ctx.createGain();
                o.frequency.value = 660 + i * 110;
                g.gain.setValueAtTime(0.15, ctx.currentTime + t);
                g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.22);
                o.connect(g); g.connect(ctx.destination);
                o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.25);
            });
        } catch (e) {}
    }

    function advance(counted) {
        let next = "focus";
        if (phase === "focus") {
            if (counted && window.reflowRecord({id:sessionId,type:"focus",seconds:total})) { state.done++; cycle++; save(); document.dispatchEvent(new CustomEvent("reflow-session", { detail: { minutes: Math.round(total / 60) } })); }
            next = counted && cycle % cfg().cycles === 0 ? "long" : "break";
        }
        if(phase !== "focus") window.reflowRecord({id:sessionId,type:counted?"break":"skip",seconds:counted?total:0});
        setPhase(next);
        return next;
    }

    function finish(recovered = false) {
        if(!recovered) beep();
        const finished = phase;
        const next = advance(true);
        if (!recovered && "Notification" in window && Notification.permission === "granted") {
            new Notification("RE-FLOW", { body: finished === "focus" ? "Đến giờ nghỉ rồi. Thả lỏng một chút nhé." : "Hết giờ nghỉ. Sẵn sàng quay lại nhịp làm việc." });
        }
        if (state.auto && !recovered) start(); else render();
    }

    function start() {
        if (timer) return;

        endTime = Date.now() + remaining * 1000;
        timer = setInterval(() => {
            remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
            render();
            if (remaining === 0) finish();
        }, 250);
        render(); persist();
    }

    function pause() {
        remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
        stop();
        document.title = "RE-FLOW - Nạp lại năng lượng, giữ nhịp giữa guồng quay";
        render(); persist();
    }

    $("sb-start").addEventListener("click", () => timer ? pause() : start());
    $("sb-exercise").addEventListener("click", () => {
        window.reflowOpenAdaptive({seconds:remaining,focusSeconds:phaseMin("focus")*60});
    });
    $("sb-reset").addEventListener("click", () => setPhase(phase));
    $("sb-skip").addEventListener("click", () => { const was = !!timer; advance(false); if (was) start(); });

    // Tabs
    function setMode(mode) {
        state.mode = mode;
        card.querySelectorAll(".sb-tabs button").forEach(b => b.setAttribute("aria-selected", String(b.dataset.mode === mode)));
        $("sb-panel-pomo").hidden = mode !== "pomodoro";
        $("sb-panel-flex").hidden = mode !== "flex";
        cycle = 0;
        setPhase("focus");
        save();
    }
    card.querySelectorAll(".sb-tabs button").forEach(b => b.addEventListener("click", () => setMode(b.dataset.mode)));

    // Flexible focus
    const fields = { focus: $("sb-focus"), brk: $("sb-brk"), long: $("sb-long"), cycles: $("sb-cycles") };
    const limits = { focus: [1, 180], brk: [1, 60], long: [1, 90], cycles: [2, 8] };

    function syncFields() {
        Object.keys(fields).forEach(k => fields[k].value = state.flex[k]);
        card.querySelectorAll(".sb-chips button").forEach(b =>
            b.classList.toggle("on", +b.dataset.f === state.flex.focus && +b.dataset.b === state.flex.brk));
    }

    Object.keys(fields).forEach(k => fields[k].addEventListener("change", () => {
        const [lo, hi] = limits[k];
        state.flex[k] = Math.min(hi, Math.max(lo, Math.round(+fields[k].value) || lo));
        syncFields(); save();
        if (!timer) { cycle = 0; setPhase("focus"); }
    }));

    card.querySelectorAll(".sb-chips button").forEach(b => b.addEventListener("click", () => {
        state.flex.focus = +b.dataset.f;
        state.flex.brk = +b.dataset.b;
        state.flex.long = +b.dataset.l;
        syncFields(); save(); cycle = 0; setPhase("focus");
    }));

    $("sb-auto").checked = state.auto;
    $("sb-sound").checked = state.sound;
    $("sb-auto").addEventListener("change", e => { state.auto = e.target.checked; save(); });
    $("sb-sound").addEventListener("change", e => { state.sound = e.target.checked; save(); });

    function restore(){
        let v; try {v=JSON.parse(localStorage.getItem(SESSION));} catch(e){}
        if(!v || !["focus","break","long"].includes(v.phase) || !Number.isFinite(v.total) || v.total<=0 || !Number.isFinite(v.remaining) || !v.sessionId) return false;
        restoring=true; stop(); phase=v.phase; cycle=Number(v.cycle)||0; total=v.total; remaining=Math.max(0,Math.min(total,v.remaining)); sessionId=v.sessionId; endTime=v.endTime;
        if(v.running && Number.isFinite(endTime)){remaining=Math.max(0,Math.ceil((endTime-Date.now())/1000)); if(remaining) timer=setInterval(()=>{remaining=Math.max(0,Math.ceil((endTime-Date.now())/1000));render();if(!remaining)finish();},250);}
        restoring=false; render(); if(v.running && !remaining) finish(true); return true;
    }
    syncFields(); restoring=true; setMode(state.mode); restoring=false; if(!restore()) persist();
    window.addEventListener("storage",e=>{if(e.key===SESSION)restore();});
    document.addEventListener("visibilitychange",()=>{if(!document.hidden && timer){remaining=Math.max(0,Math.ceil((endTime-Date.now())/1000));render();if(!remaining)finish();}});
    if (window.lucide) lucide.createIcons();
});
