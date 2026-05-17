// TURBOFORGE Admin Panel JavaScript

// ── Helpers ──────────────────────────────────────────────────────────────────
const fmt = n => '₹' + Number(n || 0).toLocaleString('en-IN');

function adminLogin() {
  const pw = document.getElementById('admin-password').value;
  const err = document.getElementById('login-error');
  fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: pw })
  })
  .then(r => r.json())
  .then(data => {
    if (data.success) {
      sessionStorage.setItem('adminToken', data.token);
      document.getElementById('login-section').style.display = 'none';
      document.getElementById('admin-panel').style.display = 'block';
      admin.init();
    } else {
      err.textContent = 'Invalid password. Please try again.';
      err.style.display = 'block';
    }
  })
  .catch(() => { err.textContent = 'Login failed. Server error.'; err.style.display = 'block'; });
}

// ── Admin Object ──────────────────────────────────────────────────────────────
const admin = {
  cars: [], users: [], orders: [], options: [], favorites: [], profiles: [],

  init() {
    this.loadStats();
    this.loadDashboard();
    this.loadCars();
    this.loadUsers();
    this.loadOrders();
    this.loadOptions();
    this.loadFavorites();
    this.loadProfiles();
    document.getElementById('admin-logout').addEventListener('click', e => {
      e.preventDefault();
      sessionStorage.removeItem('adminToken');
      location.reload();
    });
    document.getElementById('car-form').addEventListener('submit', e => { e.preventDefault(); admin.saveCar(); });
    document.getElementById('option-form').addEventListener('submit', e => { e.preventDefault(); admin.saveOption(); });
  },

  showSection(name, tab) {
    document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    document.getElementById(name + '-section').classList.add('active');
    if (tab) tab.classList.add('active');
  },

  showError(el, msg) { el.innerHTML = `<div class="error-message">${msg}</div>`; },
  showSuccess(el, msg) { el.innerHTML = `<div class="success-message">${msg}</div>`; setTimeout(() => el.innerHTML = '', 3000); },

  async loadStats() {
    try {
      const [cars, users, orders, favorites] = await Promise.all([
        fetch('/api/cars').then(r => r.json()),
        fetch('/api/admin/users').then(r => r.json()),
        fetch('/api/admin/orders').then(r => r.json()),
        fetch('/api/admin/favorites').then(r => r.json())
      ]);
      document.getElementById('total-cars').textContent = cars.length;
      document.getElementById('total-users').textContent = users.length;
      document.getElementById('total-orders').textContent = orders.length;
      document.getElementById('total-favorites').textContent = favorites.length;
      const optionTypes = ['engine','exhaust','spoiler','fabric','color','wheels','interior',
        'body_paint','license_frame','carbon_parts','roof_rack','sunroof','widebody','diffuser','fender_flares',
        'seat_covers','pedal_upgrades','ambient_lighting','door_panels','floor_mats','roof_liner','racing_seats','sound_system',
        'flywheel','injectors','nitrous','rims','rim_finish','tires','brake_calipers','brake_rotors',
        'headlights','fog_lights','drls','tail_lights','underglow',
        'gps_navigation','cameras','parking_sensors','remote_start','digital_cluster','hud_display'];
      let totalOpts = 0;
      for (const t of optionTypes) {
        try { const o = await fetch(`/api/options/${t}`).then(r => r.json()); totalOpts += o.length; } catch(e) {}
      }
      document.getElementById('total-options').textContent = totalOpts;
      document.getElementById('total-profiles').textContent = users.length;
    } catch(e) { console.error('Stats error:', e); }
  },

  async loadDashboard() {
    try {
      const orders = await fetch('/api/admin/orders').then(r => r.json());
      const today = new Date(); today.setHours(0,0,0,0);
      const month = new Date(today.getFullYear(), today.getMonth(), 1);
      let todaySales = 0, monthRevenue = 0, newOrders = 0, pending = 0, completed = 0;
      orders.forEach(o => {
        const d = new Date(o.createdAt);
        const price = o.configuration?.totalPrice || 0;
        if (d >= today) todaySales += price;
        if (d >= month) monthRevenue += price;
        if (o.status === 'pending') { newOrders++; pending++; }
        if (['processing','confirmed','shipped'].includes(o.status)) pending++;
        if (o.status === 'delivered') completed++;
      });
      document.getElementById('today-sales').textContent = fmt(todaySales);
      document.getElementById('monthly-revenue').textContent = fmt(monthRevenue);
      document.getElementById('total-orders-dash').textContent = orders.length;
      document.getElementById('new-orders').textContent = newOrders;
      document.getElementById('pending-orders').textContent = pending;
      document.getElementById('completed-orders').textContent = completed;
      const users = await fetch('/api/admin/users').then(r => r.json());
      document.getElementById('total-users-dash').textContent = users.length;
      const thirtyDaysAgo = new Date(Date.now() - 30*24*60*60*1000);
      document.getElementById('new-registrations').textContent = users.filter(u => new Date(u.createdAt) > thirtyDaysAgo).length;
      const cars = await fetch('/api/cars').then(r => r.json());
      document.getElementById('total-products').textContent = cars.length;
      document.getElementById('low-stock').textContent = 0;
      document.getElementById('best-selling').textContent = 0;
    } catch(e) { console.error('Dashboard error:', e); }
  },

  refreshDashboard() { this.loadStats(); this.loadDashboard(); },

  // ── CARS ────────────────────────────────────────────────────────────────────
  async loadCars() {
    const el = document.getElementById('cars-content');
    try {
      this.cars = await fetch('/api/cars').then(r => r.json());
      this.renderCars(this.cars);
    } catch(e) { this.showError(el, 'Failed to load cars.'); }
  },

  renderCars(cars) {
    const el = document.getElementById('cars-content');
    if (!cars.length) { el.innerHTML = '<p style="color:var(--muted);text-align:center;padding:40px;">No cars found.</p>'; return; }
    el.innerHTML = `
      <table class="data-table">
        <thead><tr><th>Image</th><th>Name</th><th>Category</th><th>Base Price</th><th>Description</th><th>Actions</th></tr></thead>
        <tbody>${cars.map(car => `
          <tr>
            <td><img src="/images/${car.image}" alt="${car.name}" onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA2MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNjAiIGhlaWdodD0iNDAiIGZpbGw9IiMyMjIiLz48dGV4dCB4PSIzMCIgeT0iMjUiIGZpbGw9IiM2NjYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtc2l6ZT0iMTAiPk5vIEltZzwvdGV4dD48L3N2Zz4='"></td>
            <td><strong>${car.name}</strong></td>
            <td><span style="background:var(--accent);color:var(--brand);padding:4px 8px;border-radius:4px;font-size:0.8rem;">${car.category}</span></td>
            <td><strong>${fmt(car.base_price)}</strong></td>
            <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;">${car.description}</td>
            <td>
              <button class="btn-edit" onclick="admin.editCar('${car._id}')"><i class=\"fa-solid fa-pen\"></i> Edit</button>
              <button class="btn-danger" onclick="admin.deleteCar('${car._id}','${car.name.replace(/'/g,"\\'")}')"><i class=\"fa-solid fa-trash\"></i> Delete</button>
            </td>
          </tr>`).join('')}
        </tbody>
      </table>`;
  },

  searchCars() {
    const q = document.getElementById('cars-search').value.toLowerCase();
    this.renderCars(this.cars.filter(c => c.name.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)));
  },

  showAddCarModal() {
    document.getElementById('car-modal-title').textContent = 'Add New Car';
    document.getElementById('car-form').reset();
    document.getElementById('car-id').value = '';
    document.getElementById('image-preview').style.display = 'none';
    document.getElementById('car-modal').style.display = 'block';
    this.populateCarSelect();
  },

  editCar(id) {
    const car = this.cars.find(c => c._id === id);
    if (!car) return;
    document.getElementById('car-modal-title').textContent = 'Edit Car';
    document.getElementById('car-id').value = car._id;
    document.getElementById('car-name').value = car.name;
    document.getElementById('car-category').value = car.category;
    document.getElementById('car-description').value = car.description;
    document.getElementById('car-price').value = car.base_price;
    document.getElementById('car-image').value = car.image;
    if (car.image) {
      document.getElementById('preview-img').src = `/images/${car.image}`;
      document.getElementById('image-info').textContent = car.image;
      document.getElementById('image-preview').style.display = 'block';
    }
    document.getElementById('car-modal').style.display = 'block';
  },

  async saveCar() {
    const id = document.getElementById('car-id').value;
    const data = {
      name: document.getElementById('car-name').value,
      category: document.getElementById('car-category').value,
      description: document.getElementById('car-description').value,
      base_price: parseInt(document.getElementById('car-price').value),
      image: document.getElementById('car-image').value
    };
    try {
      const url = id ? `/api/admin/cars/${id}` : '/api/admin/cars';
      const method = id ? 'PUT' : 'POST';
      const r = await fetch(url, { method, headers: {'Content-Type':'application/json'}, body: JSON.stringify(data) });
      const result = await r.json();
      if (r.ok) { this.closeModal('car-modal'); this.loadCars(); this.loadStats(); alert(id ? 'Car updated!' : 'Car added!'); }
      else alert('Error: ' + (result.error || 'Unknown error'));
    } catch(e) { alert('Failed to save car.'); }
  },

  async deleteCar(id, name) {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await fetch(`/api/admin/cars/${id}`, { method: 'DELETE' });
      this.loadCars(); this.loadStats();
    } catch(e) { alert('Failed to delete car.'); }
  },

  async handleImageUpload(input) {
    if (!input.files[0]) return;
    const formData = new FormData();
    formData.append('image', input.files[0]);
    try {
      const r = await fetch('/api/admin/upload-image', { method: 'POST', body: formData });
      const data = await r.json();
      if (data.success) {
        document.getElementById('car-image').value = data.filename;
        document.getElementById('preview-img').src = data.url;
        document.getElementById('image-info').textContent = data.originalName + ' (' + (data.size/1024).toFixed(1) + ' KB)';
        document.getElementById('image-preview').style.display = 'block';
      } else alert('Upload failed: ' + data.error);
    } catch(e) { alert('Upload failed.'); }
  },

  removeImage() {
    document.getElementById('car-image').value = '';
    document.getElementById('car-image-file').value = '';
    document.getElementById('image-preview').style.display = 'none';
  },

  // ── USERS ───────────────────────────────────────────────────────────────────
  async loadUsers() {
    const el = document.getElementById('users-content');
    try {
      this.users = await fetch('/api/admin/users').then(r => r.json());
      this.renderUsers(this.users);
    } catch(e) { this.showError(el, 'Failed to load users.'); }
  },

  renderUsers(users) {
    const el = document.getElementById('users-content');
    if (!users.length) { el.innerHTML = '<p style="color:var(--muted);text-align:center;padding:40px;">No users found.</p>'; return; }
    el.innerHTML = `
      <table class="data-table">
        <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Email Verified</th><th>Joined</th><th>Actions</th></tr></thead>
        <tbody>${users.map(u => `
          <tr>
            <td><strong>${u.firstName || ''} ${u.lastName || ''} ${(!u.firstName && !u.lastName) ? (u.name || 'Unknown') : ''}</strong></td>
            <td>${u.email}</td>
            <td>${u.phone || 'N/A'}</td>
            <td><span class="status-badge ${u.isEmailVerified ? 'status-confirmed' : 'status-pending'}">${u.isEmailVerified ? '✅ Verified' : '⏳ Pending'}</span></td>
            <td>${new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
            <td>
              <button class="btn-danger" onclick="admin.deleteUser('${u._id}','${(u.email||'').replace(/'/g,"\\'")}')"><i class=\"fa-solid fa-trash\"></i> Delete</button>
            </td>
          </tr>`).join('')}
        </tbody>
      </table>`;
  },

  searchUsers() {
    const q = document.getElementById('users-search').value.toLowerCase();
    this.renderUsers(this.users.filter(u => (u.email||'').toLowerCase().includes(q) || (u.firstName||'').toLowerCase().includes(q) || (u.lastName||'').toLowerCase().includes(q)));
  },

  async deleteUser(id, email) {
    if (!confirm(`Delete user "${email}"?`)) return;
    try { await fetch(`/api/admin/users/${id}`, { method: 'DELETE' }); this.loadUsers(); this.loadStats(); }
    catch(e) { alert('Failed to delete user.'); }
  },

  // ── ORDERS ──────────────────────────────────────────────────────────────────
  async loadOrders() {
    const el = document.getElementById('orders-content');
    try {
      this.orders = await fetch('/api/admin/orders').then(r => r.json());
      this.renderOrders(this.orders);
    } catch(e) { this.showError(el, 'Failed to load orders.'); }
  },

  renderOrders(orders) {
    const el = document.getElementById('orders-content');
    if (!orders.length) { el.innerHTML = '<p style="color:var(--muted);text-align:center;padding:40px;">No orders found.</p>'; return; }
    el.innerHTML = `
      <table class="data-table">
        <thead><tr><th>Order ID</th><th>Customer</th><th>Car</th><th>Total</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
        <tbody>${orders.map(o => `
          <tr>
            <td><strong>#${o._id.slice(-6).toUpperCase()}</strong></td>
            <td>
              <strong>${o.user_id ? (`${o.user_id.firstName||''} ${o.user_id.lastName||''}`.trim() || o.user_id.name || 'Unknown') : 'Unknown'}</strong><br>
              <small style="color:var(--muted);">${o.user_id?.email||'N/A'}</small>
            </td>
            <td>${o.car_id?.name || o.configuration?.carName || 'Custom Build'}</td>
            <td><strong>${fmt(o.configuration?.totalPrice)}</strong></td>
            <td>
              <select onchange="admin.updateOrderStatus('${o._id}',this.value)" class="status-badge status-${o.status}" style="border:none;cursor:pointer;font-size:0.8rem;font-weight:600;text-transform:uppercase;border-radius:20px;padding:4px 8px;">
                <option value="pending" ${o.status==='pending'?'selected':''}>Pending</option>
                <option value="confirmed" ${o.status==='confirmed'?'selected':''}>Confirmed</option>
                <option value="processing" ${o.status==='processing'?'selected':''}>Processing</option>
                <option value="shipped" ${o.status==='shipped'?'selected':''}>Shipped</option>
                <option value="delivered" ${o.status==='delivered'?'selected':''}>Delivered</option>
                <option value="cancelled" ${o.status==='cancelled'?'selected':''}>Cancelled</option>
              </select>
            </td>
            <td>${new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
            <td>
              <button class="btn-danger" onclick="admin.deleteOrder('${o._id}')"><i class=\"fa-solid fa-trash\"></i> Delete</button>
            </td>
          </tr>`).join('')}
        </tbody>
      </table>`;
  },

  searchOrders() {
    const q = document.getElementById('orders-search').value.toLowerCase();
    this.renderOrders(this.orders.filter(o =>
      o._id.toLowerCase().includes(q) ||
      (o.user_id?.email||'').toLowerCase().includes(q) ||
      (o.car_id?.name||o.configuration?.carName||'').toLowerCase().includes(q)
    ));
  },

  async updateOrderStatus(id, status) {
    try {
      await fetch(`/api/admin/orders/${id}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ status }) });
      this.loadOrders(); this.loadDashboard();
    } catch(e) { alert('Failed to update order status.'); }
  },

  async deleteOrder(id) {
    if (!confirm('Delete this order?')) return;
    try { await fetch(`/api/admin/orders/${id}`, { method:'DELETE' }); this.loadOrders(); this.loadStats(); }
    catch(e) { alert('Failed to delete order.'); }
  },

  // ── OPTIONS ─────────────────────────────────────────────────────────────────
  async loadOptions() {
    const el = document.getElementById('options-content');
    try {
      const types = ['engine','exhaust','spoiler','fabric','color','wheels','interior',
        'body_paint','license_frame','carbon_parts','roof_rack','sunroof','widebody','diffuser','fender_flares',
        'seat_covers','pedal_upgrades','ambient_lighting','door_panels','floor_mats','roof_liner','racing_seats','sound_system',
        'flywheel','injectors','nitrous','rims','rim_finish','tires','brake_calipers','brake_rotors',
        'headlights','fog_lights','drls','tail_lights','underglow',
        'gps_navigation','cameras','parking_sensors','remote_start','digital_cluster','hud_display'];
      let all = [];
      for (const t of types) {
        try { const opts = await fetch(`/api/options/${t}`).then(r => r.json()); all.push(...opts.map(o => ({...o, option_type: t}))); } catch(e) {}
      }
      this.options = all;
      this.renderOptions(all);
    } catch(e) { this.showError(el, 'Failed to load options.'); }
  },

  renderOptions(options) {
    const el = document.getElementById('options-content');
    if (!options.length) { el.innerHTML = '<p style="color:var(--muted);text-align:center;padding:40px;">No options found.</p>'; return; }
    el.innerHTML = `
      <table class="data-table">
        <thead><tr><th>Type</th><th>Name</th><th>Price</th><th>Description</th><th>Actions</th></tr></thead>
        <tbody>${options.map(o => `
          <tr>
            <td><span style="background:var(--accent);color:var(--brand);padding:4px 8px;border-radius:4px;font-size:0.8rem;text-transform:uppercase;">${o.option_type}</span></td>
            <td><strong>${o.name}</strong></td>
            <td><strong>${fmt(o.price)}</strong></td>
            <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;">${o.description||'—'}</td>
            <td>
              <button class="btn-edit" onclick="admin.editOption('${o._id}')"><i class=\"fa-solid fa-pen\"></i> Edit</button>
              <button class="btn-danger" onclick="admin.deleteOption('${o._id}','${(o.name||'').replace(/'/g,"\\'")}')"><i class=\"fa-solid fa-trash\"></i> Delete</button>
            </td>
          </tr>`).join('')}
        </tbody>
      </table>`;
  },

  searchOptions() {
    const q = document.getElementById('options-search').value.toLowerCase();
    this.renderOptions(this.options.filter(o => o.name.toLowerCase().includes(q) || o.option_type.toLowerCase().includes(q)));
  },

  showAddOptionModal() {
    document.getElementById('option-modal-title').textContent = 'Add New Car Option';
    document.getElementById('option-form').reset();
    document.getElementById('option-id').value = '';
    document.getElementById('option-modal').style.display = 'block';
    this.populateCarSelect();
  },

  editOption(id) {
    const opt = this.options.find(o => o._id === id);
    if (!opt) return;
    document.getElementById('option-modal-title').textContent = 'Edit Car Option';
    document.getElementById('option-id').value = opt._id;
    document.getElementById('option-type').value = opt.option_type;
    document.getElementById('option-name').value = opt.name;
    document.getElementById('option-price').value = opt.price;
    document.getElementById('option-description').value = opt.description || '';
    document.getElementById('option-modal').style.display = 'block';
  },

  async saveOption() {
    const id = document.getElementById('option-id').value;
    const data = {
      option_type: document.getElementById('option-type').value,
      name: document.getElementById('option-name').value,
      price: parseInt(document.getElementById('option-price').value),
      description: document.getElementById('option-description').value,
      car_id: document.getElementById('option-car').value || null
    };
    try {
      const url = id ? `/api/admin/options/${id}` : '/api/admin/options';
      const method = id ? 'PUT' : 'POST';
      const r = await fetch(url, { method, headers:{'Content-Type':'application/json'}, body: JSON.stringify(data) });
      if (r.ok) { this.closeModal('option-modal'); this.loadOptions(); this.loadStats(); alert(id ? 'Option updated!' : 'Option added!'); }
      else { const e = await r.json(); alert('Error: ' + (e.error||'Unknown')); }
    } catch(e) { alert('Failed to save option.'); }
  },

  async deleteOption(id, name) {
    if (!confirm(`Delete option "${name}"?`)) return;
    try { await fetch(`/api/admin/options/${id}`, { method:'DELETE' }); this.loadOptions(); this.loadStats(); }
    catch(e) { alert('Failed to delete option.'); }
  },

  async populateCarSelect() {
    const sel = document.getElementById('option-car');
    if (!sel) return;
    sel.innerHTML = '<option value="">All Cars</option>';
    try {
      const cars = await fetch('/api/cars').then(r => r.json());
      cars.forEach(c => { const o = document.createElement('option'); o.value = c._id; o.textContent = c.name; sel.appendChild(o); });
    } catch(e) {}
  },

  // ── FAVORITES ────────────────────────────────────────────────────────────────
  async loadFavorites() {
    const el = document.getElementById('favorites-content');
    try {
      this.favorites = await fetch('/api/admin/favorites').then(r => r.json());
      this.renderFavorites(this.favorites);
    } catch(e) { this.showError(el, 'Failed to load favorites.'); }
  },

  renderFavorites(favs) {
    const el = document.getElementById('favorites-content');
    if (!favs.length) { el.innerHTML = '<p style="color:var(--muted);text-align:center;padding:40px;">No favorites found.</p>'; return; }
    el.innerHTML = `
      <table class="data-table">
        <thead><tr><th>User</th><th>Car</th><th>Configuration</th><th>Total Price</th><th>Date</th></tr></thead>
        <tbody>${favs.map(f => `
          <tr>
            <td>
              <strong>${f.user_id?.firstName||''} ${f.user_id?.lastName||''} ${(!f.user_id?.firstName && !f.user_id?.lastName) ? (f.user_id?.name||'Unknown') : ''}</strong><br>
              <small style="color:var(--muted);">${f.user_id?.email||'N/A'}</small>
            </td>
            <td><strong>${f.car_id?.name||'Unknown Car'}</strong></td>
            <td style="max-width:200px;font-size:0.85rem;">
              ${f.configuration?.engine ? `Engine: ${f.configuration.engine}<br>` : ''}
              ${f.configuration?.exhaust ? `Exhaust: ${f.configuration.exhaust}<br>` : ''}
              ${f.configuration?.spoiler ? `Spoiler: ${f.configuration.spoiler}<br>` : ''}
              ${f.configuration?.fabric ? `Fabric: ${f.configuration.fabric}` : ''}
            </td>
            <td><strong>${fmt(f.configuration?.totalPrice)}</strong></td>
            <td>${new Date(f.createdAt).toLocaleDateString('en-IN')}</td>
          </tr>`).join('')}
        </tbody>
      </table>`;
  },

  searchFavorites() {
    const q = document.getElementById('favorites-search').value.toLowerCase();
    this.renderFavorites(this.favorites.filter(f =>
      (f.user_id?.email||'').toLowerCase().includes(q) ||
      (f.car_id?.name||'').toLowerCase().includes(q)
    ));
  },

  // ── PROFILES ─────────────────────────────────────────────────────────────────
  async loadProfiles() {
    const el = document.getElementById('profiles-content');
    try {
      this.profiles = await fetch('/api/admin/users').then(r => r.json());
      this.renderProfiles(this.profiles);
    } catch(e) { this.showError(el, 'Failed to load profiles.'); }
  },

  renderProfiles(profiles) {
    const el = document.getElementById('profiles-content');
    if (!profiles.length) { el.innerHTML = '<p style="color:var(--muted);text-align:center;padding:40px;">No profiles found.</p>'; return; }
    el.innerHTML = `
      <table class="data-table">
        <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Gender</th><th>Joined</th><th>Last Login</th></tr></thead>
        <tbody>${profiles.map(u => `
          <tr>
            <td><strong>${u.firstName||''} ${u.lastName||''} ${(!u.firstName && !u.lastName) ? (u.name||'Unknown') : ''}</strong></td>
            <td>${u.email}</td>
            <td>${u.phone||'N/A'}</td>
            <td>${u.gender||'N/A'}</td>
            <td>${new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
            <td>${u.lastLogin ? new Date(u.lastLogin).toLocaleDateString('en-IN') : 'Never'}</td>
          </tr>`).join('')}
        </tbody>
      </table>`;
  },

  searchProfiles() {
    const q = document.getElementById('profiles-search').value.toLowerCase();
    this.renderProfiles(this.profiles.filter(u =>
      (u.email||'').toLowerCase().includes(q) ||
      (u.firstName||'').toLowerCase().includes(q) ||
      (u.lastName||'').toLowerCase().includes(q)
    ));
  },

  // ── MODAL ────────────────────────────────────────────────────────────────────
  closeModal(id) {
    document.getElementById(id).style.display = 'none';
  }
};

// Close modals on outside click
window.addEventListener('click', e => {
  if (e.target.classList.contains('modal')) e.target.style.display = 'none';
});

// Auto-login check on page load
window.addEventListener('DOMContentLoaded', () => {
  if (sessionStorage.getItem('adminToken')) {
    document.getElementById('login-section').style.display = 'none';
    document.getElementById('admin-panel').style.display = 'block';
    admin.init();
  }
  document.getElementById('admin-password').addEventListener('keydown', e => {
    if (e.key === 'Enter') adminLogin();
  });
});
