let savedTexts = JSON.parse(localStorage.getItem('distinctiveTexts')) || [];

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    document.getElementById('themeToggle').innerText = document.body.classList.contains('dark-mode') ? "☀️ النهاري" : "🌙 الليلي";
}

function updateStyles() {
    const res = document.getElementById('result');
    res.style.fontFamily = document.getElementById('fontFamily').value;
    res.style.fontSize = document.getElementById('fontSizeRange').value + 'px';
}

function colorizeText() {
    const text = document.getElementById('inputText').value;
    const cDefault = document.getElementById('charColor').value;
    const madColor = document.getElementById('mad').value;
    const colors = {
        '\u064E': document.getElementById('fatha').value, '\u064F': document.getElementById('damma').value,
        '\u0650': document.getElementById('kasra').value, '\u0652': document.getElementById('sukun').value,
        '\u064B': document.getElementById('tanwinF').value, '\u064C': document.getElementById('tanwinD').value,
        '\u064D': document.getElementById('tanwinK').value
    };
    let html = "";
    const chars = Array.from(text);
    for (let i = 0; i < chars.length; i++) {
        let char = chars[i]; let next = chars[i+1];
        if (char === '\u0651') continue;
        if (next && colors[next]) {
            html += `<span style="color:${colors[next]}">${char}${next}</span>`; i++;
        } else if (['ا','و','ي','ى'].includes(char)) {
            html += `<span style="color:${madColor}">${char}</span>`;
        } else {
            html += `<span style="color:${cDefault}">${char}</span>`;
        }
    }
    document.getElementById('result').innerHTML = html;
    updateStyles();
}

async function copyToWord() {
    const res = document.getElementById('result');
    const styledHtml = `<div dir="rtl" style="text-align:right;">${res.innerHTML}</div>`;
    const blob = new Blob([styledHtml], { type: 'text/html' });
    const data = [new ClipboardItem({ 'text/html': blob })];
    await navigator.clipboard.write(data);
    alert("✅ تم النسخ الملون! الصق في وورد.");
}

function saveText() {
    const txt = document.getElementById('inputText').value;
    if (!txt) return;
    savedTexts.push({ text: txt, date: new Date().toLocaleString() });
    localStorage.setItem('distinctiveTexts', JSON.stringify(savedTexts));
    renderSaved();
}

function renderSaved() {
    const list = document.getElementById('savedList');
    list.innerHTML = savedTexts.map((item, idx) => `
        <div class="archive-item">
            <span style="font-size:0.8rem"><b>[${item.date}]</b> ${item.text.substring(0,30)}...</span>
            <div><button class="btn-load" onclick="loadFromArchive(${idx})">فتح</button>
            <button class="btn-del" onclick="deleteFromArchive(${idx})">حذف</button></div>
        </div>
    `).reverse().join('');
}

function loadFromArchive(idx) {
    document.getElementById('inputText').value = savedTexts[idx].text;
    colorizeText();
}

function deleteFromArchive(idx) {
    savedTexts.splice(idx, 1);
    localStorage.setItem('distinctiveTexts', JSON.stringify(savedTexts));
    renderSaved();
}

async function processImage() {
    const file = document.getElementById('imageInput').files[0];
    if (!file) return alert("اختر صورة");
    document.getElementById('ocrStatus').style.display = 'block';
    try {
        const worker = await Tesseract.createWorker('ara');
        const ret = await worker.recognize(file);
        document.getElementById('inputText').value = ret.data.text;
        await worker.terminate();
        colorizeText();
    } catch (e) { alert("خطأ في التحليل"); }
    document.getElementById('ocrStatus').style.display = 'none';
}
renderSaved();