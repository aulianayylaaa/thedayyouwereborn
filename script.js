
// =====================================
// PENGATURAN MUSIK
// =====================================

const musicTracks = {
    sempurna: {
        src: "music/sempurna.mp3"
    },

    aduRayu: {
        src: "music/adu-rayu.mp3"
    }
};

const slideMusic = {
    opening: "sempurna",
    message: "sempurna",
    letter: "sempurna",
    longLetter: "sempurna",
    feelings: "sempurna",
    songPage: "aduRayu",
    finalPage: "sempurna",
    lastEnvelope: "sempurna"
};

const audio = document.getElementById("background-music");
const musicButton = document.getElementById("music-toggle");

let currentTrack = "";
let musicEnabled = false;
let transitionTimer = null;
let musicRequestId = 0;

// Menyimpan posisi terakhir setiap lagu.
const trackPositions = {
    sempurna: 0,
    aduRayu: 0
};


// =====================================
// STATUS TOMBOL MUSIK
// =====================================

function updateMusicButton(isPlaying) {
    if (!musicButton) return;

    if (isPlaying) {
        musicButton.classList.add("playing");
    } else {
        musicButton.classList.remove("playing");
    }
}


// =====================================
// MEMUTAR MUSIK
// =====================================

function playAudio() {
    audio.play()
        .then(function () {
            updateMusicButton(true);
        })
        .catch(function () {
            updateMusicButton(false);
            musicEnabled = false;

            console.warn(
                "Musik tidak dapat diputar. Periksa lokasi file MP3."
            );
        });
}


// =====================================
// MENGGANTI LAGU SESUAI SLIDE
// =====================================

function updateMusic(slideId, forcePlay = false) {
    const trackKey = slideMusic[slideId];

    if (!trackKey) return;

    const track = musicTracks[trackKey];

    // Jika lagu masih sama, jangan mengulang dari awal.
    if (currentTrack === trackKey) {
        if (forcePlay && audio.paused) {
            playAudio();
        }

        return;
    }

    // Simpan posisi lagu sebelumnya.
    if (currentTrack && !audio.ended) {
        trackPositions[currentTrack] = audio.currentTime;
    }

    currentTrack = trackKey;

    // Penanda untuk mengabaikan proses lagu lama.
    const requestId = ++musicRequestId;

    const resumePosition = trackPositions[trackKey];

    // Hentikan lagu sebelumnya.
    audio.pause();
    updateMusicButton(false);

    // Ganti sumber lagu.
    audio.src = track.src;

    // Tunggu metadata sebelum mengembalikan posisi lagu.
    audio.addEventListener("loadedmetadata", function () {

        // Abaikan jika sudah ada permintaan lagu yang lebih baru.
        if (requestId !== musicRequestId) return;

        if (
            Number.isFinite(audio.duration) &&
            resumePosition < audio.duration
        ) {
            audio.currentTime = resumePosition;
        } else {
            audio.currentTime = 0;
            trackPositions[trackKey] = 0;
        }

        // Putar jika musik sebelumnya aktif atau diminta diputar.
        if (musicEnabled || forcePlay) {
            playAudio();
        }

    }, { once: true });

    audio.load();
}


// =====================================
// MENYIMPAN POSISI LAGU
// =====================================

audio.addEventListener("timeupdate", function () {
    if (currentTrack && !audio.ended) {
        trackPositions[currentTrack] = audio.currentTime;
    }
});

audio.addEventListener("ended", function () {
    if (currentTrack) {
        trackPositions[currentTrack] = 0;
    }

    updateMusicButton(false);
});


// =====================================
// TOMBOL PEMBUKA KEJUTAN
// =====================================

function startSurprise() {
    musicEnabled = true;

    // Musik mulai setelah pengguna menekan tombol.
    updateMusic("opening", true);

    goToSlide("message");
}


// =====================================
// TOMBOL PLAY / PAUSE MUSIK
// =====================================

function toggleMusic() {
    if (!currentTrack) {
        updateMusic("opening");
    }

    if (audio.paused) {
        musicEnabled = true;
        playAudio();
    } else {
        musicEnabled = false;
        audio.pause();
        updateMusicButton(false);
    }
}


// =====================================
// STATUS AUDIO
// =====================================

audio.addEventListener("play", function () {
    updateMusicButton(true);
});

audio.addEventListener("pause", function () {
    updateMusicButton(false);
});


// =====================================
// PINDAH SLIDE + TRANSISI
// =====================================

function goToSlide(slideId) {
    const slides = document.querySelectorAll(".slide");
    const currentSlide = document.querySelector(".slide.active");
    const nextSlide = document.getElementById(slideId);

    if (!nextSlide || currentSlide === nextSlide) return;

    if (transitionTimer) {
        clearTimeout(transitionTimer);
    }

    if (!currentSlide) {
        slides.forEach(function (slide) {
            slide.classList.remove("active");
        });

        nextSlide.classList.add("active");
        updateMusic(slideId);
        return;
    }

    currentSlide.classList.add("fade-out");

    transitionTimer = setTimeout(function () {
        slides.forEach(function (slide) {
            slide.classList.remove(
                "active",
                "fade-out",
                "fade-in"
            );
        });

        nextSlide.classList.add("active", "fade-in");

        // Mengganti musik dan mengembalikan posisi terakhir.
        updateMusic(slideId);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

        if (
            slideId === "opening" ||
            slideId === "lastEnvelope"
        ) {
            createSparkles();
        } else {
            createSoftSparkles();
        }

        setTimeout(function () {
            nextSlide.classList.remove("fade-in");
        }, 800);

        transitionTimer = null;

    }, 400);
}


// =====================================
// SPARKLE PEMBUKA DAN PENUTUP
// =====================================

function createSparkles() {
    const symbols = ["✦", "✧", "⋆", "·", "✦"];

    for (let i = 0; i < 18; i++) {
        const sparkle = document.createElement("span");

        sparkle.textContent =
            symbols[Math.floor(Math.random() * symbols.length)];

        sparkle.className = "sparkle";
        sparkle.style.left = Math.random() * 100 + "vw";
        sparkle.style.top = Math.random() * 100 + "vh";
        sparkle.style.animationDelay = Math.random() * 0.8 + "s";
        sparkle.style.fontSize =
            (10 + Math.random() * 14) + "px";

        document.body.appendChild(sparkle);

        setTimeout(function () {
            sparkle.remove();
        }, 2500);
    }
}


// =====================================
// SPARKLE LEMBUT
// =====================================

function createSoftSparkles() {
    const symbols = ["✧", "·", "⋆"];

    for (let i = 0; i < 7; i++) {
        const sparkle = document.createElement("span");

        sparkle.textContent =
            symbols[Math.floor(Math.random() * symbols.length)];

        sparkle.className = "soft-sparkle";
        sparkle.style.left = Math.random() * 100 + "vw";
        sparkle.style.top = Math.random() * 100 + "vh";
        sparkle.style.animationDelay = Math.random() * 0.7 + "s";
        sparkle.style.fontSize =
            (9 + Math.random() * 9) + "px";

        document.body.appendChild(sparkle);

        setTimeout(function () {
            sparkle.remove();
        }, 2200);
    }
}


// =====================================
// OPENING ENVELOPE
// =====================================

function openLetter() {
    const envelope = document.querySelector(".envelope");

    if (!envelope || envelope.classList.contains("open")) {
        return;
    }

    envelope.classList.add("open");

    setTimeout(function () {
        goToSlide("letter");
    }, 800);
}


// =====================================
// FLOATING HEARTS
// =====================================

function createFloatingHearts(envelope) {
    if (!envelope) return;

    const rect = envelope.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const hearts = ["♡", "♥", "♡", "♥", "♡", "♥", "♡", "♥"];

    hearts.forEach(function (symbol, index) {
        const heart = document.createElement("span");

        heart.textContent = symbol;
        heart.style.position = "fixed";
        heart.style.left = centerX + "px";
        heart.style.top = centerY + "px";
        heart.style.fontSize =
            (18 + Math.random() * 15) + "px";
        heart.style.color = "#8b3545";
        heart.style.pointerEvents = "none";
        heart.style.zIndex = "9999";
        heart.style.opacity = "0";
        heart.style.transition = "all 1.5s ease";

        document.body.appendChild(heart);

        setTimeout(function () {
            const direction = index % 2 === 0 ? 1 : -1;
            const distance = 35 + Math.random() * 65;

            heart.style.opacity = "1";

            heart.style.transform =
                "translate(" +
                (direction * distance) +
                "px, -" +
                (50 + Math.random() * 70) +
                "px) rotate(" +
                (direction * 25) +
                "deg)";

            setTimeout(function () {
                heart.style.opacity = "0";
            }, 900);

            setTimeout(function () {
                heart.remove();
            }, 1600);

        }, index * 90);
    });
}


// =====================================
// FINAL ENVELOPE
// =====================================

function sealLetter(envelope) {
    if (!envelope || envelope.dataset.sealed === "true") {
        return;
    }

    const instruction =
        document.getElementById("seal-instruction");

    const message =
        document.getElementById("reveal-message");

    if (!instruction || !message) return;

    envelope.dataset.sealed = "true";
    envelope.classList.add("open");

    instruction.textContent =
        "A little message, just for you ♡";

    setTimeout(function () {
        envelope.classList.remove("open");
    }, 1000);

    setTimeout(function () {
        createFloatingHearts(envelope);
        message.classList.add("show");
    }, 1900);
}


// =====================================
// KEMBALI KE SLIDE PERTAMA
// =====================================

function backToBeginning() {

    // Simpan posisi lagu sebelum dihentikan.
    if (currentTrack && !audio.ended) {
        trackPositions[currentTrack] = audio.currentTime;
    }

    // Matikan status musik.
    musicEnabled = false;

    // Batalkan proses pemuatan lagu yang masih berjalan.
    musicRequestId++;

    // Hentikan musik.
    audio.pause();

    updateMusicButton(false);

    // Reset amplop pertama.
    const firstEnvelope = document.querySelector(".envelope");

    if (firstEnvelope) {
        firstEnvelope.classList.remove("open");
    }

    // Reset amplop terakhir.
    const finalEnvelope =
        document.querySelector(".final-envelope");

    if (finalEnvelope) {
        finalEnvelope.classList.remove("open");
        finalEnvelope.dataset.sealed = "false";
    }

    // Sembunyikan pesan terakhir.
    const revealMessage =
        document.getElementById("reveal-message");

    if (revealMessage) {
        revealMessage.classList.remove("show");
    }

    // Kembalikan tulisan petunjuk amplop.
    const instruction =
        document.getElementById("seal-instruction");

    if (instruction) {
        instruction.textContent = "Click the seal to open";
    }

    // Kembali ke halaman pembuka.
    goToSlide("opening");
}


// =====================================
// WEBSITE PERTAMA DIBUKA
// =====================================

window.addEventListener("DOMContentLoaded", function () {
    createSparkles();

    // Siapkan lagu Sempurna tanpa memutarnya otomatis.
    updateMusic("opening");
});
