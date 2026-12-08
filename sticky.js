(function () {
  function initFadeScroll() {
    const track = document.querySelector('.my-fade-track');
    const stage = document.querySelector('.my-fade-stage');
    const slides = document.querySelectorAll('.my-fade-slide');
    if (!track || !stage || !slides.length) return;

    function updateSlide() {
      const rect = track.getBoundingClientRect();
      const scrollable = track.offsetHeight - stage.offsetHeight;
      if (scrollable <= 0) return;

      const progress = Math.min(Math.max(-rect.top / scrollable, 0), 1);
      // 依照總張數自動均分切換時機
      const index = Math.min(
        Math.floor(progress * slides.length),
        slides.length - 1
      );

      slides.forEach((slide, i) => {
        slide.classList.toggle('active', i === index);
      });
    }

    window.addEventListener('scroll', updateSlide, { passive: true });
    window.addEventListener('resize', updateSlide);
    updateSlide();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFadeScroll);
  } else {
    initFadeScroll();
  }
})();
