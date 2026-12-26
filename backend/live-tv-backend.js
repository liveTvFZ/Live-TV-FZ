/*
 * Live TV FZ backend client (Supabase) — 2026-12-26 se LIVE site/admin se
 * juda hua hai (backend-config.js mein Sir ka project set hai):
 *   - admin login asal email/password (Supabase Auth) se hoga,
 *   - save seedha sab visitors tak jayega (copy-config publish khatam),
 *   - match/channel on-off + order database se aayega,
 *   - channel health check ke results save honge.
 * Config khaali ho to har function safe no-op hai — purana system chalta hai.
 */
(function () {
  'use strict';
  var cfg = window.FZ_BACKEND_CONFIG || {};
  var enabled = !!(cfg.supabaseUrl && cfg.supabaseAnonKey);
  var client = null;

  function loadSdk() {
    if (window.supabase && window.supabase.createClient) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function init() {
    if (!enabled) return Promise.resolve(null);
    if (client) return Promise.resolve(client);
    return loadSdk().then(function () {
      client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
      return client;
    });
  }

  // Visitors ke liye: enabled matches + channel overrides + settings.
  function fetchPublicData() {
    if (!enabled) return Promise.resolve(null);
    return init().then(function (db) {
      return Promise.all([
        db.from('fz_matches').select('*').eq('enabled', true).order('sort_order'),
        db.from('fz_channel_overrides').select('*'),
        db.from('fz_settings').select('*')
      ]);
    }).then(function (r) {
      r.forEach(function (x) { if (x.error) throw x.error; });
      return {
        matches: (r[0].data || []).map(normalizeMatch),
        channelOverrides: r[1].data || [],
        settings: (r[2].data || []).reduce(function (acc, row) { acc[row.key] = row.value; return acc; }, {})
      };
    });
  }

  // Site ke maujooda match format mein badalna (admin Match Manager jaisa).
  function normalizeMatch(m) {
    return {
      id: m.id, tournament: m.tournament || '', sport: m.sport || 'cricket',
      home: m.home, away: m.away,
      homeLogo: m.home_logo || '', awayLogo: m.away_logo || '',
      start: m.starts_at || '', officialUrl: m.official_url || '',
      servers: Array.isArray(m.servers) ? m.servers : [],
      enabled: m.enabled !== false, sortOrder: m.sort_order || 0
    };
  }

  // Channel list par on/off + order lagana. overrides na hon to list waisi ki waisi.
  function applyChannelOverrides(channels, overrides) {
    if (!overrides || !overrides.length) return channels;
    var map = {};
    overrides.forEach(function (o) { map[o.channel_id] = o; });
    return channels
      .filter(function (ch) { var o = map[ch.id]; return !o || o.enabled !== false; })
      .sort(function (a, b) {
        var oa = map[a.id] ? (map[a.id].sort_order || 0) : 0;
        var ob = map[b.id] ? (map[b.id].sort_order || 0) : 0;
        return oa - ob;
      });
  }

  // ---- Admin (login zaroori) ----
  function signIn(email, password) {
    if (!enabled) return Promise.reject(new Error('Backend abhi set nahi hai'));
    return init().then(function (db) { return db.auth.signInWithPassword({ email: email, password: password }); })
      .then(function (r) { if (r.error) throw r.error; return r.data; });
  }
  function getSession() {
    if (!enabled) return Promise.resolve(null);
    return init().then(function (db) { return db.auth.getSession(); })
      .then(function (r) { return (r.data && r.data.session) || null; })
      .catch(function () { return null; });
  }
  // Admin ke liye saare matches (band wale bhi) — login zaroori hai warna khaali.
  function fetchAdminMatches() {
    if (!enabled) return Promise.resolve([]);
    return init().then(function (db) {
      return db.from('fz_matches').select('*').order('sort_order');
    }).then(function (r) {
      if (r.error) throw r.error;
      return (r.data || []).map(normalizeMatch);
    });
  }
  function updatePassword(newPassword) {
    if (!enabled) return Promise.reject(new Error('Backend abhi set nahi hai'));
    return init().then(function (db) { return db.auth.updateUser({ password: newPassword }); })
      .then(function (r) { if (r.error) throw r.error; return r.data; });
  }
  function updateEmail(newEmail) {
    if (!enabled) return Promise.reject(new Error('Backend abhi set nahi hai'));
    return init().then(function (db) { return db.auth.updateUser({ email: newEmail }); })
      .then(function (r) { if (r.error) throw r.error; return r.data; });
  }
  function signOut() {
    if (!enabled) return Promise.resolve();
    return init().then(function (db) { return db.auth.signOut(); });
  }
  function saveMatch(match) {
    return init().then(function (db) {
      var row = {
        tournament: match.tournament || '', sport: match.sport || 'cricket',
        home: match.home, away: match.away,
        home_logo: match.homeLogo || '', away_logo: match.awayLogo || '',
        starts_at: match.start || null, official_url: match.officialUrl || '',
        servers: match.servers || [], enabled: match.enabled !== false,
        sort_order: match.sortOrder || 0, updated_at: new Date().toISOString()
      };
      if (match.id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(match.id)) row.id = match.id;
      return db.from('fz_matches').upsert(row).select().single()
        .then(function (r) { if (r.error) throw r.error; return normalizeMatch(r.data); });
    });
  }
  function deleteMatch(id) {
    return init().then(function (db) { return db.from('fz_matches').delete().eq('id', id).then(function (r) { if (r.error) throw r.error; return r; }); });
  }
  function setChannelOverride(channelId, enabledFlag, sortOrder) {
    return init().then(function (db) {
      return db.from('fz_channel_overrides').upsert({
        channel_id: channelId, enabled: enabledFlag !== false,
        sort_order: sortOrder || 0, updated_at: new Date().toISOString()
      }).then(function (r) { if (r.error) throw r.error; return r; });
    });
  }
  function saveSetting(key, value) {
    return init().then(function (db) {
      return db.from('fz_settings').upsert({ key: key, value: value, updated_at: new Date().toISOString() }).then(function (r) { if (r.error) throw r.error; return r; });
    });
  }
  // Bohat si settings ek saath save karna (admin ke saare khane).
  function saveSettings(map) {
    var rows = Object.keys(map || {}).map(function (k) {
      return { key: k, value: map[k], updated_at: new Date().toISOString() };
    });
    if (!rows.length) return Promise.resolve();
    return init().then(function (db) {
      return db.from('fz_settings').upsert(rows).then(function (r) { if (r.error) throw r.error; return r; });
    });
  }
  function fetchSettings() {
    if (!enabled) return Promise.resolve({});
    return init().then(function (db) { return db.from('fz_settings').select('*'); })
      .then(function (r) {
        if (r.error) throw r.error;
        return (r.data || []).reduce(function (acc, row) { acc[row.key] = row.value; return acc; }, {});
      });
  }

  // ---- Channel health check (browser se, ek ek karke) ----
  // Stream link ko fetch karke dekhta hai ke jawab aata hai ya nahi.
  // Kuch servers browser ko jawab nahi dete (CORS) — woh "check nahi ho saka"
  // likha jayega, channel band nahi samjha jayega.
  function checkChannel(ch, timeoutMs) {
    var url = (ch.urls && ch.urls[0]) || ch.url || '';
    var started = Date.now();
    if (!/^https?:\/\//i.test(url)) {
      return Promise.resolve({ channel_id: ch.id, channel_name: ch.name, url: url, ok: false, detail: 'Link check ke qabil nahi' });
    }
    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, timeoutMs || 8000) : null;
    return fetch(url, { method: 'GET', signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) {
        if (timer) clearTimeout(timer);
        return { channel_id: ch.id, channel_name: ch.name, url: url, ok: r.ok, detail: 'HTTP ' + r.status + ' · ' + (Date.now() - started) + 'ms' };
      })
      .catch(function (e) {
        if (timer) clearTimeout(timer);
        return { channel_id: ch.id, channel_name: ch.name, url: url, ok: false, detail: 'Jawab nahi aaya / browser se check nahi ho saka (' + (e && e.name ? e.name : 'error') + ')' };
      });
  }
  function runHealthCheck(channels, onProgress) {
    var results = [];
    var i = 0;
    function next() {
      if (i >= channels.length) return Promise.resolve(results);
      var ch = channels[i++];
      return checkChannel(ch).then(function (r) {
        results.push(r);
        if (onProgress) onProgress(i, channels.length, r);
        return next();
      });
    }
    return next().then(function (rows) {
      if (!enabled || !rows.length) return rows;
      return init().then(function (db) { return db.from('fz_health_checks').insert(rows); })
        .then(function (r) { if (r.error) rows.insertError = r.error.message || 'save nahi hua'; return rows; })
        .catch(function (e) { rows.insertError = (e && e.message) || 'save nahi hua'; return rows; });
    });
  }

  window.FzBackend = {
    enabled: enabled,
    init: init,
    fetchPublicData: fetchPublicData,
    applyChannelOverrides: applyChannelOverrides,
    signIn: signIn, signOut: signOut, getSession: getSession, updatePassword: updatePassword, updateEmail: updateEmail, fetchAdminMatches: fetchAdminMatches,
    saveMatch: saveMatch, deleteMatch: deleteMatch,
    setChannelOverride: setChannelOverride, saveSetting: saveSetting, saveSettings: saveSettings, fetchSettings: fetchSettings,
    checkChannel: checkChannel, runHealthCheck: runHealthCheck
  };
})();
