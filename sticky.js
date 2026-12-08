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
          hasEntered = true;
          alignTrack();
          showSlide(i, true);
        });
        dotsWrap.appendChild(btn);
      });

      const hint = document.createElement('div');
      hint.className = 'my-fade-hint';
      hint.textContent = '往下滑動繼續 ↓';
      hint.addEventListener('click', (e) => {
        e.stopPropagation();
        alignTrack();
        if (currentIndex < slides.length - 1) {
          hasEntered = true;
          showSlide(currentIndex + 1, true);
        } else {
          hasEntered = false;
          isLocked = false;
          touchHandled = false;
          window.scrollTo({
            top: window.scrollY + track.getBoundingClientRect().bottom + 4,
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
    let hasEntered = false;
    let lastTop = track.getBoundingClientRect().top;

    function setLock(ms) {
      clearTimeout(lockTimer);
      isLocked = true;
      lockTimer = setTimeout(() => {
        isLocked = false;
      }, ms);
    }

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

      setLock(isClick ? 400 : 850);
    }

    function alignTrack() {
      const rect = track.getBoundingClientRect();
      if (Math.abs(rect.top) > 1) {
        window.scrollTo({
          top: window.scrollY + rect.top,
          behavior: 'auto',
        });
      }
    }

    // 監聽整個視窗的觸控起點（從上方其他區塊開始滑也能精準攔截）
    window.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      startY = e.touches[0].clientY;
      touchHandled = false;
    }, { passive: true });

    window.addEventListener('touchend', () => {
      touchHandled = false;
    }, { passive: true });

    window.addEventListener('touchcancel', () => {
      touchHandled = false;
    }, { passive: true });

    // 監聽整個視窗的滑動手勢
    window.addEventListener('touchmove', (e) => {
      if (e.touches.length !== 1) return;
      const rect = track.getBoundingClientRect();
      const currentY = e.touches[0].clientY;
      const diffY = startY - currentY;

      if (hasEntered || Math.abs(rect.top) <= 20) {
        if (diffY > 6) {
          if (currentIndex < slides.length - 1 || isLocked || touchHandled) {
            e.preventDefault();
            hasEntered = true;
            alignTrack();
            if (!touchHandled && !isLocked && diffY > 30 && currentIndex < slides.length - 1) {
              touchHandled = true;
              showSlide(currentIndex + 1, false);
            }
          } else {
            hasEntered = false;
          }
        } else if (diffY < -6) {
          if (currentIndex > 0 || isLocked || touchHandled) {
            e.preventDefault();
            hasEntered = true;
            alignTrack();
            if (!touchHandled && !isLocked && diffY < -30 && currentIndex > 0) {
              touchHandled = true;
              showSlide(currentIndex - 1, false);
            }
          } else {
            hasEntered = false;
          }
        }
      } else if (rect.top > 0 && rect.top < 120 && diffY > 0 && currentIndex < slides.length - 1) {
        e.preventDefault();
        hasEntered = true;
        alignTrack();
        touchHandled = true;
        showSlide(0, false);
      } else if (rect.top < 0 && rect.top > -120 && diffY < 0 && currentIndex > 0) {
        e.preventDefault();
        hasEntered = true;
        alignTrack();
        touchHandled = true;
        showSlide(slides.length - 1, false);
      }
    }, { passive: false });

    // 電腦滑鼠滾輪／觸控板攔截
    window.addEventListener('wheel', (e) => {
      const rect = track.getBoundingClientRect();

      if (hasEntered || Math.abs(rect.top) <= 25) {
        if (e.deltaY > 0) {
          if (currentIndex < slides.length - 1 || isLocked) {
            e.preventDefault();
            hasEntered = true;
            alignTrack();
            if (!isLocked && currentIndex < slides.length - 1) {
              showSlide(currentIndex + 1, false);
            }
          } else {
            hasEntered = false;
          }
        } else if (e.deltaY < 0) {
          if (currentIndex > 0 || isLocked) {
            e.preventDefault();
            hasEntered = true;
            alignTrack();
            if (!isLocked && currentIndex > 0) {
              showSlide(currentIndex - 1, false);
            }
          } else {
            hasEntered = false;
          }
        }
      } else if (rect.top > 0 && rect.top <= e.deltaY + 40 && e.deltaY > 0 && currentIndex < slides.length - 1) {
        e.preventDefault();
        hasEntered = true;
        alignTrack();
        showSlide(0, false);
      } else if (rect.top < 0 && rect.top >= e.deltaY - 40 && e.deltaY < 0 && currentIndex > 0) {
        e.preventDefault();
        hasEntered = true;
        alignTrack();
        showSlide(slides.length - 1, false);
      }
    }, { passive: false });

    // 慣性捲動防護網：任何高速捲動只要跨越卡片頂部，一律強制吸住並重置到正確張數
    window.addEventListener('scroll', () => {
      const rect = track.getBoundingClientRect();

      if (lastTop > 0 && rect.top <= 0 && currentIndex < slides.length - 1) {
        hasEntered = true;
        alignTrack();
        touchHandled = true;
        showSlide(0, false);
      } else if (lastTop < 0 && rect.top >= 0 && currentIndex > 0) {
        hasEntered = true;
        alignTrack();
        touchHandled = true;
        showSlide(slides.length - 1, false);
      } else if (hasEntered && (isLocked || (rect.top < 0 && currentIndex < slides.length - 1) || (rect.top > 0 && currentIndex > 0))) {
        alignTrack();
      }

      lastTop = track.getBoundingClientRect().top;
    }, { passive: true });

    // 初始畫面顯示第 1 張
    slides.forEach((slide, i) => slide.classList.toggle('active', i === 0));
    dots.forEach((dot, i) => dot.classList.toggle('active', i === 0));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLockedFade);
  } else {
    initLockedFade();
  }
})();
