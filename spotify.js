const songs = [
    { id: 1, name: "Bandeya", artist: "Various Artist", cover: "images/bandeya.jfif", src: "songs/bandeya.mpeg" },
    { id: 2, name: "Gal Godiyan", artist: "Various Artist", cover: "images/galgodiyan.jpg", src: "songs/galgodiyan.mpeg" },
    { id: 3, name: "Ishq Hai Junoon Hai", artist: "Various Artist", cover: "images/ishqhaijunoonhai.jpg", src: "songs/ishqhaijunoonhai.mpeg" },
    { id: 4, name: "Kashish", artist: "Various Artist", cover: "images/kashish.jpg", src: "songs/kashish.mp4" },
    { id: 5, name: "Mahosathtare", artist: "Various Artist", cover: "images/mahusathtare.jpg", src: "songs/mahosathtare.mpeg" },
    { id: 6, name: "Saj De Bichawa", artist: "Various Artist", cover: "images/sajdebichawave.jpg", src: "songs/sajdebichawave.mpeg" },
    { id: 7, name: "Sanam Tere Kasam", artist: "Various Artist", cover: "images/sanamterikasam.jpg", src: "songs/sanamterikasam.mpeg" },
    { id: 8, name: "Sau Asmaan", artist: "Various Artist", cover: "images/sauasmaan.jpg", src: "songs/sauasmaan.mpeg" },
    { id: 9, name: "Saware", artist: "Various Artist", cover: "images/saware.jpg", src: "songs/saware.mpeg" },
    { id: 10, name: "Tumhehu Bindu", artist: "Various Artist", cover: "images/tumhehubindu.jfif", src: "songs/tumhehubindu.mpeg" }
];

let currentSong = 0;
const audio = document.getElementById('audio');
const playBtn = document.getElementById('play-btn');
const albumArt = document.getElementById('album-art');

// Render cards
function renderCards() {
    const container = document.getElementById('made-for-you');
    container.innerHTML = ''; // Clear existing cards
    
    songs.forEach((song, index) => {
        const card = document.createElement('div');
        card.className = 'card';
        if (index === currentSong && !audio.paused) {
            card.classList.add('currently-playing');
        }
        card.innerHTML = `
      <img src="${song.cover}" alt="${song.name}">
      <h3>${song.name}</h3>
      <p>${song.artist}</p>
      ${index === currentSong && !audio.paused ? '<div class="playing-indicator"><i class="fas fa-volume-up"></i> Playing</div>' : ''}
    `;
        card.onclick = () => playSong(song);
        container.appendChild(card);
    });
}

// Play song
function playSong(song) {
    const songIndex = songs.findIndex(s => s.id === song.id);
    
    // If clicking the same song that's currently playing, just toggle play/pause
    if (songIndex === currentSong && audio.src.includes(song.src)) {
        if (audio.paused) {
            audio.play().then(() => {
                playBtn.classList.replace('fa-play-circle', 'fa-pause-circle');
                albumArt.classList.add('playing');
                updatePlayingIndicator();
            }).catch(error => {
                console.error('Error playing audio:', error);
            });
        } else {
            audio.pause();
            playBtn.classList.replace('fa-pause-circle', 'fa-play-circle');
            albumArt.classList.remove('playing');
            updatePlayingIndicator();
        }
        return;
    }
    
    // Load and play new song
    currentSong = songIndex;
    audio.src = song.src;
    document.getElementById('song-name').textContent = song.name;
    document.getElementById('artist-name').textContent = song.artist;
    document.getElementById('album-art').src = song.cover;
    
    // Force play immediately
    audio.load(); // Load the audio
    audio.play().then(() => {
        playBtn.classList.replace('fa-play-circle', 'fa-pause-circle');
        albumArt.classList.add('playing');
        updatePlayingIndicator();
    }).catch(error => {
        console.error('Error playing audio:', error);
        // Try again after a short delay
        setTimeout(() => {
            audio.play().then(() => {
                playBtn.classList.replace('fa-play-circle', 'fa-pause-circle');
                albumArt.classList.add('playing');
                updatePlayingIndicator();
            }).catch(err => console.error('Retry failed:', err));
        }, 100);
    });
}

// Controls
playBtn.addEventListener('click', () => {
    if (audio.paused) {
        audio.play();
        playBtn.classList.replace('fa-play-circle', 'fa-pause-circle');
        albumArt.classList.add('playing');
    } else {
        audio.pause();
        playBtn.classList.replace('fa-pause-circle', 'fa-play-circle');
        albumArt.classList.remove('playing');
    }
    updatePlayingIndicator();
});

document.getElementById('next-btn').onclick = () => {
    currentSong = (currentSong + 1) % songs.length;
    playSong(songs[currentSong]);
};

document.getElementById('prev-btn').onclick = () => {
    currentSong = (currentSong - 1 + songs.length) % songs.length;
    playSong(songs[currentSong]);
};

// Progress bar
const progress = document.getElementById('progress');
const timeDisplay = document.getElementById('time');

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

audio.ontimeupdate = () => {
    if (audio.duration) {
        progress.value = (audio.currentTime / audio.duration) * 100;
        timeDisplay.textContent = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
    }
};

progress.oninput = () => {
    if (audio.duration) {
        audio.currentTime = (progress.value / 100) * audio.duration;
    }
};

// Handle song end
audio.onended = () => {
    // Auto play next song
    currentSong = (currentSong + 1) % songs.length;
    playSong(songs[currentSong]);
};

// Handle audio loading
audio.onloadedmetadata = () => {
    timeDisplay.textContent = `0:00 / ${formatTime(audio.duration)}`;
};

// Like button
document.getElementById('like-btn').onclick = function () {
    this.classList.toggle('liked');
    this.style.color = this.classList.contains('liked') ? '#1db954' : 'white';
};

// Volume control
const volumeSlider = document.getElementById('volume-slider');
volumeSlider.oninput = () => {
    audio.volume = volumeSlider.value / 100;
};

// Set initial volume
audio.volume = 0.8;

// Update playing indicator
function updatePlayingIndicator() {
    renderCards();
}

// Search
document.getElementById('search-input').addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    document.querySelectorAll('.card').forEach(card => {
        card.style.display = card.textContent.toLowerCase().includes(term) ? 'block' : 'none';
    });
});

// Initialize
renderCards();