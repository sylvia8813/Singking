/* Two-phone connection for the standalone version: WebRTC through PeerJS.
   Offers the few calls index.html uses: presence, peers, onPeers, onConnection.
   PeerJS's public server only introduces the phones; game data goes between them
   (through a relay when the network allows no direct path). */
window.TubNet = {
  open({ code, create, onError }) {
    const ID = 'tubrow-v1-' + code, GRACE = 20000, QUIET = 5000;
    // window.TUB_PEER lets you point at your own PeerServer
    const opts = window.TUB_PEER || {};
    // a fresh id per page load, so the game notices when a partner reloads
    const self = { peer: Array.from(crypto.getRandomValues(new Uint32Array(2)), v => v.toString(36)).join(''), sameTab: true, kind: 'viewer', presence: {} };
    let mate = null, conn = null, heard = 0, lostAt = 0, dirty = false, closed = false, trying = 0;
    const peerSubs = [], linkSubs = [];
    const peers = () => (mate ? [self, mate] : [self]);
    const tell = () => peerSubs.forEach(f => f({ peers: peers() }));
    const link = v => linkSubs.forEach(f => f(v));
    const send = () => { dirty = false; if (conn?.open) conn.send(JSON.stringify({ id: self.peer, state: self.presence })); };

    function drop() {
      if (!conn) return;
      const old = conn; conn = null; old.close();
      if (mate && !lostAt) { lostAt = Date.now(); link(false); }
    }
    function adopt(c) {
      c.on('open', () => { if (closed) return c.close(); conn = c; heard = Date.now(); send(); });
      c.on('data', raw => {
        if (c !== conn || typeof raw !== 'string' || raw.length > 8000) return;
        let p; try { p = JSON.parse(raw); } catch { return; }
        if (p?.full) { onError('full'); return api.close(); }
        if (typeof p?.id !== 'string' || !p.state || typeof p.state !== 'object') return;
        heard = Date.now();
        mate = { peer: p.id.slice(0, 40), sameTab: false, kind: 'viewer', presence: p.state };
        if (lostAt) { lostAt = 0; link(true); }
        tell();
      });
      c.on('close', () => { if (c === conn) drop(); });
      c.on('error', () => { if (c === conn) drop(); });
    }
    function dial() { trying = Date.now(); adopt(peer.connect(ID, { serialization: 'raw' })); }

    const peer = create ? new Peer(ID, opts) : new Peer(opts);
    peer.on('open', () => { link(true); if (!create && !conn) dial(); });
    peer.on('connection', c => {
      if (!create) return c.close();
      // a live partner keeps the seat; a silent one is being replaced by a reconnect
      if (conn?.open && Date.now() - heard < 2500) {
        c.on('open', () => { c.send('{"full":true}'); setTimeout(() => c.close(), 500); });
      } else { if (conn) drop(); adopt(c); }
    });
    peer.on('disconnected', () => { if (!closed) setTimeout(() => { if (!closed && !peer.destroyed && peer.disconnected) peer.reconnect(); }, 1500); });
    peer.on('error', e => {
      if (closed) return;
      if (e.type === 'peer-unavailable') { if (!mate) { onError('missing'); api.close(); } }
      else if (e.type === 'unavailable-id') { onError('taken'); api.close(); }
      else if (!mate && ['network', 'server-error', 'socket-error', 'browser-incompatible'].includes(e.type)) { onError('network'); api.close(); }
    });

    const beat = setInterval(() => {
      const now = Date.now();
      if (conn) { send(); if (now - heard > QUIET) drop(); }
      if (!conn && !create && peer.open && now - trying > 6000) {
        if (!mate && trying) { onError('missing'); return api.close(); }
        dial();
      }
      if (lostAt && now - lostAt > GRACE) { lostAt = 0; mate = null; link(true); tell(); }
    }, 1000);

    const api = {
      async presence(patch) {
        const next = { ...self.presence };
        for (const k in patch) if (patch[k] === null) delete next[k]; else next[k] = patch[k];
        self.presence = next;
        if (!dirty) { dirty = true; setTimeout(send, 33); }
      },
      peers,
      onPeers(f) { peerSubs.push(f); },
      onConnection(f) { linkSubs.push(f); },
      close() { if (closed) return; closed = true; clearInterval(beat); send(); peerSubs.length = linkSubs.length = 0; setTimeout(() => peer.destroy(), 200); }
    };
    return api;
  }
};
