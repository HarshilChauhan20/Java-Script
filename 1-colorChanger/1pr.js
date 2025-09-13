document.addEventListener('DOMContentLoaded', () => {
  const colorCards = document.querySelectorAll('.color-card');
  const body = document.body;
  
  colorCards.forEach(card => {
    card.addEventListener('click', (e) => {
      const newColor = e.target.dataset.color;
      if (newColor) {
        body.style.backgroundColor = newColor;
        body.style.color = '#fff';
      }
    });
  });
});