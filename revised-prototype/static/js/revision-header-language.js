
// REVISED_HEADER_LANGUAGE_FIX

function updateHeaderLanguage() {
  const headerLabel = document.querySelector('header small');

  if (!headerLabel) return;

  headerLabel.textContent =
    lang === 'en'
      ? 'LIBRARY · MULTIPLEX ZONE'
      : '중앙도서관 · 멀티플렉스존';
}

const renderBeforeHeaderLanguage = render;

render = function () {
  renderBeforeHeaderLanguage();
  updateHeaderLanguage();
};

updateHeaderLanguage();
