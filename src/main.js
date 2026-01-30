import './style.css';

// Configuration
const CONFIG = {
  frameCount: {
    car1: 26,
    car2: 40,
    car3: 40
  },
  totalFrames: 106,
  assetsPath: '/assets/',
  filePrefix: 'ezgif-frame-',
  fileExtension: '.jpg'
};

// State
const state = {
  images: [],
  loadedCount: 0,
  currentFrame: 0,
  isLoading: true
};

// DOM Elements
const elements = {
  canvas: document.getElementById('car-canvas'),
  loader: document.getElementById('loader'),
  progress: document.getElementById('progress'),
  track: document.getElementById('reveal-track'),
};

const ctx = elements.canvas.getContext('2d');

/**
 * Generates the full path for a given global frame index (0-based).
 */
function getImagePath(globalIndex) {
  let folder = '';
  let localIndex = 0;

  // Frame mapping logic
  if (globalIndex < CONFIG.frameCount.car1) {
    folder = 'car1';
    localIndex = globalIndex + 1; // 1-based frames
  } else if (globalIndex < CONFIG.frameCount.car1 + CONFIG.frameCount.car2) {
    folder = 'car2';
    localIndex = globalIndex - CONFIG.frameCount.car1 + 1;
  } else {
    folder = 'car3';
    localIndex = globalIndex - (CONFIG.frameCount.car1 + CONFIG.frameCount.car2) + 1;
  }

  const paddedIndex = String(localIndex).padStart(3, '0');
  return `${CONFIG.assetsPath}${folder}/${CONFIG.filePrefix}${paddedIndex}${CONFIG.fileExtension}`;
}

/**
 * Preload all images
 */
function preloadImages() {
  for (let i = 0; i < CONFIG.totalFrames; i++) {
    const img = new Image();
    img.src = getImagePath(i);
    img.onload = () => {
      state.loadedCount++;
      const percent = Math.floor((state.loadedCount / CONFIG.totalFrames) * 100);
      elements.progress.innerText = `${percent}%`;

      if (state.loadedCount === CONFIG.totalFrames) {
        startExperience();
      }
    };
    img.onerror = () => {
      console.error(`Failed to load frame ${i}: ${img.src}`);
      state.loadedCount++;
      if (state.loadedCount === CONFIG.totalFrames) {
        startExperience();
      }
    }
    state.images.push(img);
  }
}

/**
 * Draw the current frame to canvas, maintaining aspect ratio (cover)
 */
function drawFrame(index) {
  if (index < 0) index = 0;
  if (index >= CONFIG.totalFrames) index = CONFIG.totalFrames - 1;

  const img = state.images[index];
  if (!img) return;

  const canvas = elements.canvas;
  const cw = canvas.width;
  const ch = canvas.height;

  // Calculate cover dimensions
  const imgRatio = img.width / img.height;
  const canvasRatio = cw / ch;

  let dw, dh, dx, dy;

  if (canvasRatio > imgRatio) {
    dw = cw;
    dh = cw / imgRatio;
  } else {
    dh = ch;
    dw = ch * imgRatio;
  }

  dx = (cw - dw) / 2;
  dy = (ch - dh) / 2;

  ctx.clearRect(0, 0, cw, ch);
  ctx.drawImage(img, dx, dy, dw, dh);
}

/**
 * Handle Window Resize
 */
function resizeCanvas() {
  elements.canvas.width = window.innerWidth;
  elements.canvas.height = window.innerHeight;
  drawFrame(state.currentFrame);
}

/**
 * Start the experience loop
 */
function startExperience() {
  state.isLoading = false;

  elements.loader.style.opacity = '0';
  setTimeout(() => {
    elements.loader.style.display = 'none';
  }, 800);

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  window.requestAnimationFrame(updateScroll);
}

/**
 * Main Animation Loop
 */
function updateScroll() {
  if (state.isLoading) return;

  const trackRect = elements.track.getBoundingClientRect();

  // The track height logic needs to be mindful of its own height vs viewport
  // trackRect.top goes from 0 to -[height - viewport]

  // Calculate total scrollable distance of the track
  const trackDistance = trackRect.height - window.innerHeight;

  // Current scroll position relative to track start
  const scrollTop = -trackRect.top;

  let progress = scrollTop / trackDistance;

  // Clamp
  if (progress < 0) progress = 0;
  if (progress > 1) progress = 1;

  const frameIndex = Math.min(
    CONFIG.totalFrames - 1,
    Math.floor(progress * CONFIG.totalFrames)
  );

  if (frameIndex !== state.currentFrame) {
    state.currentFrame = frameIndex;
    drawFrame(frameIndex);
  }

  // No updateSections() call needed anymore as content is below flow

  window.requestAnimationFrame(updateScroll);
}

// Init
preloadImages();
