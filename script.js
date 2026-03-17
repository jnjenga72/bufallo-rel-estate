document.addEventListener('DOMContentLoaded', () => {
  const planCards = document.querySelectorAll('.plan-card');
  planCards.forEach((card) => {
    card.addEventListener('click', () => {
      planCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      showToast(`${card.dataset.plan} plan selected. We'll contact you in minutes.`);
    });
  });

  const cards = document.querySelectorAll('.card');
  cards.forEach((card) => {
    card.addEventListener('click', () => {
      cards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      showToast('Property category selected. Scroll for more details.');
    });
  });

  const learnBtn = document.getElementById('learn-btn');
  if (learnBtn) {
    learnBtn.addEventListener('click', () => {
      document.querySelector('.content').scrollIntoView({ behavior: 'smooth' });
      showToast('Scrolling to listings.');
    });
  }

  const contactBtn = document.getElementById('contact-btn');
  if (contactBtn) {
    contactBtn.addEventListener('click', () => {
      window.location.href = 'contact.html';
    });
  }

  const copyButtons = document.querySelectorAll('.copy-btn');
  copyButtons.forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      const value = btn.getAttribute('data-copy');
      if (!value) return;
      navigator.clipboard.writeText(value).then(() => {
        showToast(`Copied ${value} to clipboard.`);
      }).catch(() => {
        showToast('Copy failed. Please copy manually.');
      });
    });
  });

  const typewriter = document.getElementById('typewriter-text');
  if (typewriter) {
    const lines = [
      'Local homes listed daily to match your budget.',
      'Free market analysis for every seller in Buffalo.',
      'Agents available 7 days to support your move.'
    ];
    let currentIndex = 0;
    let charIndex = 0;
    let typing = true;

    const animateType = () => {
      const text = lines[currentIndex];
      if (typing) {
        charIndex++;
        typewriter.textContent = text.slice(0, charIndex);
        if (charIndex >= text.length) {
          typing = false;
          setTimeout(animateType, 2000);
        } else {
          setTimeout(animateType, 70);
        }
      } else {
        charIndex--;
        typewriter.textContent = text.slice(0, charIndex);
        if (charIndex <= 0) {
          typing = true;
          currentIndex = (currentIndex + 1) % lines.length;
          setTimeout(animateType, 200);
        } else {
          setTimeout(animateType, 40);
        }
      }
    };

    animateType();
  }

  const marketCanvas = document.getElementById('marketChart');
  if (marketCanvas) {
    const ctx = marketCanvas.getContext('2d');
    const points = [];
    const maxPoints = 24;
    const drawChart = () => {
      const width = marketCanvas.width;
      const height = marketCanvas.height;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#f3faf7';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = '#047857';
      ctx.lineWidth = 3;
      ctx.beginPath();
      if (points.length > 0) {
        points.forEach((p, i) => {
          const x = (i / (maxPoints - 1 || 1)) * (width - 30) + 15;
          const y = height - 15 - (p / 100) * (height - 30);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.fillStyle = '#065f46';
      points.forEach((p, i) => {
        const x = (i / (maxPoints - 1 || 1)) * (width - 30) + 15;
        const y = height - 15 - (p / 100) * (height - 30);
        ctx.arc(x, y, 3, 0, Math.PI * 2);
      });
      ctx.fill();

      const next = Math.min(100, Math.max(5, (points[points.length - 1] || 50) + (Math.random() * 10 - 4)));
      points.push(next);
      if (points.length > maxPoints) points.shift();
      points.push(next);
      if (points.length > maxPoints) points.shift();
      const label = document.getElementById('marketLabel');
      if (label) label.textContent = `Buyer demand: ${Math.round(next)}% · Updated ${new Date().toLocaleTimeString()}`;
    };

    const getPointFromMouse = (event) => {
      const rect = marketCanvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const width = marketCanvas.width;
      const spacing = (width - 30) / (maxPoints - 1 || 1);
      const idx = Math.round((x - 15) / spacing);
      if (idx < 0 || idx >= points.length) return null;
      return { idx, value: points[idx], x: 15 + idx * spacing, y: marketCanvas.height - 15 - (points[idx] / 100) * (marketCanvas.height - 30) };
    };

    marketCanvas.addEventListener('mousemove', (event) => {
      const tooltip = document.getElementById('marketTooltip');
      if (!tooltip) return;
      const point = getPointFromMouse(event);
      if (point) {
        tooltip.style.opacity = '1';
        tooltip.style.left = `${event.clientX + 12}px`;
        tooltip.style.top = `${event.clientY + 12}px`;
        tooltip.textContent = `Minute ${point.idx + 1}: ${Math.round(point.value)}% demand`;
      } else {
        tooltip.style.opacity = '0';
      }
    });

    marketCanvas.addEventListener('mouseleave', () => {
      const tooltip = document.getElementById('marketTooltip');
      if (tooltip) tooltip.style.opacity = '0';
    });

    marketCanvas.addEventListener('click', (event) => {
      const point = getPointFromMouse(event);
      if (point) {
        showToast(`Demand ${Math.round(point.value)}% at minute ${point.idx + 1}`);
      }
    });

    drawChart();
    setInterval(drawChart, 2000);
  }
});

function showToast(message) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 1800);
}
