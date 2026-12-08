(function () {
  function initLockedFade() {
    const track = document.querySelector('.my-fade-track');
    const stage = document.querySelector('.my-fade-stage');
    const slides = document.querySelectorAll('.my-fade-slide');
    if (!track || !stage || !slides.length) return;

    // 自動建立進度小圓點與「往下滑動繼續」提示
    let controls = stage.querySelector('.my-fade-controls');
    if (!controls) {
      controls = document.createElement('div');
      controls.className = 'my-fade-controls';

      const dotsWrap = document.createElement('div');
      dotsWrap.className = 'my-fade-dots';

      slides.forEach((_, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'my-fade-dot' + (i === 0 ? ' active' : '');
        btn.setAttribute('aria-label', '切換至第 ' + (i + 1) + ' 張');
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          showSlide(i, true);
        });
        dotsWrap.appendChild(btn);
      });

      const hint = document.createElement('div');
      hint.className = 'my-fade-hint';
      hint.textContent = '往下滑動繼續 ↓';
      hint.addEventListener('click', (e) => {
        e.stopPropagation();
        if (currentIndex < slides.length - 1) {
          showSlide(currentIndex + 1, true);
        } else {
          window.scrollTo({
            top: window.scrollY + track.getBoundingClientRect().bottom,
            behavior: 'smooth',
          });
        }
      });

      controls.appendChild(dotsWrap);
      controls.appendChild(hint);
      stage.appendChild(controls);
    }

    const dots = controls.querySelectorAll('.my-fade-dot');
    const hintEl = controls.querySelector('.my-fade-hint');

    let currentIndex = 0;
    let isLocked = false;
    let lockTimer = null;
    let startY = 0;
    let touchHandled = false;
    let lastTop = track.getBoundingClientRect().top;

    function showSlide(index, isClick) {
      currentIndex = Math.max(0, Math.min(index, slides.length - 1));
      slides.forEach((slide, i) => {
        slide.classList.toggle('active', i === currentIndex);
      });
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === currentIndex);
      });

      if (hintEl) {
        hintEl.textContent =
          currentIndex === slides.length - 1
            ? '繼續往下滑動瀏覽 ↓'
            : '往下滑動繼續 ↓';
      }

      // 切換後鎖定 0.85 秒（點擊圓點鎖定 0.4 秒），確保最後一張不會被慣性滑走
      clearTimeout(lockTimer);
      isLocked = true;
      lockTimer = setTimeout(() => {
        isLocked = false;
      }, isClick ? 400 : 850);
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

    // 手指離開螢幕後，才允許下一次手勢解鎖離開最後一張
    track.addEventListener('touchend', () => {
      touchHandled = false;
    }, { passive: true });

    track.addEventListener('touchcancel', () => {
      touchHandled = false;
    }, { passive: true });

    // 手機觸控：切到最後一張時也會先吸收當次手勢，需再滑一次才往下走
    track.addEventListener('touchmove', (e) => {
      if (e.touches.length !== 1) return;
      const rect = track.getBoundingClientRect();
      if (Math.abs(rect.top) > 80) return;

      const currentY = e.touches[0].clientY;
      const diffY = startY - currentY;

      if (diffY > 8) {
        if (currentIndex < slides.length - 1 || isLocked || touchHandled) {
          e.preventDefault();
          alignTrack();
          if (!touchHandled && !isLocked && diffY > 30 && currentIndex < slides.length - 1) {
            touchHandled = true;
            showSlide(currentIndex + 1, false);
          }
        }
      } else if (diffY < -8) {
        if (currentIndex > 0 || isLocked || touchHandled) {
          e.preventDefault();
          alignTrack();
          if (!touchHandled && !isLocked && diffY < -30 && currentIndex > 0) {
            touchHandled = true;
            showSlide(currentIndex - 1, false);
          }
        }
      }
    }, { passive: false });

    // 電腦滑鼠滾輪／觸控板：吸收切換到最後一張時的剩餘慣性
    track.addEventListener('wheel', (e) => {
      const rect = track.getBoundingClientRect();
      if (Math.abs(rect.top) > 80) return;

      if (e.deltaY > 0) {
        if (currentIndex < slides.length - 1 || isLocked) {
          e.preventDefault();
          alignTrack();
          if (!isLocked && currentIndex < slides.length - 1) {
            showSlide(currentIndex + 1, false);
          }
        }
      } else if (e.deltaY < 0) {
        if (currentIndex > 0 || isLocked) {
          e.preventDefault();
          alignTrack();
          if (!isLocked && currentIndex > 0) {
            showSlide(currentIndex - 1, false);
          }
        }
      }
    }, { passive: false });

    // 防止快速滑動時直接衝過整個區塊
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

    showSlide(0, true);
    isLocked = false;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLockedFade);
  } else {
    initLockedFade();
  }
})();
