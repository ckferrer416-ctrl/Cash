import fs from "fs";
import path from "path";

// All data access goes through this file. Today it reads/writes a JSON file
// on disk - see the README for why, and for how to swap in a real database
// (schema.sql has the table definitions already written for that day).

const DB_PATH = path.join(process.cwd(), "data", "db.json");

function readDb() {
  const raw = fs.readFileSync(DB_PATH, "utf8");
  return JSON.parse(raw);
}

function writeDb(db) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
  } catch (err) {
    // On Vercel's production serverless filesystem this directory is
    // read-only, so writes throw here. Surface a clear, actionable error
    // instead of a generic 500.
    const wrapped = new Error(
      "Couldn't save changes: this deployment's filesystem is read-only. " +
        "Connect a real database (see README.md > Going to production) to enable persistent writes."
    );
    wrapped.cause = err;
    throw wrapped;
  }
}

export function getOffices() {
  return readDb().offices;
}

export function getOfficeName(code) {
  const off = getOffices().find((o) => o.code === code);
  return off ? off.name : code;
}

export function getParticulars() {
  return readDb().particulars;
}

export function getParticularById(id) {
  return getParticulars().find((p) => p.id === id) || null;
}

export function getUsers() {
  return readDb().users.map(({ passwordHash, ...rest }) => rest);
}

export function getUserByUsername(username) {
  return readDb().users.find((u) => u.username === username) || null;
}

export function getApplicationTypes() {
  return readDb().applicationTypes;
}

export function getTransmittals() {
  return readDb().transmittals;
}

export function getOrBooklets() {
  return readDb().orBooklets;
}

export function getCollections({ office, q, from, to, includeVoided = true } = {}) {
  let rows = readDb().collections;
  if (office) rows = rows.filter((c) => c.office === office);
  if (from) rows = rows.filter((c) => c.orDate >= from);
  if (to) rows = rows.filter((c) => c.orDate <= to);
  if (!includeVoided) rows = rows.filter((c) => !c.voided);
  if (q) {
    const needle = q.trim().toLowerCase();
    rows = rows.filter(
      (c) =>
        c.payor.toLowerCase().includes(needle) ||
        String(c.orNumber).includes(needle)
    );
  }
  return [...rows].sort((a, b) => (a.orDate < b.orDate ? 1 : a.orDate > b.orDate ? -1 : b.orNumber - a.orNumber));
}

export function getCollectionById(id) {
  return readDb().collections.find((c) => c.id === Number(id)) || null;
}

export function addCollection({ payor, office, orDate, lineItems, collector, cashier }) {
  const db = readDb();
  const cleanItems = (lineItems || [])
    .filter((li) => li.particularId && Number(li.amount) > 0)
    .map((li) => ({ particularId: li.particularId, amount: Number(li.amount) }));
  if (cleanItems.length === 0) {
    throw new Error("At least one particular with an amount is required.");
  }
  const record = {
    id: db.collections.length ? Math.max(...db.collections.map((c) => c.id)) + 1 : 1,
    orNumber: db.nextOrNumber,
    orDate: orDate || new Date().toISOString().slice(0, 10),
    payor: payor.trim(),
    office,
    lineItems: cleanItems,
    total: Math.round(cleanItems.reduce((s, li) => s + li.amount, 0) * 100) / 100,
    depositoryBank: "",
    checkNo: "",
    checkDate: null,
    collector: collector || "",
    cashier: cashier || "",
    printed: false,
    voided: false,
  };
  db.collections.push(record);
  db.nextOrNumber += 1;
  writeDb(db);
  return record;
}

export function voidCollection(id) {
  const db = readDb();
  const rec = db.collections.find((c) => c.id === Number(id));
  if (!rec) throw new Error("Collection not found.");
  rec.voided = true;
  writeDb(db);
  return rec;
}

export function getNextOrNumber() {
  return readDb().nextOrNumber;
}

export function getSummary() {
  const db = readDb();
  const active = db.collections.filter((c) => !c.voided);
  const totalAmount = Math.round(active.reduce((s, c) => s + c.total, 0) * 100) / 100;
  const totalCount = active.length;

  const byOfficeMap = {};
  for (const c of active) {
    byOfficeMap[c.office] = byOfficeMap[c.office] || { office: c.office, amount: 0, count: 0 };
    byOfficeMap[c.office].amount += c.total;
    byOfficeMap[c.office].count += 1;
  }
  const byOffice = Object.values(byOfficeMap)
    .map((r) => ({ ...r, amount: Math.round(r.amount * 100) / 100, name: getOfficeName(r.office) }))
    .sort((a, b) => b.amount - a.amount);

  const byParticularMap = {};
  for (const c of active) {
    for (const li of c.lineItems) {
      byParticularMap[li.particularId] = byParticularMap[li.particularId] || {
        id: li.particularId,
        amount: 0,
        count: 0,
      };
      byParticularMap[li.particularId].amount += li.amount;
      byParticularMap[li.particularId].count += 1;
    }
  }
  const particulars = getParticulars();
  const byParticular = Object.values(byParticularMap)
    .map((r) => {
      const p = particulars.find((p) => p.id === r.id);
      return { ...r, amount: Math.round(r.amount * 100) / 100, name: p ? p.name : r.id };
    })
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 8);

  return { totalAmount, totalCount, byOffice, byParticular };
}
