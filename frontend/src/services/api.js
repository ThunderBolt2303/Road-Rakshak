const API_BASE = '/api';

export async function fetchDefects(status = null, category = null) {
  const params = new URLSearchParams();
  if (status) params.append('status', status);
  if (category) params.append('category', category);
  const res = await fetch(`${API_BASE}/defects?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch defects');
  return res.json();
}

export async function fetchFleet() {
  const res = await fetch(`${API_BASE}/fleet`);
  if (!res.ok) throw new Error('Failed to fetch fleet data');
  return res.json();
}

export async function fetchRoutes() {
  const res = await fetch(`${API_BASE}/fleet/routes`);
  if (!res.ok) throw new Error('Failed to fetch routes');
  return res.json();
}

export async function fetchAnpr(plate = '') {
  const params = new URLSearchParams();
  if (plate) params.append('plate', plate);
  const res = await fetch(`${API_BASE}/anpr/search?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to search ANPR database');
  return res.json();
}

export async function fetchWorkOrders() {
  const res = await fetch(`${API_BASE}/work-orders`);
  if (!res.ok) throw new Error('Failed to fetch work orders');
  return res.json();
}

export async function createWorkOrder(defectId, contractor = 'L&T Urban Infra Works', cost = 3500) {
  const res = await fetch(`${API_BASE}/work-orders/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ defect_id: defectId, contractor, cost })
  });
  if (!res.ok) throw new Error('Failed to create work order');
  return res.json();
}

export async function verifyRepair(defectId) {
  const res = await fetch(`${API_BASE}/defects/${defectId}/repeat-pass-verify`, {
    method: 'POST'
  });
  if (!res.ok) throw new Error('Failed to verify repair');
  return res.json();
}

export async function downloadWorkOrderPdf(workOrderId) {
  const res = await fetch(`${API_BASE}/work-orders/${workOrderId}/pdf`);
  if (!res.ok) throw new Error('Failed to download work order PDF');
  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `PWD_Work_Order_${workOrderId}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

export async function fetchAnalytics() {
  const res = await fetch(`${API_BASE}/analytics`);
  if (!res.ok) throw new Error('Failed to fetch analytics');
  return res.json();
}

export async function fetchEdgeStatus() {
  const res = await fetch(`${API_BASE}/edge/status`);
  if (!res.ok) throw new Error('Failed to fetch edge status');
  return res.json();
}

export async function analyzeImage(file) {
  const formData = new FormData();
  if (file) {
    formData.append('file', file);
  }
  const res = await fetch(`${API_BASE}/edge/analyze-image`, {
    method: 'POST',
    body: formData
  });
  if (!res.ok) throw new Error('Failed to run edge AI inference');
  return res.json();
}
