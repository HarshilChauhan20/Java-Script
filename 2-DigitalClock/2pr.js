document.addEventListener('DOMContentLoaded', () => {
  
  const clockElement = document.getElementById('digitalClock');
  function updateTime() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');


    clockElement.style.transform = 'scale(1.05)';
    setTimeout(() => {
      clockElement.style.transform = 'scale(1)';
    }, 100);
    
    clockElement.textContent = `${hours}:${minutes}:${seconds}`;
  }
  
  
  updateTime();
  setInterval(updateTime, 1000);
});