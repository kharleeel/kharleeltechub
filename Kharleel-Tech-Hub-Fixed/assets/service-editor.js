(function () {
  const byId = id => document.getElementById(id);
  let services = (window.KHARLEEL_SERVICES || []).map(item => ({ ...item }));
  let editing = -1;
  let photo = '';
  const form = byId('service-form');
  const status = message => { byId('status').textContent = message; };
  const money = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 });
  function reset() {
    editing = -1;
    photo = '';
    form.reset();
    byId('form-title').textContent = 'Add a service';
    byId('cancel-edit').hidden = true;
    byId('photo-status').textContent = 'Choose an image up to 1 MB.';
  }
  function render() {
    const list = byId('editor-list');
    list.replaceChildren();
    services.forEach((item, index) => {
      const row = document.createElement('div');
      row.className = 'editor-entry';
      const title = document.createElement('strong');
      title.textContent = item.name + ' · ' + money.format(item.price);
      const edit = document.createElement('button');
      edit.type = 'button'; edit.textContent = 'Edit';
      edit.addEventListener('click', () => {
        editing = index; photo = item.image || '';
        byId('service-name').value = item.name;
        byId('service-price').value = item.price;
        byId('service-duration').value = item.duration || '';
        byId('service-description').value = item.description;
        byId('service-image').value = '';
        byId('photo-status').textContent = photo ? 'Current photo retained unless replaced.' : 'Choose an image up to 1 MB.';
        byId('form-title').textContent = 'Edit service';
        byId('cancel-edit').hidden = false;
        byId('service-name').focus();
      });
      const remove = document.createElement('button');
      remove.type = 'button'; remove.textContent = 'Remove';
      remove.addEventListener('click', () => {
        services.splice(index, 1); reset(); render(); status('Service removed from the draft.');
      });
      row.append(title, edit, remove); list.appendChild(row);
    });
  }
  byId('service-image').addEventListener('change', event => {
    const file = event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 1048576) {
      event.target.value = ''; byId('photo-status').textContent = 'Choose an image up to 1 MB.'; return;
    }
    const reader = new FileReader();
    reader.onload = () => { photo = reader.result; byId('photo-status').textContent = 'Photo ready to save.'; };
    reader.readAsDataURL(file);
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const name = byId('service-name').value.trim();
    const description = byId('service-description').value.trim();
    if (!name || !description) { status('Enter a service name and description.'); return; }
    const item = { id: editing >= 0 ? services[editing].id : 'service-' + Date.now(), name, price: Number(byId('service-price').value), duration: byId('service-duration').value.trim() || 'Contact for timeline', description, image: photo };
    if (editing >= 0) services[editing] = item; else services.push(item);
    reset(); render(); status('Draft saved. Export the content file to publish.');
  });
  byId('cancel-edit').addEventListener('click', reset);
  byId('export').addEventListener('click', () => {
    const file = new Blob(['window.KHARLEEL_SERVICES = ' + JSON.stringify(services, null, 2) + ';\n'], { type: 'text/javascript' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a'); link.href = url; link.download = 'services-data.js'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status('Content file exported. Replace the website content file to publish.');
  });
  render();
})();
