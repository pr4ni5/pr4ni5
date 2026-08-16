// Small interactions: chip toggle + basic drag & drop into the outfit canvas

document.addEventListener('DOMContentLoaded', () => {
  // Chips behavior
  document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => chip.classList.toggle('active'));
  });

  // Drag and drop from cards into canvas
  const cards = document.querySelectorAll('.card[draggable="true"]');
  const canvas = document.getElementById('outfit-canvas');

  let dragged = null;
  cards.forEach(card => {
    card.addEventListener('dragstart', (e) => {
      dragged = card;
      try { e.dataTransfer.setData('text/plain', card.dataset.item || ''); } catch (err) {}
      card.style.opacity = '0.5';
    });
    card.addEventListener('dragend', () => {
      if (dragged) dragged.style.opacity = '';
      dragged = null;
    });
  });

  canvas.addEventListener('dragover', (e) => {
    e.preventDefault();
    canvas.classList.add('drag-over');
  });

  canvas.addEventListener('dragleave', () => canvas.classList.remove('drag-over'));

  canvas.addEventListener('drop', (e) => {
    e.preventDefault();
    canvas.classList.remove('drag-over');

    if (!dragged) return;
    const img = dragged.querySelector('img');
    if (!img) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const item = document.createElement('div');
    item.className = 'canvas-item';
    item.style.left = `${Math.max(8, x - 60)}px`;
    item.style.top = `${Math.max(8, y - 80)}px`;

    const itemImg = document.createElement('img');
    itemImg.src = img.src;
    itemImg.style.width = '100%';
    itemImg.style.display = 'block';
    item.appendChild(itemImg);

    // enable pointer dragging inside canvas
    makeDraggableInContainer(item, canvas);

    // double-click to remove
    item.addEventListener('dblclick', () => item.remove());

    // remove placeholder text if present
    const placeholder = canvas.querySelector('.canvas-empty');
    if (placeholder) placeholder.style.display = 'none';

    canvas.appendChild(item);
  });

  // Utility: allow items to be moved inside the canvas using pointer events
  function makeDraggableInContainer(el, container) {
    let isPointerDown = false;
    let startX = 0, startY = 0, origX = 0, origY = 0;

    el.style.touchAction = 'none';

    el.addEventListener('pointerdown', (ev) => {
      isPointerDown = true;
      el.setPointerCapture(ev.pointerId);
      startX = ev.clientX;
      startY = ev.clientY;
      const rect = el.getBoundingClientRect();
      const crect = container.getBoundingClientRect();
      origX = rect.left - crect.left;
      origY = rect.top - crect.top;
      el.style.cursor = 'grabbing';
    });

    window.addEventListener('pointermove', (ev) => {
      if (!isPointerDown) return;
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      const newX = origX + dx;
      const newY = origY + dy;
      // clamp within container
      const crect = container.getBoundingClientRect();
      const erect = el.getBoundingClientRect();
      const maxX = crect.width - erect.width - 8;
      const maxY = crect.height - erect.height - 8;
      el.style.left = `${Math.max(8, Math.min(newX, maxX))}px`;
      el.style.top = `${Math.max(8, Math.min(newY, maxY))}px`;
    });

    window.addEventListener('pointerup', (ev) => {
      if (!isPointerDown) return;
      isPointerDown = false;
      try { el.releasePointerCapture(ev.pointerId); } catch (e) {}
      el.style.cursor = '';
    });
  }

});
