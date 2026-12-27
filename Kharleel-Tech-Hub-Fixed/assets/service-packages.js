(function () {
  const grid = document.getElementById('package-grid');
  if (!grid) return;
  const money = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 });
  (window.KHARLEEL_SERVICES || []).forEach(function (service) {
    const card = document.createElement('article');
    card.className = 'package-card';
    if (service.image) {
      const img = document.createElement('img');
      img.src = service.image;
      img.alt = service.name;
      img.loading = 'lazy';
      card.appendChild(img);
    }
    const body = document.createElement('div');
    body.className = 'package-body';
    const tag = document.createElement('span');
    tag.className = 'portfolio-tag';
    tag.textContent = 'Service package';
    const title = document.createElement('h3');
    title.textContent = service.name;
    const price = document.createElement('div');
    price.className = 'package-price';
    price.textContent = money.format(service.price);
    const duration = document.createElement('p');
    duration.className = 'package-duration';
    duration.textContent = 'Timeline · ' + (service.duration || 'Contact for timeline');
    const description = document.createElement('p');
    description.textContent = service.description;
    const link = document.createElement('a');
    link.className = 'btn';
    link.href = 'https://wa.me/2349030086299?text=' + encodeURIComponent('Hello Kharleel Tech Hub, I am interested in ' + service.name + '.');
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Enquire on WhatsApp ↗';
    body.append(tag, title, price, duration, description, link);
    card.appendChild(body);
    grid.appendChild(card);
  });
})();
