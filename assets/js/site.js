// Copy-to-clipboard for BibTeX blocks, and pause looping clips that are off screen.
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.copy').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const pre = btn.parentElement.querySelector('pre');
      try {
        await navigator.clipboard.writeText(pre.innerText.trim());
        btn.textContent = 'Copied';
      } catch (e) {
        btn.textContent = 'Select & copy';
      }
      setTimeout(() => { btn.textContent = 'Copy'; }, 1600);
    });
  });

  const loops = document.querySelectorAll('video[data-loop]');
  const tryPlay = (v) => { v.muted = true; v.play().catch(() => {}); };
  loops.forEach((v) => {
    v.muted = true;
    // Retry once data arrives, in case the first play() came before the clip could start.
    v.addEventListener('canplay', () => { if (v.paused && v.dataset.visible === '1') tryPlay(v); });
  });
  if (!('IntersectionObserver' in window)) { loops.forEach(tryPlay); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      target.dataset.visible = isIntersecting ? '1' : '0';
      if (isIntersecting) { tryPlay(target); } else { target.pause(); }
    });
  }, { threshold: 0.15 });
  loops.forEach((v) => io.observe(v));
});
