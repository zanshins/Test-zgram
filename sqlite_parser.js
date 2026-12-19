'use strict';
/* ══════════════════════════════════════════════════
   Pure-JS SQLite3 Session Parser
   Tested against real Telethon session files.
   
   Telethon (INTEGER PRIMARY KEY = rowid alias):
     Row in record: [null, server_address, port, auth_key, takeout_id]
     dc_id comes from rowid, col[0] is NULL (omitted)
   
   Pyrogram (normal INTEGER column):
     Row in record: [dc_id, api_id, test_mode, auth_key, user_id, is_bot]
══════════════════════════════════════════════════ */

const DC_IPS = {
  1:'149.154.175.53', 2:'149.154.167.51', 3:'149.154.175.100',
  4:'149.154.167.91', 5:'91.108.56.130',
};

function readVarint(buf, pos) {
  let val = 0, i = 0;
  for (; i < 9; i++) {
    if (pos+i >= buf.length) break;
    const b = buf[pos+i];
    if (i < 8) { val = val*128+(b&0x7f); if (!(b&0x80)){i++;break;} }
    else        { val = val*256+b; i++; break; }
  }
  return { val, len: i };
}

function serialSize(t) {
  if (t===0)return 0; if(t===1)return 1; if(t===2)return 2; if(t===3)return 3;
  if (t===4)return 4; if(t===5)return 6; if(t===6)return 8; if(t===7)return 8;
  if (t===8)return 0; if(t===9)return 0;
  if (t>=12&&t%2===0)return(t-12)/2;
  if (t>=13&&t%2===1)return(t-13)/2;
  return 0;
}

function parseRecord(payload) {
  let pos = 0;
  const hv = readVarint(payload, pos);
  const headerEnd = hv.val;
  pos += hv.len;

  const types = [];
  while (pos < headerEnd) {
    const t = readVarint(payload, pos);
    types.push(t.val); pos += t.len;
  }

  const cols = [];
  for (const t of types) {
    if (t===0){cols.push(null);continue;}
    if (t===8){cols.push(0);continue;}
    if (t===9){cols.push(1);continue;}
    const sz = serialSize(t);
    if (pos+sz > payload.length){cols.push(null);continue;}
    if      (t===1) cols.push(payload.readInt8(pos));
    else if (t===2) cols.push(payload.readInt16BE(pos));
    else if (t===3) cols.push(payload.readIntBE(pos,3));
    else if (t===4) cols.push(payload.readInt32BE(pos));
    else if (t===5) cols.push(payload.readIntBE(pos,6));
    else if (t===6) {
      const hi=payload.readUInt32BE(pos), lo=payload.readUInt32BE(pos+4);
      cols.push(hi*0x100000000+lo);
    }
    else if (t===7) cols.push(payload.readDoubleBE(pos));
    else if (t>=12&&t%2===0) cols.push(Buffer.from(payload.slice(pos,pos+sz)));
    else if (t>=13&&t%2===1) cols.push(payload.slice(pos,pos+sz).toString('utf8'));
    else cols.push(null);
    pos += sz;
  }
  return cols;
}

// Read all rows from a leaf table page (0x0d), returns [{rowid, cols}]
function readLeafPage(db, pageNum, pageSize) {
  const rows  = [];
  const base  = (pageNum-1)*pageSize;
  if (base+pageSize > db.length) return rows;
  const hdrOff = pageNum===1 ? 100 : 0;
  if (db[base+hdrOff] !== 0x0d) return rows;

  const cellCount = db.readUInt16BE(base+hdrOff+3);
  const ptrStart  = base+hdrOff+8;

  for (let i=0; i<cellCount; i++) {
    try {
      const cellPtr = db.readUInt16BE(ptrStart+i*2);
      if (!cellPtr || cellPtr >= pageSize) continue;
      const cellOff = base+cellPtr;

      const ps  = readVarint(db, cellOff);
      let   pos = cellOff+ps.len;
      const ri  = readVarint(db, pos);
      pos      += ri.len;

      const payLen = Math.min(ps.val, db.length-pos);
      if (payLen<=0) continue;
      const cols = parseRecord(db.slice(pos, pos+payLen));
      rows.push({ rowid: ri.val, cols });
    } catch(_){}
  }
  return rows;
}

function walkBtree(db, pageNum, pageSize) {
  const rows  = [];
  const base  = (pageNum-1)*pageSize;
  if (base+pageSize > db.length) return rows;
  const hdrOff = pageNum===1 ? 100 : 0;
  const ptype  = db[base+hdrOff];

  if (ptype===0x0d) {
    return readLeafPage(db, pageNum, pageSize);
  } else if (ptype===0x05) {
    const cellCount = db.readUInt16BE(base+hdrOff+3);
    const rightmost = db.readUInt32BE(base+hdrOff+8);
    const ptrStart  = base+hdrOff+12;
    for (let i=0; i<cellCount; i++) {
      try {
        const cellPtr  = db.readUInt16BE(ptrStart+i*2);
        if (!cellPtr) continue;
        const childPage = db.readUInt32BE(base+cellPtr);
        rows.push(...walkBtree(db, childPage, pageSize));
      } catch(_){}
    }
    rows.push(...walkBtree(db, rightmost, pageSize));
  }
  return rows;
}

function findTableRootPage(db, pageSize, tableName) {
  const masterRows = readLeafPage(db, 1, pageSize);
  for (const {cols} of masterRows) {
    if ((cols[1]===tableName||cols[2]===tableName) && typeof cols[3]==='number' && cols[3]>0)
      return cols[3];
  }
  return null;
}

/* ══════════════════════════════════════════════════
   MAIN EXPORT
══════════════════════════════════════════════════ */
function parseSQLiteSessionFile(buf) {
  if (!Buffer.isBuffer(buf)) buf = Buffer.from(buf);
  if (buf.slice(0,16).toString('binary') !== 'SQLite format 3\0')
    throw new Error('Not a valid SQLite3 file');

  const pageSize = buf.readUInt16BE(16) || 65536;
  const rootPage = findTableRootPage(buf, pageSize, 'sessions');
  if (!rootPage) throw new Error('sessions table not found in SQLite file');

  const rows = walkBtree(buf, rootPage, pageSize);
  if (!rows.length) throw new Error('sessions table is empty');

  for (const {rowid, cols} of rows) {
    // Find the 256-byte BLOB — this is auth_key regardless of position
    const authKeyIdx = cols.findIndex(c => Buffer.isBuffer(c) && c.length===256);
    if (authKeyIdx === -1) continue;

    const authKey = cols[authKeyIdx];

    /*
      Telethon layout when dc_id = INTEGER PRIMARY KEY:
        SQLite stores PK as rowid alias → col[0] = NULL in record
        Actual columns in record: [null, server_address, port, auth_key, takeout_id]
        authKeyIdx = 3
        → server_address = cols[1] (TEXT/string)
        → port           = cols[2] (INTEGER)
        → dc_id          = rowid

      Pyrogram layout (dc_id is normal column, NOT INTEGER PRIMARY KEY alias):
        [dc_id, api_id, test_mode, auth_key, user_id, is_bot]
        authKeyIdx = 3
        → dc_id  = cols[0] (INTEGER)
        → api_id = cols[1] (INTEGER)
    */

    // Distinguish by what comes before auth_key
    const beforeAuthKey = cols.slice(0, authKeyIdx);
    const hasNullFirst  = beforeAuthKey[0] === null;
    const hasStringIP   = beforeAuthKey.some(c => typeof c === 'string' && c.replace(/^['"]+|['"]+$/g,'').match(/^\d+\.\d+\.\d+\.\d+$/));

    if (hasNullFirst || hasStringIP) {
      // ── Telethon ──────────────────────────────────────────────
      // dc_id from rowid; server_address from first string col
      const dcId = (rowid>=1&&rowid<=5) ? rowid : 2;

      // Find server_address (first string in cols)
      let serverAddr = DC_IPS[dcId]||DC_IPS[2];
      for (const c of cols) {
        if (typeof c === 'string') {
          const clean = c.replace(/^['"\s]+|['"\s]+$/g,'').trim();
          if (clean.match(/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/)) {
            serverAddr = clean; break;
          }
        }
      }

      // Find port (first integer > 0 that's not dc_id)
      let port = 443;
      for (const c of cols) {
        if (typeof c === 'number' && c > 0 && c < 65536 && c !== dcId) {
          port = c; break;
        }
      }

      return { type:'telethon', dcId, serverAddr, port, authKey };

    } else {
      // ── Pyrogram ──────────────────────────────────────────────
      const dcId   = typeof cols[0]==='number'&&cols[0]>=1&&cols[0]<=5 ? cols[0] : (rowid>=1&&rowid<=5?rowid:2);
      const apiId  = typeof cols[1]==='number' ? cols[1] : 2040;
      const userId = typeof cols[4]==='number' ? cols[4] : 0;
      const isBot  = cols[5] ? 1 : 0;
      return { type:'pyrogram', dcId, apiId, userId, isBot, authKey };
    }
  }

  // If we get here, dump debug info
  const dbg = rows.map(({rowid,cols},i)=>
    `row[${i}] rowid=${rowid} [${cols.map(c=>Buffer.isBuffer(c)?`BLOB(${c.length})`:JSON.stringify(c)).join(',')}]`
  ).join(' | ');
  throw new Error(`auth_key not found. Debug: ${dbg}`);
}

function toTelethonString({dcId, serverAddr, port, authKey}) {
  const ip = (serverAddr||DC_IPS[dcId]||DC_IPS[2]).replace(/^['"\s]+|['"\s]+$/g,'');
  const ipBuf = Buffer.alloc(4);
  ip.split('.').forEach((p,i)=>{ipBuf[i]=parseInt(p,10);});
  const portBuf = Buffer.alloc(2); portBuf.writeUInt16BE(port||443);
  const payload = Buffer.concat([Buffer.from([dcId]), ipBuf, portBuf, authKey]);
  return '1'+payload.toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
}

function toPyrogramString({dcId, apiId, authKey, userId, isBot}) {
  const out = Buffer.alloc(271);
  out[0] = dcId;
  out.writeUInt32BE(apiId||2040, 1);
  out[5] = 0;
  authKey.copy(out, 6, 0, 256);
  const uid = userId||0;
  out.writeUInt32BE(Math.floor(uid/0x100000000)>>>0, 262);
  out.writeUInt32BE(uid>>>0, 266);
  out[270] = isBot?1:0;
  return out.toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
}

module.exports = { parseSQLiteSessionFile, toTelethonString, toPyrogramString, DC_IPS };
