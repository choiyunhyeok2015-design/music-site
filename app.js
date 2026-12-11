const tracks = [
  { title: 'Sunlit Window', artist: 'Mina Sol', mix: '오늘의 믹스', genre: '인디', art: 'art-sun', symbol: '☼', cover: 'cover-1', duration: 222 },
  { title: 'Soft Focus', artist: 'June Park', mix: '편안한 오후', genre: '앰비언트', art: 'art-soft', symbol: '◌', cover: 'cover-2', duration: 198 },
  { title: 'Little by Little', artist: 'The Greenhouse', mix: '인디 발견', genre: '인디', art: 'art-groove', symbol: '✳', cover: 'cover-3', duration: 245 },
  { title: 'Blue Hour', artist: 'Cleo June', mix: '집중 모드', genre: '재즈', art: 'art-blue', symbol: '☾', cover: 'cover-4', duration: 207 },
  { title: 'Afterglow', artist: 'Noah Vale', mix: '밤의 온도', genre: '팝', art: 'art-night', symbol: '◒', cover: 'cover-5', duration: 231 },
  { title: 'Daybreak, Slowly', artist: 'Hana Reed', mix: '어쿠스틱 산책', genre: '팝', art: 'art-dawn', symbol: '〰', cover: 'cover-6', duration: 214 }
];

const grid = document.querySelector('#album-grid');
const search = document.querySelector('#search');
const emptyState = document.querySelector('#empty-state');
const playToggle = document.querySelector('#play-toggle');
const progress = document.querySelector('#progress');
let selectedFilter = 'all';
let currentTrack = 0;
let isPlaying = false;
let elapsed = 0;

function formatTime(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function renderTracks() {
  const query = search.value.trim().toLocaleLowerCase();
  const visible = tracks.map((track, index) => ({ track, index })).filter(({ track }) => {
    const matchesGenre = selectedFilter === 'all' || track.genre === selectedFilter;
    const matchesQuery = `${track.title} ${track.artist} ${track.mix} ${track.genre}`.toLocaleLowerCase().includes(query);
    return matchesGenre && matchesQuery;
  });

  grid.innerHTML = visible.map(({ track, index }) => `
    <article class="album-card">
      <div class="album-art ${track.art}"><span>${track.symbol}</span></div>
      <h3>${track.title}</h3><p>${track.artist} · ${track.genre}</p>
      <button class="card-play" data-track="${index}" aria-label="${track.title} 재생">▶</button>
    </article>`).join('');
  emptyState.hidden = visible.length > 0;
}

function selectTrack(index, autoplay = true) {
  currentTrack = index;
  elapsed = 0;
  const track = tracks[index];
  document.querySelector('#now-title').textContent = track.title;
  document.querySelector('#now-artist').textContent = `${track.artist} · ${track.mix}`;
  const cover = document.querySelector('#now-cover');
  cover.className = `mini-cover ${track.cover}`;
  cover.textContent = track.symbol;
  document.querySelector('#duration').textContent = formatTime(track.duration);
  progress.value = '0';
  isPlaying = autoplay;
  updatePlayback();
}

function updatePlayback() {
  playToggle.textContent = isPlaying ? 'Ⅱ' : '▶';
  playToggle.setAttribute('aria-label', isPlaying ? '일시 정지' : '재생');
}

grid.addEventListener('click', event => {
  const button = event.target.closest('[data-track]');
  if (button) selectTrack(Number(button.dataset.track));
});
document.querySelectorAll('[data-track]').forEach(button => {
  if (button.closest('#album-grid')) return;
  button.addEventListener('click', () => selectTrack(Number(button.dataset.track)));
});
search.addEventListener('input', renderTracks);
document.querySelectorAll('.filter-chip').forEach(button => {
  button.addEventListener('click', () => {
    selectedFilter = button.dataset.filter;
    document.querySelector('.filter-chip.selected').classList.remove('selected');
    button.classList.add('selected');
    renderTracks();
  });
});
playToggle.addEventListener('click', () => {
  isPlaying = !isPlaying;
  updatePlayback();
});
progress.addEventListener('input', () => {
  elapsed = Math.round(Number(progress.value) / 100 * tracks[currentTrack].duration);
  document.querySelector('#elapsed').textContent = formatTime(elapsed);
});
document.querySelector('.like-button').addEventListener('click', event => {
  const button = event.currentTarget;
  const liked = button.classList.toggle('liked');
  button.textContent = liked ? '♥' : '♡';
  button.setAttribute('aria-label', liked ? '좋아요 취소' : '좋아요');
});

document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    document.querySelector('.nav-link.active')?.classList.remove('active');
    link.classList.add('active');
  });
});

setInterval(() => {
  if (!isPlaying) return;
  elapsed = elapsed >= tracks[currentTrack].duration ? 0 : elapsed + 1;
  const duration = tracks[currentTrack].duration;
  progress.value = String(Math.round(elapsed / duration * 100));
  document.querySelector('#elapsed').textContent = formatTime(elapsed);
}, 1000);

renderTracks();
