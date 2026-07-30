document.addEventListener('DOMContentLoaded', () => {
  const coachListEl = document.getElementById('coachList');
  const searchInput = document.getElementById('searchInput');
  const exportCsvBtn = document.getElementById('exportCsvBtn');
  const clearAllBtn = document.getElementById('clearAllBtn');

  let currentCoaches = {};

  function renderCoaches(filterText = '') {
    coachListEl.innerHTML = '';
    const keys = Object.keys(currentCoaches);

    const filteredKeys = keys.filter(id => {
      const coach = currentCoaches[id];
      return coach.name.toLowerCase().includes(filterText.toLowerCase()) ||
             coach.title.toLowerCase().includes(filterText.toLowerCase());
    });

    if (filteredKeys.length === 0) {
      coachListEl.innerHTML = `<div class="empty-state">No coaches shortlisted yet.<br>Visit TrainerDB to add coaches!</div>`;
      return;
    }

    filteredKeys.forEach(id => {
      const coach = currentCoaches[id];
      const card = document.createElement('div');
      card.className = 'coach-card';

      card.innerHTML = `
        <div class="coach-header">
          <span>${coach.name} <small>(${coach.title})</small></span>
          <button class="btn btn-danger" data-remove="${id}">✕</button>
        </div>
        <div class="coach-meta">Rate: ${coach.price} | Saved: ${coach.savedAt}</div>
        <textarea class="note-input" data-id="${id}" placeholder="Add private note (e.g. Trial lesson booked)...">${coach.notes || ''}</textarea>
      `;

      coachListEl.appendChild(card);
    });

    // Attach Event Listeners for Notes and Remove
    document.querySelectorAll('.note-input').forEach(textarea => {
      textarea.addEventListener('change', (e) => {
        const id = e.target.dataset.id;
        currentCoaches[id].notes = e.target.value;
        chrome.storage.local.set({ shortlistedCoaches: currentCoaches });
      });
    });

    document.querySelectorAll('[data-remove]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.dataset.remove;
        delete currentCoaches[id];
        chrome.storage.local.set({ shortlistedCoaches: currentCoaches }, () => renderCoaches(searchInput.value));
      });
    });
  }

  // Load Data
  chrome.storage.local.get(['shortlistedCoaches'], (result) => {
    currentCoaches = result.shortlistedCoaches || {};
    renderCoaches();
  });

  // Search Filter
  searchInput.addEventListener('input', (e) => renderCoaches(e.target.value));

  // Export CSV
  exportCsvBtn.addEventListener('click', () => {
    const keys = Object.keys(currentCoaches);
    if (keys.length === 0) return alert('No data to export!');

    let csvContent = "data:text/csv;charset=utf-8,Name,Title,Price,Profile URL,Notes\n";
    keys.forEach(id => {
      const c = currentCoaches[id];
      csvContent += `"${c.name}","${c.title}","${c.price}","${c.profileUrl}","${c.notes || ''}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "TrainerDB_Shortlist.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });

  // Clear All
  clearAllBtn.addEventListener('click', () => {
    if (confirm('Clear all shortlisted coaches?')) {
      currentCoaches = {};
      chrome.storage.local.set({ shortlistedCoaches: {} }, () => renderCoaches());
    }
  });
});