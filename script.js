/* -------------------------------------------------------------------
   1. PORTAL REAL & EFEITO MAGNÉTICO DO BOTÃO
------------------------------------------------------------------- */
const magneticBtn = document.getElementById('magnetic-open-btn');
if (magneticBtn) {
    magneticBtn.addEventListener('mousemove', (e) => {
        const rect = magneticBtn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.25;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.25;
        magneticBtn.style.transform = `translate(${x}px, ${y}px) scale(1.04)`;
    });
    magneticBtn.addEventListener('mouseleave', () => {
        magneticBtn.style.transform = 'translate(0px, 0px) scale(1)';
    });
}

function enterRoyalGallery() {
    const portal = document.getElementById('royal-portal');
    portal.classList.add('open');
    burstGoldDust();

    setTimeout(() => {
        portal.style.display = 'none';
        triggerChapterReveal();
    }, 1150);
}

/* -------------------------------------------------------------------
   2. CONTAGEM REGRESSIVA (19/02/2027 às 20:30)
------------------------------------------------------------------- */
function updateRoyalCountdown() {
    const target = new Date('2027-02-19T20:30:00').getTime();
    const now = Date.now();
    const diff = target - now;

    if (diff <= 0) {
        document.getElementById('countdown-grid').innerHTML =
            '<p class="col-span-4 font-script text-3xl text-bordo-800">Hoje celebramos os 15 anos da Malu!</p>';
        return;
    }

    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((diff % (1000 * 60)) / 1000);

    document.getElementById('med-days').textContent = String(d).padStart(2, '0');
    document.getElementById('med-hours').textContent = String(h).padStart(2, '0');
    document.getElementById('med-mins').textContent = String(m).padStart(2, '0');
    document.getElementById('med-secs').textContent = String(s).padStart(2, '0');
}
setInterval(updateRoyalCountdown, 1000);
updateRoyalCountdown();

/* -------------------------------------------------------------------
   3. GALERIA 3D TILT & LIGHTBOX
------------------------------------------------------------------- */
function handleTilt(e, el) {
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) scale(1.02)`;
}

function resetTilt(el) {
    el.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg) scale(1)';
}

function openLightbox(imgId) {
    const src = document.getElementById(imgId).src;
    document.getElementById('lightbox-img').src = src;
    document.getElementById('photo-lightbox').classList.remove('hidden');
}

function closeLightbox() {
    document.getElementById('photo-lightbox').classList.add('hidden');
}

/* -------------------------------------------------------------------
   4. COPIAR LOCAL
------------------------------------------------------------------- */
function copyVenueName() {
    const tempInput = document.createElement('input');
    tempInput.value = 'Maison Givanchyr - SMPW, Park Way Q. 5 Conjunto 6, Chácara 7 - Águas Claras - DF';
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);

    document.getElementById('copy-venue-label').textContent = 'Copiado!';
    showRoyalToast('Local "Maison Givanchyr" copiado!');
    setTimeout(() => {
        document.getElementById('copy-venue-label').textContent = 'Copiar Local';
    }, 2500);
}

/* -------------------------------------------------------------------
   5. LISTA DE PRESENTES: FAVORITOS (localStorage)
------------------------------------------------------------------- */
function getSavedFavorites() {
    try {
        return JSON.parse(localStorage.getItem('malu_xv_fav_gifts') || '[]');
    } catch {
        return [];
    }
}

function toggleFavoriteGift(catId, btnEl) {
    let favs = getSavedFavorites();
    const icon = btnEl.querySelector('i');
    const span = btnEl.querySelector('span');

    if (favs.includes(catId)) {
        favs = favs.filter(id => id !== catId);
        icon.className = 'fa-regular fa-star';
        span.textContent = 'Favoritar';
        btnEl.classList.remove('bg-ouro-400/30', 'font-bold');
        showRoyalToast('Ideia removida dos seus favoritos.');
    } else {
        favs.push(catId);
        icon.className = 'fa-solid fa-star text-ouro-500';
        span.textContent = 'Favorito';
        btnEl.classList.add('bg-ouro-400/30', 'font-bold');
        showRoyalToast('Ideia marcada como favorita!');
    }

    try {
        localStorage.setItem('malu_xv_fav_gifts', JSON.stringify(favs));
    } catch {}
}

function restoreFavoriteGifts() {
    const favs = getSavedFavorites();
    document.querySelectorAll('.gift-item-card').forEach(card => {
        const cat = card.dataset.giftCat;
        if (favs.includes(cat)) {
            const btn = card.querySelector('.fav-btn');
            if (btn) {
                btn.querySelector('i').className = 'fa-solid fa-star text-ouro-500';
                btn.querySelector('span').textContent = 'Favorito';
                btn.classList.add('bg-ouro-400/30', 'font-bold');
            }
        }
    });
}

/* -------------------------------------------------------------------
   6. CONFIRMAÇÃO DE PRESENÇA: GOOGLE SHEETS + BILHETE DE FEEDBACK
------------------------------------------------------------------- */
// Cole aqui a URL do seu Web App do Google Apps Script para salvar direto no Google Sheets:
const GOOGLE_SHEETS_WEBAPP_URL = "https://script.google.com/macros/s/AKfycbx8Z9EvK291Oxuw4FZDa_pZf9RsQbltx_ccMj-IdRocCwgoPefb84KjJAQrUx-Ck58I/exec";

async function submitRSVPAndGeneratePass(e) {
    e.preventDefault();
    const name = document.getElementById('rsvp-name').value.trim();
    const status = document.getElementById('rsvp-status').value;
    const note = document.getElementById('rsvp-note').value.trim();

    if (!name) return;

    const submitBtn = document.getElementById('rsvp-submit-btn');
    const originalBtnHTML = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i><span>Registrando...</span>';

    const record = {
        dataHora: new Date().toLocaleString('pt-BR'),
        nome: name,
        confirmacao: status,
        recado: note
    };

    try {
        const existing = JSON.parse(localStorage.getItem('malu_xv_rsvp_list') || '[]');
        existing.push(record);
        localStorage.setItem('malu_xv_rsvp_list', JSON.stringify(existing));
    } catch {}

    if (GOOGLE_SHEETS_WEBAPP_URL) {
        try {
            await fetch(GOOGLE_SHEETS_WEBAPP_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(record)
            });
        } catch (err) {
            console.error('Erro ao enviar para o Google Sheets:', err);
        }
    }

    submitBtn.disabled = false;
    submitBtn.innerHTML = originalBtnHTML;

    const isGoing = status === 'Sim, estarei presente';
    document.getElementById('pass-guest-name').textContent = name;
    document.getElementById('pass-guest-details').textContent = status;
    document.getElementById('feedback-icon').className = isGoing
        ? 'fa-solid fa-crown text-ouro-300 text-xl'
        : 'fa-solid fa-heart text-ouro-300 text-xl';
    document.getElementById('feedback-message').textContent = isGoing
        ? 'Sua presença foi confirmada! Esperamos você para celebrar essa noite tão especial.'
        : 'Agradecemos muito por avisar! Seu carinho torna esse momento ainda mais especial.';

    const passContainer = document.getElementById('royal-pass-container');
    passContainer.classList.remove('hidden');
    passContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    if (isGoing) burstGoldDust();
    showRoyalToast('Resposta registrada com sucesso!');
}

/* -------------------------------------------------------------------
   7. TOAST E NAVEGAÇÃO ATIVA DO DOCK + SCROLL REVEAL
------------------------------------------------------------------- */
let toastTimeout = null;
function showRoyalToast(message) {
    const toast = document.getElementById('royal-toast');
    document.getElementById('royal-toast-msg').textContent = message;
    toast.classList.remove('hidden');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.add('hidden');
    }, 3200);
}

function triggerChapterReveal() {
    const chapters = document.querySelectorAll('.chapter-reveal');
    const navLinks = document.querySelectorAll('.dock-item');

    chapters.forEach(sec => {
        const rect = sec.getBoundingClientRect();
        if (rect.top < window.innerHeight - 50) {
            sec.classList.add('visible');
        }
        if (rect.top <= 220 && rect.bottom >= 220) {
            const id = sec.getAttribute('id');
            navLinks.forEach(link => {
                link.classList.toggle('active', link.dataset.nav === id);
            });
        }
    });
}
window.addEventListener('scroll', triggerChapterReveal);

/* -------------------------------------------------------------------
   8. PARTÍCULAS DE POEIRA ESTELAR / PÓ DE OURO (CANVAS)
------------------------------------------------------------------- */
const stardustCanvas = document.getElementById('stardust-canvas');
const sCtx = stardustCanvas.getContext('2d');
let dustList = [];

function resizeStardust() {
    stardustCanvas.width = window.innerWidth;
    stardustCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeStardust);
resizeStardust();

class DustMote {
    constructor(isBurst = false) {
        this.init(isBurst);
    }
    init(isBurst = false) {
        this.x = isBurst ? stardustCanvas.width / 2 : Math.random() * stardustCanvas.width;
        this.y = isBurst ? stardustCanvas.height / 2 : Math.random() * stardustCanvas.height;
        this.r = Math.random() * 2.2 + 0.6;
        this.vx = isBurst ? (Math.random() - 0.5) * 7 : (Math.random() - 0.5) * 0.35;
        this.vy = isBurst ? (Math.random() - 0.5) * 7 : -Math.random() * 0.45 - 0.1;
        this.alpha = Math.random() * 0.75 + 0.2;
        this.isBurst = isBurst;
    }
    step() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.isBurst) {
            this.alpha -= 0.014;
        } else if (this.y < -10) {
            this.y = stardustCanvas.height + 10;
            this.x = Math.random() * stardustCanvas.width;
        }
    }
    render() {
        if (this.alpha <= 0) return;
        sCtx.save();
        sCtx.globalAlpha = this.alpha;
        sCtx.fillStyle = '#F3D97E';
        sCtx.shadowBlur = 8;
        sCtx.shadowColor = '#D4AF37';
        sCtx.beginPath();
        sCtx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        sCtx.fill();
        sCtx.restore();
    }
}

for (let i = 0; i < 48; i++) dustList.push(new DustMote(false));

function burstGoldDust() {
    for (let i = 0; i < 45; i++) dustList.push(new DustMote(true));
}

function animateStardust() {
    sCtx.clearRect(0, 0, stardustCanvas.width, stardustCanvas.height);
    dustList = dustList.filter(p => !p.isBurst || p.alpha > 0);
    dustList.forEach(p => {
        p.step();
        p.render();
    });
    requestAnimationFrame(animateStardust);
}

window.onload = function() {
    animateStardust();
    restoreFavoriteGifts();
    triggerChapterReveal();
};