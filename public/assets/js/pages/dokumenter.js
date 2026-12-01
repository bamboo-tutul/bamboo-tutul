(() => {
  const store = window.BambooStore;
  const track = document.getElementById('documentarySteps');
  const template = document.getElementById('documentaryStepTemplate');
  const nav = document.getElementById('documentaryStepsNav');
  const count = document.getElementById('documentaryStepsCount');
  const prevButton = nav.querySelector('[data-step-prev]');
  const nextButton = nav.querySelector('[data-step-next]');
  const videoSection = document.getElementById('documentaryVideoSection');
  const video = document.getElementById('documentaryVideo');
  const videoToggle = document.getElementById('documentaryVideoToggle');
  const videoPanel = document.getElementById('documentaryVideoPanel');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = (number) => String(number).padStart(2, '0');

  if (!store) {
    console.error('store-data.js harus dimuat sebelum dokumenter.js.');
    return;
  }

  function createStep(step, index) {
    const item = template.content.firstElementChild.cloneNode(true);
    item.querySelector('.documentary-step-number').textContent = pad(index + 1);
    item.querySelector('h3').textContent = step.title;
    item.querySelector('p').textContent = step.description;
    item.querySelector('p').hidden = !step.description;
    return item;
  }

  // Video tersembunyi sampai tombol diklik. Panel terbuka dengan animasi, thumbnail tampil lebih dulu,
  // lalu pemutar YouTube dimuat setelah animasi selesai agar gerakannya tetap halus. Menutup panel menghentikan video.
  // Teks tombol dan keterangan bingkai dari admin; jika kosong, teks bawaan di HTML tetap dipakai.
  function applyVideoTexts(site) {
    const label = videoToggle.querySelector('.documentary-video-toggle-label');
    const hint = videoToggle.querySelector('.documentary-video-toggle-hint');
    const caption = videoSection.querySelector('.documentary-video-frame-caption');
    if (site.documentaryVideoLabel) {
      label.dataset.labelOpen = site.documentaryVideoLabel;
      label.textContent = site.documentaryVideoLabel;
    }
    if (site.documentaryVideoHint) hint.textContent = site.documentaryVideoHint;
    if (site.documentaryVideoCaption) caption.textContent = site.documentaryVideoCaption;
    // Petunjuk dan keterangan boleh dihapus di admin dengan mengisi tanda "-".
    hint.hidden = site.documentaryVideoHint === '-';
    caption.hidden = site.documentaryVideoCaption === '-';
  }

  function setupVideo(videoId) {
    if (!videoId) return;
    const thumbnail = video.querySelector('.documentary-video-thumb');
    const label = videoToggle.querySelector('.documentary-video-toggle-label');
    let loadTimer = 0;

    thumbnail.addEventListener('load', () => {
      // YouTube mengirim gambar abu-abu 120px jika versi resolusi tinggi tidak tersedia.
      if (thumbnail.naturalWidth <= 120) thumbnail.src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
    });

    function loadPlayer() {
      if (video.querySelector('iframe')) return;
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1`;
      iframe.title = 'Video proses pembuatan';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.addEventListener('load', () => video.classList.add('is-playing'));
      video.append(iframe);
    }

    function setOpen(open) {
      window.clearTimeout(loadTimer);
      videoToggle.setAttribute('aria-expanded', String(open));
      videoSection.classList.toggle('is-open', open);
      videoPanel.inert = !open;
      label.textContent = open ? label.dataset.labelClose : label.dataset.labelOpen;
      if (open) {
        if (!thumbnail.src) thumbnail.src = `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;
        loadTimer = window.setTimeout(loadPlayer, reduceMotion ? 0 : 750);
      } else {
        // Hapus pemutar setelah panel tertutup agar suara berhenti dan halaman kembali ringan.
        loadTimer = window.setTimeout(() => {
          video.classList.remove('is-playing');
          video.querySelector('iframe')?.remove();
        }, reduceMotion ? 0 : 600);
      }
    }

    videoToggle.addEventListener('click', () => setOpen(videoToggle.getAttribute('aria-expanded') !== 'true'));
    videoSection.hidden = false;
  }

  // Animasi muncul: langkah dan tombol video naik perlahan bergantian.
  // Berlaku saat halaman di-scroll maupun saat slider langkah digeser.
  function setupReveal(elements) {
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    document.documentElement.classList.add('reveal-ready');
    const observer = new IntersectionObserver((entries) => {
      entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => (a.boundingClientRect.top - b.boundingClientRect.top) || (a.boundingClientRect.left - b.boundingClientRect.left))
        .forEach((entry, order) => {
          entry.target.style.setProperty('--reveal-delay', `${Math.min(order, 4) * 0.09}s`);
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
    }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
    elements.forEach((element) => observer.observe(element));
  }

  // Slider: tampil 4 langkah (2 di tablet); tombol muncul hanya jika langkah lebih banyak dari yang muat.
  function updateNav() {
    const items = track.children;
    const overflow = track.scrollWidth > track.clientWidth + 2;
    nav.hidden = !overflow;
    if (!overflow || items.length === 0) return;
    const stepWidth = items[0].getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const perView = Math.max(1, Math.round((track.clientWidth + gap) / (stepWidth + gap)));
    const first = Math.round(track.scrollLeft / (stepWidth + gap));
    count.textContent = `${pad(first + 1)}–${pad(Math.min(first + perView, items.length))} / ${pad(items.length)}`;
    prevButton.disabled = track.scrollLeft <= 2;
    nextButton.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  }

  prevButton.addEventListener('click', () => track.scrollBy({ left: -track.clientWidth, behavior: reduceMotion ? 'auto' : 'smooth' }));
  nextButton.addEventListener('click', () => track.scrollBy({ left: track.clientWidth, behavior: reduceMotion ? 'auto' : 'smooth' }));
  track.addEventListener('scroll', () => window.requestAnimationFrame(updateNav), { passive: true });
  window.addEventListener('resize', updateNav);

  store.ready.then(({ site }) => {
    if (site.documentarySteps.length > 0) track.replaceChildren(...site.documentarySteps.map(createStep));
    track.scrollLeft = 0; // jangan pakai posisi geser lama yang dipulihkan browser saat reload
    applyVideoTexts(site);
    setupVideo(site.documentaryVideoId);
    setupReveal([...(site.documentaryVideoId ? [videoToggle] : []), ...track.children]);
    updateNav();
  }).catch(() => {
    // Data gagal dimuat: langkah statis di HTML tetap tampil, tanpa video.
    updateNav();
  });
})();
