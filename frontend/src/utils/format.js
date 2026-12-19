export const formatPrice = (p) => (!p ? 'Free' : `৳${p.toLocaleString()}`);

export const dashboardPath = (role) =>
  ({ student: '/dashboard', instructor: '/instructor', admin: '/admin' }[role] || '/');

export const gradientFor = (text = '') => {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return `linear-gradient(135deg, hsl(${h} 55% 32%), hsl(${(h + 45) % 360} 70% 52%))`;
};

export const minutes = (m) => (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m || 0}m`);
