// The Color Code — shared Supabase client for every page.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

export var accountsOn = /^https:\/\//.test(SUPABASE_URL) && SUPABASE_ANON_KEY.length > 20;
export var supabase = null;
// Why accounts couldn't start on this device, shown on the account page instead of "coming soon".
export var loadError = '';

if (accountsOn) {
  try {
    // Served from our own site (vendor/supabase.js), so school Wi-Fi or content blockers
    // that block outside code servers can't switch accounts off.
    var mod = await import('./vendor/supabase.js');
    supabase = mod.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  } catch (e) {
    console.error('Could not load Supabase', e);
    loadError = (e && (e.name ? e.name + ': ' : '') + (e.message || String(e))) || 'unknown error';
  }
}

export async function currentUser() {
  if (!supabase) return null;
  var res = await supabase.auth.getSession();
  return res.data.session ? res.data.session.user : null;
}

export async function isTeam() {
  if (!supabase) return false;
  var res = await supabase.rpc('is_team');
  return res.data === true;
}

export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
