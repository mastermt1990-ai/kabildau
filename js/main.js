// ========================================================
// 1. GOOGLE SHEETS БАЙЛАНЫСЫ
//    Apps Script-ті жариялағаннан кейін шыққан Web App
//    URL-ды осында қойыңыз (README.md-дағы нұсқаулықты қараңыз)
// ========================================================
const SCRIPT_URL = "PASTE_YOUR_WEB_APP_URL_HERE";

// ========================================================
// 2. МАМАНДЫҚТАР ТІЗІМІ
// ========================================================
const MAJORS_9 = [
  { icon: "💻", name: "Бағдарламалық қамтамасыз ету", qual: "Ақпараттық жүйелер техникі", term: "2 ж 10 ай" },
  { icon: "⚡", name: "Электр жабдықтары (түрлері бойынша)", qual: "Электромонтер", term: "2 ж 10 ай" },
  { icon: "🔧", name: "Дәнекерлеу ісі (түрлері бойынша)", qual: "Техник-механик", term: "2 ж 10 ай" },
  { icon: "🥩", name: "Ет және ет өнімдерін өндіру", qual: "Техник-технолог", term: "3 ж 10 ай" },
  { icon: "🥛", name: "Сүт және сүт өнімдерін өндіру", qual: "Техник-технолог", term: "3 ж 10 ай" },
  { icon: "🌱", name: "Агрономия", qual: "Агроном", term: "2 ж 10 ай" },
  { icon: "🐄", name: "Ветеринария", qual: "Ветеринарлық фельдшер", term: "2 ж 10 ай" },
  { icon: "🍽️", name: "Тамақтандыруды ұйымдастыру", qual: "Аспазшы", term: "2 ж 10 ай" },
];

const MAJORS_11 = [
  { icon: "✂️", name: "Тігін өндірісі және киімдерді үлгілеу", qual: "Тігінші", term: "10 ай" },
  { icon: "🌲", name: "Орман шаруашылығы", qual: "Орманшы", term: "10 ай" },
];

function majorCard(m) {
  return `
    <div class="flex items-center justify-between bg-gray-50 border rounded-lg p-3 hover:shadow-md hover:border-brand transition">
      <div class="flex items-center gap-3">
        <span class="w-9 h-9 bg-brand text-white rounded grid place-items-center shrink-0">${m.icon}</span>
        <div>
          <p class="font-semibold text-sm">${m.name}</p>
          <p class="text-xs text-gray-500">${m.qual}</p>
        </div>
      </div>
      <span class="text-xs bg-brand text-white px-2 py-1 rounded whitespace-nowrap ml-2">${m.term}</span>
    </div>`;
}

document.getElementById("majors9").innerHTML = MAJORS_9.map(majorCard).join("");
document.getElementById("majors11").innerHTML = MAJORS_11.map(majorCard).join("");

// ========================================================
// 3. МОБИЛЬДІ МЕНЮ
// ========================================================
const menuBtn = document.getElementById("menuBtn");
const mobileMenu = document.getElementById("mobileMenu");
menuBtn.addEventListener("click", () => mobileMenu.classList.toggle("hidden"));
mobileMenu.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => mobileMenu.classList.add("hidden"))
);

// ========================================================
// 4. БЕЙНЕ: превьюді басқанда YouTube плеерін іске қосу
// ========================================================
const VIDEO_ID = "cgNnLJhlDNg";
const videoBox = document.getElementById("videoBox");

videoBox.addEventListener("click", () => {
  // file:// арқылы ашылғанда YouTube embed бұғатталады (қате 153) —
  // ол жағдайда бейнені жаңа қойындыда ашамыз
  if (location.protocol === "file:") {
    window.open("https://www.youtube.com/watch?v=" + VIDEO_ID, "_blank");
    return;
  }

  videoBox.innerHTML = `
    <iframe
      src="https://www.youtube.com/embed/${VIDEO_ID}?autoplay=1"
      title="Колледж туралы бейне"
      class="absolute inset-0 w-full h-full border-0"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      referrerpolicy="strict-origin-when-cross-origin"
      allowfullscreen></iframe>`;
  videoBox.classList.remove("cursor-pointer");
});

// ========================================================
// 5. ФОРМА: сынып негізіне қарай мамандық тізімін жаңарту
// ========================================================
const gradeSelect = document.getElementById("f-grade");
const majorSelect = document.getElementById("f-major");

gradeSelect.addEventListener("change", () => {
  const list = gradeSelect.value.startsWith("9")
    ? MAJORS_9
    : gradeSelect.value.startsWith("11")
    ? MAJORS_11
    : [];
  majorSelect.innerHTML =
    '<option value="">— Таңдаңыз —</option>' +
    list.map((m) => `<option>${m.name}</option>`).join("");
});

// ========================================================
// 6. ФОРМАНЫ ЖІБЕРУ (WhatsApp + Google Sheets)
// ========================================================
const form = document.getElementById("applyForm");
const msg = document.getElementById("formMsg");
const btn = document.getElementById("submitBtn");

// Қабылдау комиссиясының WhatsApp нөмірі (халықаралық формат: 8 → 7)
const WHATSAPP_NUMBER = "77077160790";

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  btn.disabled = true;
  btn.textContent = "Жіберілуде...";
  msg.classList.add("hidden");

  const data = {
    name: form.name.value.trim(),
    phone: form.phone.value.trim(),
    grade: form.grade.value,
    major: form.major.value,
    note: form.note.value.trim(),
  };

  // 1) Google Sheets-ке жазу (SCRIPT_URL қойылған болса)
  if (SCRIPT_URL !== "PASTE_YOUR_WEB_APP_URL_HERE") {
    try {
      await fetch(SCRIPT_URL, {
        method: "POST",
        mode: "no-cors", // Apps Script CORS қолдамайды; жауап оқылмайды, бірақ деректер жазылады
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(data),
      });
    } catch (err) {
      // Sheets жазылмаса да, WhatsApp арқылы жіберу жалғаса береді
    }
  }

  // 2) WhatsApp-қа дайын хабарламамен ашу
  const text =
    "Сәлеметсіз бе! Колледжге оқуға өтінім қалдырғым келеді.\n\n" +
    "👤 Аты-жөні: " + data.name + "\n" +
    "📞 Телефон: " + data.phone + "\n" +
    "🎓 Сынып негізі: " + data.grade + "\n" +
    "📚 Мамандық: " + data.major +
    (data.note ? "\n💬 Хабарлама: " + data.note : "");

  window.open(
    "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text),
    "_blank"
  );

  form.reset();
  majorSelect.innerHTML = '<option value="">— Алдымен сынып негізін таңдаңыз —</option>';
  msg.textContent = "✅ Өтініміңіз қабылданды! WhatsApp ашылды — хабарламаны «Жіберу» батырмасымен растаңыз.";
  msg.className = "text-center text-sm text-green-600 font-medium";
  msg.classList.remove("hidden");
  btn.disabled = false;
  btn.textContent = "Өтінім жіберу";
});
