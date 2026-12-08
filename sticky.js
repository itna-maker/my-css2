(function () {
  function initLockedFade() {
    const track = document.querySelector('.my-fade-track');
    const slides = document.querySelectorAll('.my-fade-slide');
    if (!track || !slides.length) return;

    let currentIndex = 0;
    let isLocked = false;
    let startY = 0;
    let touchHandled = false;
    let lastTop = track.getBoundingClientRect().top;

    function showSlide(index) {
      currentIndex = Math.max(0, Math.min(index, slides.length - 1));
      slides.forEach((slide, i) => {
        slide.classList.toggle('active', i === currentIndex);
      });
      // 切換後鎖定 0.7 秒，避免連續誤觸跳頁
      isLocked = true;
      setTimeout(() => {
        isLocked = false;
      }, 700);
    }

    function alignTrack() {
      const targetY = window.scrollY + track.getBoundingClientRect().top;
      if (Math.abs(window.scrollY - targetY) > 2) {
        window.scrollTo({ top: targetY, behavior: 'auto' });
      }
    }

    // 手機觸控：記錄手指碰觸起點
    track.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      startY = e.touches[0].clientY;
      touchHandled = false;
    }, { passive: true });

    // 手機觸控：鎖住畫面，單次滑動最多只切換 1 張
    track.addEventListener('touchmove', (e) => {
      if (e.touches.length !== 1) return;
      const rect = track.getBoundingClientRect();
      if (Math.abs(rect.top) > 80) return;

      const currentY = e.touches[0].clientY;
      const diffY = startY - currentY; // 正數 = 往下看下一張；負數 = 往回看上一張

      if (diffY > 8 && currentIndex < slides.length - 1) {
        e.preventDefault();
        alignTrack();
        if (!touchHandled && !isLocked && diffY > 30) {
          touchHandled = true;
          showSlide(currentIndex + 1);
        }
      } else if (diffY < -8 && currentIndex > 0) {
        e.preventDefault();
        alignTrack();
        if (!touchHandled && !isLocked && diffY < -30) {
          touchHandled = true;
          showSlide(currentIndex - 1);
        }
      }
    }, { passive: false });

    // 電腦滑鼠滾輪支援
    track.addEventListener('wheel', (e) => {
      const rect = track.getBoundingClientRect();
      if (Math.abs(rect.top) > 80) return;

      if (e.deltaY > 0 && currentIndex < slides.length - 1) {
        e.preventDefault();
        alignTrack();
        if (!isLocked) showSlide(currentIndex + 1);
      } else if (e.deltaY < 0 && currentIndex > 0) {
        e.preventDefault();
        alignTrack();
        if (!isLocked) showSlide(currentIndex - 1);
      }
    }, { passive: false });

    // 防止手指大力快速滑動時直接衝過整個區塊
    window.addEventListener('scroll', () => {
      const rect = track.getBoundingClientRect();
      if (lastTop > 0 && rect.top < 0 && rect.top > -350 && currentIndex < slides.length - 1) {
        alignTrack();
      }
      if (lastTop < 0 && rect.top > 0 && rect.top < 350 && currentIndex > 0) {
        alignTrack();
      }
      lastTop = track.getBoundingClientRect().top;
    }, { passive: true });

    showSlide(0);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLockedFade);
  } else {
    initLockedFade();
  }
})();
