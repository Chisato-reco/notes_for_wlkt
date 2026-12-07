(function () {
  // Theme toggle
  var themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      var next = isDark ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try {
        localStorage.setItem('wlkt-theme', next);
      } catch (e) {}
    });
  }

  // Mobile sidebar drawer
  var menuBtn = document.getElementById('mobile-menu-btn');
  var sidebar = document.getElementById('sidebar');
  var backdrop = document.getElementById('sidebar-backdrop');
  function closeSidebar() {
    if (sidebar) sidebar.classList.remove('open');
    if (backdrop) backdrop.classList.remove('open');
  }
  if (menuBtn && sidebar && backdrop) {
    menuBtn.addEventListener('click', function () {
      sidebar.classList.toggle('open');
      backdrop.classList.toggle('open');
    });
    backdrop.addEventListener('click', closeSidebar);
  }

  // Course accordion toggles
  var courseToggles = document.querySelectorAll('[data-course-toggle]');
  courseToggles.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var group = btn.closest('.course-group');
      if (group) group.classList.toggle('collapsed');
    });
  });

  // Home page inline course & text filtering
  var filterPills = document.querySelectorAll('[data-filter-course]');
  var inlineInput = document.getElementById('inline-filter-input');
  var noteCards = document.querySelectorAll('#home-note-list .note-card');
  var activeCourse = 'ALL';

  function applyHomeFilter() {
    var q = inlineInput ? inlineInput.value.trim().toLowerCase() : '';
    noteCards.forEach(function (card) {
      var course = card.getAttribute('data-course') || '';
      var hay = card.getAttribute('data-search') || '';
      var courseOk = activeCourse === 'ALL' || course === activeCourse;
      var queryOk = !q || hay.indexOf(q) !== -1;
      card.style.display = courseOk && queryOk ? 'block' : 'none';
    });
  }

  filterPills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      filterPills.forEach(function (p) {
        p.classList.remove('active');
      });
      pill.classList.add('active');
      activeCourse = pill.getAttribute('data-filter-course') || 'ALL';
      applyHomeFilter();
    });
  });

  if (inlineInput) {
    inlineInput.addEventListener('input', applyHomeFilter);
  }

  // PDF fullscreen toggle
  var pdfFsBtn = document.getElementById('pdf-fullscreen-btn');
  var pdfWrap = document.getElementById('pdf-frame-wrap');
  if (pdfFsBtn && pdfWrap) {
    pdfFsBtn.addEventListener('click', function () {
      var isFs = pdfWrap.classList.toggle('fullscreen');
      pdfFsBtn.textContent = isFs ? '退出全屏' : '全屏';
    });
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && pdfWrap.classList.contains('fullscreen')) {
        pdfWrap.classList.remove('fullscreen');
        pdfFsBtn.textContent = '全屏';
      }
    });
  }

  // Search Modal (Ctrl+K / /)
  var searchModal = document.getElementById('search-modal');
  var searchTrigger = document.getElementById('search-trigger');
  var searchClose = document.getElementById('search-modal-close');
  var searchInput = document.getElementById('search-modal-input');
  var searchResultsEl = document.getElementById('search-results');
  var searchData = null;
  var selectedIdx = 0;

  function loadSearchData() {
    if (searchData) return Promise.resolve(searchData);
    var url = document.body.getAttribute('data-search-url') || '/search.json';
    return fetch(url)
      .then(function (r) {
        return r.json();
      })
      .then(function (data) {
        searchData = Array.isArray(data) ? data : [];
        return searchData;
      })
      .catch(function () {
        return [];
      });
  }

  function renderResults(items) {
    if (!searchResultsEl) return;
    if (!items.length) {
      searchResultsEl.innerHTML = '<div class="empty-state">没有找到匹配的笔记</div>';
      return;
    }
    searchResultsEl.innerHTML = items
      .map(function (item, idx) {
        var cat = (item.categories && item.categories[0]) || '';
        var typeLabel = item.note_type === 'pdf' ? 'PDF' : 'MD';
        return (
          '<a class="search-result-item ' +
          (idx === selectedIdx ? 'selected' : '') +
          '" href="' +
          item.url +
          '">' +
          '<div>' +
          '<div class="search-result-title">' +
          escapeHtml(item.title) +
          '</div>' +
          '<div class="search-result-sub">' +
          escapeHtml(cat) +
          (item.file_size ? ' · ' + escapeHtml(item.file_size) : '') +
          '</div>' +
          '</div>' +
          '<span class="badge-type ' +
          (item.note_type === 'pdf' ? 'pdf' : '') +
          '">' +
          typeLabel +
          '</span>' +
          '</a>'
        );
      })
      .join('');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function filterSearch() {
    if (!searchData) return;
    var q = (searchInput ? searchInput.value : '').trim().toLowerCase();
    var matched = !q
      ? searchData.slice(0, 10)
      : searchData.filter(function (item) {
          var hay = [
            item.title,
            (item.categories || []).join(' '),
            (item.tags || []).join(' '),
            item.summary,
            item.content,
          ]
            .join(' ')
            .toLowerCase();
          return hay.indexOf(q) !== -1;
        });
    selectedIdx = 0;
    renderResults(matched.slice(0, 12));
  }

  function openSearch() {
    if (!searchModal) return;
    searchModal.classList.remove('hidden');
    searchModal.setAttribute('aria-hidden', 'false');
    if (searchInput) {
      searchInput.value = '';
      setTimeout(function () {
        searchInput.focus();
      }, 20);
    }
    loadSearchData().then(filterSearch);
  }

  function closeSearch() {
    if (!searchModal) return;
    searchModal.classList.add('hidden');
    searchModal.setAttribute('aria-hidden', 'true');
  }

  if (searchTrigger) searchTrigger.addEventListener('click', openSearch);
  if (searchClose) searchClose.addEventListener('click', closeSearch);
  if (searchModal) {
    searchModal.addEventListener('click', function (e) {
      if (e.target === searchModal) closeSearch();
    });
  }
  if (searchInput) {
    searchInput.addEventListener('input', filterSearch);
    searchInput.addEventListener('keydown', function (e) {
      var links = searchResultsEl ? searchResultsEl.querySelectorAll('.search-result-item') : [];
      if (e.key === 'Escape') {
        closeSearch();
      } else if (e.key === 'ArrowDown' && links.length) {
        e.preventDefault();
        selectedIdx = Math.min(selectedIdx + 1, links.length - 1);
        links.forEach(function (el, i) {
          el.classList.toggle('selected', i === selectedIdx);
        });
      } else if (e.key === 'ArrowUp' && links.length) {
        e.preventDefault();
        selectedIdx = Math.max(selectedIdx - 1, 0);
        links.forEach(function (el, i) {
          el.classList.toggle('selected', i === selectedIdx);
        });
      } else if (e.key === 'Enter' && links[selectedIdx]) {
        e.preventDefault();
        window.location.href = links[selectedIdx].getAttribute('href');
      }
    });
  }

  window.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
    } else if (
      e.key === '/' &&
      searchModal &&
      searchModal.classList.contains('hidden') &&
      document.activeElement &&
      document.activeElement.tagName !== 'INPUT' &&
      document.activeElement.tagName !== 'TEXTAREA'
    ) {
      e.preventDefault();
      openSearch();
    }
  });
})();
