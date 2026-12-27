(() => {
  'use strict'
  const host = ()=>globalThis.TeleOS;
  function requireSave(ok) {
    if (!ok) throw Error('Save Data changed. Close the game and reopen it.');
  }
  function ordered(value) {
    return JSON.stringify(value, (_, v)=>v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((k)=>[
          k,
          v[k]
        ])) : v);
  }
  function saveNotice(message) {
    let el = document.getElementById('save-notice');
    if (!el) {
      el = document.createElement('div');
      el.id = 'save-notice';
      el.setAttribute('role', 'alert');
      el.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none;bottom:2%;left:8%;right:8%;padding:12px;background:#291c31;color:white;text-align:center;font:600 clamp(14px,2vw,24px)/1.4 system-ui;border:2px solid #ffc472;border-radius:8px';
      document.body.append(el);
    }
    el.textContent = message;
  }
  function cannotOpen() {
    saveNotice('Unable to open Save Data. Close the game and check Settings → Save Data before playing again. Your original files are still in place.');
  }
  async function openManaged(plan) {
    const api = host()?.saves;
    if (!api) return null;
    requireSave(api.version === 1 && api.schema === 1 && api.capacity === plan.keys.length && api.model === (plan.model || 'independent'));
    const legacy = (event)=>{
      const { slot, copies, states, propose } = event.detail;
      propose(plan.recover(copies, slot - 1, states));
    };
    let list;
    window.addEventListener('teleos:saves-legacy-v1', legacy);
    try {
      list = await api.list();
    } catch (error) {
      if (error?.code === 'LEGACY') return null;
      throw error;
    } finally{
      window.removeEventListener('teleos:saves-legacy-v1', legacy);
    }
    requireSave(list.length === plan.keys.length);
    const files = [];
    const keys = new Map();
    for (const [i, names] of plan.keys.entries()){
      const desc = list[i];
      requireSave(desc.slot === i + 1 && desc.token);
      const file = {
        ...desc,
        copies: names.map(()=>null)
      };
      files.push(file);
      names.forEach((name, j)=>keys.set(name, [
          i,
          j
        ]));
      if (file.status === 'ready') {
        const { token, entry } = await api.read(i + 1);
        requireSave(entry && entry.schema === 1 && entry.saveId && token === file.token);
        file.id = entry.saveId;
        try {
          file.copies = plan.unpack(entry.payload, i);
          requireSave(file.copies.length === names.length && file.copies.some((s)=>s !== null));
        } catch  {
          file.status = 'damaged';
        }
      }
      if (![
        'ready',
        'empty'
      ].includes(file.status)) {
        requireSave(list.length > 1);
        file.copies = names.map(()=>'!');
      }
    }
    let capturing = false, suspended = false, refreshing = 0, erasing = false, resumeID = 0;
    let checkpoint = null;
    let capture;
    const request = (file, data)=>({
        slot: file.slot,
        token: file.token,
        label: data.label,
        payload: data.payload
      });
    function failed(file) {
      file.failure = true;
      saveNotice('Save Data could not confirm file ' + file.slot + '. Recent progress may be in memory only. Check free space and reopen the game.');
    }
    async function pump(file) {
      while(file.latest && !file.failure && !suspended && !refreshing){
        const snapshot = file.latest;
        try {
          const ack = await api.write(request(file, snapshot));
          requireSave(ack.token && ack.saveId && (!file.id || ack.saveId === file.id));
          file.token = ack.token;
          file.id = ack.saveId;
          file.status = 'ready';
          if (file.latest === snapshot) delete file.latest;
        } catch (e) {
          if (!(suspended && e?.code === 'BUSY')) failed(file);
          return;
        }
      }
    }
    function queue(file) {
      if (file.writing || !file.latest || file.failure || suspended || refreshing) return;
      file.writing = pump(file).finally(()=>{
        delete file.writing;
        queue(file);
      });
    }
    async function flush(index) {
      const file = files[index];
      while(file.writing)await file.writing;
      return !file.failure && !file.latest;
    }
    function update(key, text) {
      const address = keys.get(key);
      if (!address) {
        if (text === null) localStorage.removeItem(key);
        else localStorage.setItem(key, text);
        return;
      }
      const [i, j] = address, file = files[i];
      requireSave(!file.failure && !erasing && (!refreshing || capturing) && [
        'ready',
        'empty'
      ].includes(file.status));
      if (file.copies[j] === text) return;
      requireSave(!suspended || capturing);
      const copies = file.copies.slice();
      copies[j] = text;
      const data = plan.pack(copies, j, i);
      if (data) {
        file.latest = JSON.parse(JSON.stringify(data));
        if (!capturing) queue(file);
      }
      file.copies = copies;
    }
    async function erase(index) {
      if (host()?.fullscreen || document.fullscreenElement || suspended || refreshing || erasing) return false;
      erasing = true;
      const file = files[index];
      try {
        if (!await flush(index) || file.status !== 'ready' || host()?.fullscreen || document.fullscreenElement) return false;
        const desc = await api.erase({
          slot: file.slot,
          token: file.token
        });
        requireSave(desc.status === 'empty' && desc.slot === file.slot && desc.token);
        files[index] = {
          ...desc,
          copies: plan.keys[index].map(()=>null)
        };
        return true;
      } catch (error) {
        if (error?.code !== 'CANCELLED') failed(file);
        return false;
      } finally{
        erasing = false;
      }
    }
    api.setCheckpointProvider(()=>{
      suspended = true;
      if (refreshing || erasing) return null;
      capturing = true;
      try {
        capture?.();
        const pending = files.filter((file)=>file.latest && !file.failure);
        requireSave(pending.length <= 1);
        const file = pending[0];
        checkpoint = file ? request(file, file.latest) : null;
        return checkpoint;
      } finally{
        capturing = false;
      }
    });
    window.addEventListener('teleos:suspend', ()=>{
      suspended = true;
    });
    window.addEventListener('teleos:resume', async ()=>{
      suspended = false;
      refreshing++;
      const epoch = ++resumeID;
      try {
        await Promise.all(files.map((f)=>f.writing));
        const fresh = await api.list();
        if (epoch !== resumeID || suspended) return;
        requireSave(fresh.length === files.length);
        for (const [i, row] of fresh.entries()){
          const file = files[i];
          requireSave(row.slot === file.slot);
          if (row.token === file.token && checkpoint?.slot !== file.slot) continue;
          requireSave(checkpoint?.slot === file.slot && row.status === 'ready');
          const { token, entry } = await api.read(row.slot);
          if (epoch !== resumeID || suspended) return;
          requireSave(entry && token === row.token && (!file.id || entry.saveId === file.id) && ordered(checkpoint.payload) === ordered(entry.payload));
          file.token = token;
          file.id = entry.saveId;
          file.status = 'ready';
          delete file.latest;
        }
        if (!suspended && epoch === resumeID) checkpoint = null;
      } catch  {
        if (!suspended && epoch === resumeID) files.forEach(failed);
      } finally{
        refreshing--;
        if (!refreshing && !suspended) files.forEach(queue);
      }
    });
    return {
      getItem (key) {
        const address = keys.get(key);
        return address ? files[address[0]].copies[address[1]] : localStorage.getItem(key);
      },
      setItem (key, text) {
        update(key, text);
      },
      removeItem (key) {
        update(key, null);
      },
      get waiting () {
        return !!refreshing || suspended || erasing;
      },
      hasFailed (index) {
        return !!files[index].failure;
      },
      protected (index) {
        return ![
          'ready',
          'empty'
        ].includes(files[index].status);
      },
      flush,
      erase,
      checkpoint (fn) {
        capture = fn;
      }
    };
  }
  Object.assign(globalThis.SB,{openManaged,cannotOpen,saveNotice,ordered})
})()
