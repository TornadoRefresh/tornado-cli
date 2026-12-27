// Built from the tornado-index project (npm run bundle, dist/node.js). Do not edit here.
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod2, isNodeMode, target) => (target = mod2 != null ? __create(__getProtoOf(mod2)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod2 || !mod2.__esModule ? __defProp(target, "default", { value: mod2, enumerable: true }) : target,
  mod2
));
var __toCommonJS = (mod2) => __copyProps(__defProp({}, "__esModule", { value: true }), mod2);

// src/client/node.ts
var node_exports = {};
__export(node_exports, {
  DirectoryStore: () => DirectoryStore,
  agentFetch: () => agentFetch,
  openIndex: () => openIndex
});
module.exports = __toCommonJS(node_exports);
var import_node_fs = __toESM(require("node:fs"), 1);
var import_node_http = __toESM(require("node:http"), 1);
var import_node_https = __toESM(require("node:https"), 1);
var import_node_path = __toESM(require("node:path"), 1);
var import_node_stream = require("node:stream");

// src/shared/bytes.ts
var HEX = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, "0"));
function toHex(bytes, start = 0, end = bytes.length) {
  let s = "";
  for (let i = start; i < end; i++) s += HEX[bytes[i]];
  return s;
}
function fromHex(hex2, length) {
  const s = hex2.startsWith("0x") ? hex2.slice(2) : hex2;
  if (s.length % 2 || /[^0-9a-fA-F]/.test(s) || length !== void 0 && s.length !== length * 2) {
    throw new Error(`bad hex value (expected ${length ?? "whole"} bytes)`);
  }
  const out = new Uint8Array(s.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(s.slice(i * 2, i * 2 + 2), 16);
  return out;
}
var hex32 = (n) => "0x" + n.toString(16).padStart(64, "0");
var quantity = (n) => "0x" + n.toString(16);
var utf8 = (text2) => new TextEncoder().encode(text2);
function concat(parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let pos = 0;
  for (const p of parts) {
    out.set(p, pos);
    pos += p.length;
  }
  return out;
}
var sha256 = async (bytes) => toHex(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)));
async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  let failed = false;
  const run = async () => {
    while (next < items.length && !failed) {
      const i = next++;
      try {
        out[i] = await fn(items[i], i);
      } catch (e) {
        failed = true;
        throw e;
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return out;
}

// src/shared/pools.ts
var ROWS = [
  ["eth", "0.01", "0x199112eb461ea7eec1d75b33343542e1d069b41c", null, "10000000000000000"],
  ["eth", "0.03", "0x398971a7ae0fed4ae435f353ef00d3d4e4c18fd4", null, "30000000000000000"],
  ["eth", "0.1", "0x12d66f87a04a9e220743712ce6d9bb1b5616b8fc", null, "100000000000000000"],
  ["eth", "0.3", "0xf22487b84a618192aa68c0e1da24e9bbd892f774", null, "300000000000000000"],
  ["eth", "1", "0x47ce0c6ed5b0ce3d3a51fdb1c52dc66a7c3c2936", null, "1000000000000000000"],
  ["eth", "3", "0x74185a3f30b873c0ce1f4257298d1cda61be2f9f", null, "3000000000000000000"],
  ["eth", "10", "0x910cbd523d972eb0a6f4cae4618ad62622b39dbf", null, "10000000000000000000"],
  ["eth", "30", "0xc11197f71c7730c8b5db7c84191e07575f1db896", null, "30000000000000000000"],
  ["eth", "100", "0xa160cdab225685da1d56aa342ad8841c3b53f291", null, "100000000000000000000"],
  ["dai", "100", "0xd4b88df4d29f5cedd6857912842cff3b20c8cfa3", "0x6b175474e89094c44da98b954eedeac495271d0f", "100000000000000000000"],
  ["dai", "1000", "0xfd8610d20aa15b7b2e3be39b396a1bc3516c7144", "0x6b175474e89094c44da98b954eedeac495271d0f", "1000000000000000000000"],
  ["dai", "10000", "0x07687e702b410fa43f4cb4af7fa097918ffd2730", "0x6b175474e89094c44da98b954eedeac495271d0f", "10000000000000000000000"],
  ["dai", "100000", "0x23773e65ed146a459791799d01336db287f25334", "0x6b175474e89094c44da98b954eedeac495271d0f", "100000000000000000000000"],
  ["cdai", "5000", "0x22aaa7720ddd5388a3c0a3333430953c68f1849b", "0x5d3a536e4d6dbd6114cc1ead35777bab948e3643", "500000000000"],
  ["cdai", "50000", "0x03893a7c7463ae47d46bc7f091665f1893656003", "0x5d3a536e4d6dbd6114cc1ead35777bab948e3643", "5000000000000"],
  ["cdai", "500000", "0x2717c5e28cf931547b621a5dddb772ab6a35b701", "0x5d3a536e4d6dbd6114cc1ead35777bab948e3643", "50000000000000"],
  ["cdai", "5000000", "0xd21be7248e0197ee08e0c20d4a96debdac3d20af", "0x5d3a536e4d6dbd6114cc1ead35777bab948e3643", "500000000000000"],
  ["usdc", "100", "0xd96f2b1c14db8458374d9aca76e26c3d18364307", "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48", "100000000"],
  ["usdc", "1000", "0x4736dcf1b7a3d580672cce6e7c65cd5cc9cfba9d", "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48", "1000000000"],
  ["usdt", "100", "0x169ad27a470d064dede56a2d3ff727986b15d52b", "0xdac17f958d2ee523a2206206994597c13d831ec7", "100000000"],
  ["usdt", "1000", "0x0836222f2b2b24a3f36f98668ed8f0b38d1a872f", "0xdac17f958d2ee523a2206206994597c13d831ec7", "1000000000"],
  ["wbtc", "0.1", "0x178169b423a011fff22b9e3f3abea13414ddd0f1", "0x2260fac5e5542a773aa44fbcfedf7c193bc2c599", "10000000"],
  ["wbtc", "1", "0x610b717796ad172b316836ac95a2ffad065ceab4", "0x2260fac5e5542a773aa44fbcfedf7c193bc2c599", "100000000"],
  ["wbtc", "10", "0xbb93e510bbcd0b7beb5a853875f9ec60275cf498", "0x2260fac5e5542a773aa44fbcfedf7c193bc2c599", "1000000000"]
];
var POOLS = ROWS.map(([currency, amount, address2, token, denomination]) => ({
  id: `${currency}-${amount}`,
  currency,
  amount,
  address: address2,
  token,
  denomination: BigInt(denomination)
}));
var POOL_BY_ADDRESS = new Map(POOLS.map((p, i) => [p.address, i]));
function poolIndex(id) {
  const i = POOLS.findIndex((p) => p.id === id);
  if (i < 0) throw new Error(`unknown pool ${id}`);
  return i;
}

// src/shared/rows.ts
var count = (v) => Number.isSafeInteger(v) && v >= 0;
var text = (v) => typeof v === "string";
var bool = (v) => typeof v === "boolean";
var decimal = (v) => typeof v === "string" && /^\d+$/.test(v);
var hex = (bytes) => (v) => typeof v === "string" && /^0x[0-9a-f]*$/.test(v) && (bytes === void 0 ? v.length % 2 === 0 : v.length === 2 + bytes * 2);
var [address, hash, data] = [hex(20), hex(32), hex()];
var orNull = (check) => (v) => v === null || check(v);
var COLUMNS = {
  note: [count, hash, data],
  account: [count, count, address, data],
  relayer: [count, count, text, hash, address],
  proposal: [count, hash, count, address, address, count, count, text],
  vote: [count, hash, count, count, address, bool, decimal, orNull(address), orNull(data)],
  delegate: [count, count, address, address],
  undelegate: [count, count, address, address]
};
var RowOrder = class {
  #block = 0;
  #logIndex = -1;
  check(row) {
    const logIndex = typeof row[2] === "number" ? row[2] : void 0;
    if (row[1] > this.#block) this.#logIndex = -1;
    if (row[1] < this.#block || logIndex !== void 0 && logIndex <= this.#logIndex) throw new Error("rows: out of order");
    this.#block = row[1];
    if (logIndex !== void 0) this.#logIndex = logIndex;
  }
};
function* decodeRows(content, order = new RowOrder()) {
  const decoder2 = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
  for (let start = 0; start < content.length; ) {
    const end = content.indexOf(10, start);
    if (end < 0) throw new Error("rows: no newline at the end");
    const row = JSON.parse(decoder2.decode(content.subarray(start, end)));
    const columns = Array.isArray(row) && Object.hasOwn(COLUMNS, row[0]) ? COLUMNS[row[0]] : void 0;
    if (row.length !== (columns?.length ?? -2) + 1 || !columns.every((ok, i) => ok(row[i + 1]))) throw new Error("rows: bad row");
    order.check(row);
    yield row;
    start = end + 1;
  }
}

// src/shared/abi.ts
var AbiError = class extends Error {
};
function slice(data2, start, length) {
  const part = data2.slice(start, start + length);
  if (part.length !== length) throw new AbiError("ABI data too short");
  return part;
}
var word = (data2, i) => "0x" + slice(data2, 2 + i * 64, 64);
function toInt(hex2) {
  const n = Number(BigInt(hex2));
  if (!Number.isSafeInteger(n)) throw new AbiError("ABI integer too large");
  return n;
}
var toAddress = (w) => "0x" + w.slice(-40);
var uint = (n) => n.toString(16).padStart(64, "0");
function dynamic(data2, i) {
  const start = 2 + toInt(word(data2, i)) * 2;
  const length = toInt("0x" + slice(data2, start, 64)) * 2;
  return "0x" + slice(data2, start + 64, length);
}
var decoder = new TextDecoder("utf-8", { ignoreBOM: true });
var dynamicText = (data2, i) => decoder.decode(fromHex(dynamic(data2, i)));

// src/shared/keccak.ts
var MASK = (1n << 64n) - 1n;
var rotl = (x, n) => (x << n | x >> 64n - n) & MASK;
var ROT = Array(25).fill(0n);
var RC = [];
{
  let [x, y] = [1, 0];
  for (let t = 0; t < 24; t++) {
    ROT[x + 5 * y] = BigInt((t + 1) * (t + 2) / 2 % 64);
    [x, y] = [y, (2 * x + 3 * y) % 5];
  }
  let r = 1;
  for (let round = 0; round < 24; round++) {
    let c = 0n;
    for (let j = 0; j < 7; j++) {
      if (r & 1) c |= 1n << BigInt((1 << j) - 1);
      r = r & 128 ? (r << 1 ^ 369) & 255 : r << 1;
    }
    RC.push(c);
  }
}
function permute(a) {
  const at = (i) => a[i];
  for (const rc of RC) {
    const c = [0, 1, 2, 3, 4].map((x) => at(x) ^ at(x + 5) ^ at(x + 10) ^ at(x + 15) ^ at(x + 20));
    for (let i = 0; i < 25; i++) a[i] = at(i) ^ c[(i + 4) % 5] ^ rotl(c[(i + 1) % 5], 1n);
    const b = Array(25).fill(0n);
    for (let x = 0; x < 5; x++) {
      for (let y = 0; y < 5; y++) b[y + 5 * ((2 * x + 3 * y) % 5)] = rotl(at(x + 5 * y), ROT[x + 5 * y]);
    }
    for (let y = 0; y < 25; y += 5) {
      for (let x = 0; x < 5; x++) a[y + x] = b[y + x] ^ ~b[y + (x + 1) % 5] & MASK & b[y + (x + 2) % 5];
    }
    a[0] = at(0) ^ rc;
  }
}
function keccak256(input) {
  const bytes = typeof input === "string" ? utf8(input) : input;
  const rate = 136;
  const padded = new Uint8Array((Math.floor(bytes.length / rate) + 1) * rate);
  padded.set(bytes);
  padded[bytes.length] ^= 1;
  padded[padded.length - 1] ^= 128;
  const view = new DataView(padded.buffer);
  const state = Array(25).fill(0n);
  for (let off = 0; off < padded.length; off += rate) {
    for (let i = 0; i < rate / 8; i++) state[i] = state[i] ^ view.getBigUint64(off + i * 8, true);
    permute(state);
  }
  const out = new Uint8Array(32);
  const outView = new DataView(out.buffer);
  for (let i = 0; i < 4; i++) outView.setBigUint64(i * 8, state[i], true);
  return out;
}
var topic = (signature) => "0x" + toHex(keccak256(signature));
var selector = (signature) => "0x" + toHex(keccak256(signature), 0, 4);

// src/shared/tree.ts
var P = 21888242871839275222246405745257275088548364400416034343698204186575808495617n;
var LEVELS = 20;
var NODE_LEVEL = 8;
var BLOCK = 2 ** NODE_LEVEL;
var ROUNDS = 220;
var C = [0n];
{
  let h = keccak256("mimcsponge");
  for (let i = 1; i < ROUNDS - 1; i++) {
    h = keccak256(h);
    C.push(BigInt("0x" + toHex(h)) % P);
  }
  C.push(0n);
}
function permute2(l, r) {
  for (let i = 0; i < ROUNDS; i++) {
    const t = l + C[i];
    const t2 = t * t % P;
    const next = (r + t2 * t2 % P * t) % P;
    r = l;
    l = next;
  }
  return [r, l];
}
var mimc = (left, right) => {
  const [l, r] = permute2(left, 0n);
  return permute2((l + right) % P, r)[0];
};
var ZEROS = [BigInt("0x" + toHex(keccak256("tornado"))) % P];
for (let i = 0; i < LEVELS; i++) ZEROS.push(mimc(ZEROS[i], ZEROS[i]));
function climb(layer, from, to, hash2, index = -1, siblings = []) {
  for (let level = from; level < to; level++) {
    const zero = ZEROS[level];
    if (index >= 0) {
      siblings.push(layer[index ^ 1] ?? zero);
      index >>= 1;
    }
    const next = [];
    for (let i = 0; i < layer.length; i += 2) next.push(hash2(layer[i], layer[i + 1] ?? zero));
    layer = next;
  }
  return layer[0] ?? ZEROS[to];
}
var blockNode = (leaves, hash2 = mimc) => climb(leaves, 0, NODE_LEVEL, hash2);
var blockLeaves = (tree, block) => {
  const start = block * BLOCK;
  return Array.from({ length: Math.min(BLOCK, tree.count - start) }, (_, i) => tree.leaf(start + i));
};
function nodeLayer(tree, hash2) {
  if (tree.nodes.length > Math.floor(tree.count / BLOCK)) throw new Error("more tree nodes than complete blocks");
  const layer = [...tree.nodes];
  while (layer.length * BLOCK < tree.count) layer.push(blockNode(blockLeaves(tree, layer.length), hash2));
  return layer;
}
var treeRoot = (tree, hash2 = mimc) => climb(nodeLayer(tree, hash2), NODE_LEVEL, LEVELS, hash2);
function merklePath(tree, index, hash2 = mimc) {
  if (!Number.isInteger(index) || index < 0 || index >= tree.count) throw new Error(`no leaf ${index}`);
  const pathElements = [];
  const layer = nodeLayer(tree, hash2);
  const block = index >> NODE_LEVEL;
  const node = climb(blockLeaves(tree, block), 0, NODE_LEVEL, hash2, index % BLOCK, pathElements);
  if (node !== layer[block]) throw new Error(`tree node ${block} does not match its leaves`);
  const root = climb(layer, NODE_LEVEL, LEVELS, hash2, block, pathElements);
  return { root, pathElements, pathIndices: pathElements.map((_, level) => index >> level & 1) };
}

// src/shared/rules.ts
var RATE_LIMITED = /rate.?limit|too many requests|per second|throttl|compute unit/i;
var NEXT_INDEX = selector("nextIndex()");
var LAST_ROOT = selector("getLastRoot()");
var BALANCE_OF = selector("balanceOf(address)");
var IS_SPENT = selector("isSpentArray(bytes32[])");
var PROPOSAL_COUNT = selector("proposalCount()");
var SPENT_BATCH = 500;
async function readWord(call, to, data2, block) {
  const word2 = await call("eth_call", [{ to, data: data2 }, quantity(block)]);
  if (typeof word2 !== "string" || !/^0x[0-9a-fA-F]{64}$/.test(word2)) throw new Error(`${to}: no contract state at block ${block}`);
  return word2.toLowerCase();
}
async function readPool(call, pool, block) {
  const [count2, root, balance] = await Promise.all([
    readWord(call, pool.address, NEXT_INDEX, block),
    readWord(call, pool.address, LAST_ROOT, block),
    pool.token ? readWord(call, pool.token, BALANCE_OF + uint(BigInt(pool.address)), block) : call("eth_getBalance", [pool.address, quantity(block)])
  ]);
  return { deposits: Number(BigInt(count2)), root, balance: BigInt(balance) };
}
async function checkSpent(call, pool, nullifiers, block) {
  const parts = [];
  for (let i = 0; i < nullifiers.length; i += SPENT_BATCH) parts.push(nullifiers.slice(i, i + SPENT_BATCH));
  await mapLimit(parts, 6, async (part) => {
    const array = uint(32) + uint(part.length);
    const reply = await call("eth_call", [{ to: pool.address, data: IS_SPENT + array + part.map((n) => n.slice(2)).join("") }, quantity(block)]);
    if (reply !== "0x" + array + uint(1).repeat(part.length)) throw new Error(`${pool.id}: a nullifier is not spent on chain`);
  });
}
function checkPool(pool, claim, chain, minSurplus = 0n) {
  if (claim.deposits !== chain.deposits) throw new Error(`${pool.id}: ${claim.deposits} deposits, the chain has ${chain.deposits}`);
  if (hex32(claim.root) !== chain.root) throw new Error(`${pool.id}: Merkle root mismatch`);
  const surplus = chain.balance - BigInt(claim.deposits - claim.withdrawals) * pool.denomination;
  if (surplus < minSurplus) {
    const cause = "withdrawals are missing, or the token contract took funds from the pool";
    throw new Error(`${pool.id}: the surplus is ${surplus}, expected at least ${minSurplus}: ${cause}`);
  }
  return surplus;
}
var provesComplete = (pool, surplus) => surplus >= 0n && surplus < pool.denomination;
function checkField(pool, commitment) {
  if (commitment >= P) throw new Error(`${pool.id}: commitment outside the field`);
  return commitment;
}

// src/shared/ed25519.ts
var Q = 2n ** 255n - 19n;
var ORDER = 2n ** 252n + 27742317777372353535851937790883648493n;
var mod = (n) => (n % Q + Q) % Q;
function power(base, exponent) {
  let result = 1n;
  for (base = mod(base); exponent > 0n; exponent >>= 1n) {
    if (exponent & 1n) result = result * base % Q;
    base = base * base % Q;
  }
  return result;
}
var inverse = (n) => power(n, Q - 2n);
var D = mod(-121665n * inverse(121666n));
var SQRT_M1 = power(2n, (Q - 1n) / 4n);
var ZERO = [0n, 1n, 1n, 0n];
function add([x1, y1, z1, t1], [x2, y2, z2, t2]) {
  const a = (y1 - x1) * (y2 - x2);
  const b = (y1 + x1) * (y2 + x2);
  const c = 2n * t1 * t2 % Q * D;
  const d = 2n * z1 * z2;
  const [e, f, g, h] = [mod(b - a), mod(d - c), mod(d + c), mod(b + a)];
  return [mod(e * f), mod(g * h), mod(f * g), mod(e * h)];
}
function multiply(point, scalar) {
  let result = ZERO;
  for (; scalar > 0n; scalar >>= 1n) {
    if (scalar & 1n) result = add(result, point);
    point = add(point, point);
  }
  return result;
}
var littleEndian = (bytes) => BigInt("0x" + toHex(bytes.slice().reverse()));
function decode(bytes) {
  const encoded = littleEndian(bytes);
  const y = encoded & 2n ** 255n - 1n;
  if (y >= Q) return null;
  const [u, v] = [mod(y * y - 1n), mod(D * y * y + 1n)];
  let x = mod(u * v ** 3n * power(u * v ** 7n, (Q - 5n) / 8n));
  if (mod(v * x * x) !== u) x = mod(x * SQRT_M1);
  if (mod(v * x * x) !== u) return null;
  const odd = encoded >> 255n;
  if (x === 0n && odd) return null;
  if ((x & 1n) !== odd) x = Q - x;
  return [x, y, 1n, mod(x * y)];
}
function encode([x, y, z]) {
  const i = inverse(z);
  const n = mod(y * i) | (mod(x * i) & 1n) << 255n;
  return toHex(fromHex(n.toString(16).padStart(64, "0")).reverse());
}
var isSmall = (point) => encode(multiply(point, 8n)) === encode(ZERO);
function isWeak(bytes) {
  const point = decode(bytes);
  return !point || isSmall(point);
}
var BASE = decode(fromHex("58" + "66".repeat(31)));
async function verifyEd25519Slow(publicKey, signature, message) {
  if (publicKey.length !== 32 || signature.length !== 64) return false;
  const r = signature.slice(0, 32);
  const s = littleEndian(signature.slice(32));
  const a = decode(publicKey);
  if (!a || !BASE || s >= ORDER || isWeak(publicKey) || isWeak(r)) return false;
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-512", concat([r, publicKey, message])));
  const k = littleEndian(digest) % ORDER;
  const minusA = [mod(-a[0]), a[1], a[2], mod(-a[3])];
  return encode(add(multiply(BASE, s), multiply(minusA, k))) === toHex(r);
}
async function verifyEd25519(publicKey, signature, message) {
  if (publicKey.length !== 32 || signature.length !== 64) return false;
  let key;
  try {
    key = await crypto.subtle.importKey("raw", publicKey, "Ed25519", false, ["verify"]);
  } catch {
    return verifyEd25519Slow(publicKey, signature, message);
  }
  return !isWeak(publicKey) && !isWeak(signature.slice(0, 32)) && crypto.subtle.verify("Ed25519", key, signature, message);
}

// src/shared/format.ts
var FORMAT = "tornado-index-1";
var CHAIN_ID = 1;
var FIRST = 8912896;
var SLICE_EVENTS = 8192;
var SLICE_BYTES = 2 ** 20;
var LATEST = 10;
var MANIFEST = "manifest.jsonl";
var PACKS = {
  pools: ["core", "details", "nodes"],
  notes: ["notes", "accounts"],
  relayers: ["rows"],
  governance: ["rows"]
};
var PACK_NAMES = Object.keys(PACKS);
var filePath = (pack, dataset, index, file) => `${pack}/${dataset}-${index}-${file.sha256.slice(0, 16)}.gz`;
var listFiles = (m) => PACKS[m.pack].flatMap((dataset) => m.files[dataset].map((file, index) => ({ dataset, index, file, path: filePath(m.pack, dataset, index, file) })));
function manifestLine(m) {
  const { pack, toBlock, toBlockHash, toBlockTime } = m;
  const pools = m.pools?.map(({ id, address: address2, deposits, withdrawals, root, balance, surplus, latest }) => ({
    id,
    address: address2,
    deposits,
    withdrawals,
    root,
    balance,
    surplus,
    latest
  }));
  const files = Object.fromEntries(PACKS[pack].map((d) => [d, m.files[d].map(({ bytes, sha256: sha2562 }) => ({ bytes, sha256: sha2562 }))]));
  return JSON.stringify({ format: FORMAT, pack, chainId: CHAIN_ID, toBlock, toBlockHash, toBlockTime, ...pools && { pools }, files });
}
var isCount = (n) => Number.isSafeInteger(n) && n >= 0;
var isHex = (s, bytes) => typeof s === "string" && s.length === 2 + bytes * 2 && /^0x[0-9a-f]+$/.test(s);
function parseManifest(line, pack) {
  const check = (ok, what) => {
    if (!ok) throw new Error(`bad ${pack} manifest: ${what}`);
  };
  let m;
  let canonical;
  try {
    m = JSON.parse(line);
    if (m.pack === pack) canonical = manifestLine(m);
  } catch {
    throw new Error(`bad ${pack} manifest: cannot be read`);
  }
  check(canonical === line, "wrong format, pack or chain, or not in canonical form");
  check(isCount(m.toBlock) && m.toBlock >= FIRST && m.toBlock <= 4294967295, "toBlock");
  check(isHex(m.toBlockHash, 32) && isCount(m.toBlockTime) && m.toBlockTime > 0, "block");
  for (const dataset of PACKS[pack]) {
    const files = m.files[dataset];
    check(files.length > 0 && files.every((f) => isCount(f.bytes) && /^[0-9a-f]{64}$/.test(f.sha256)), dataset);
  }
  check(pack === "pools" === (m.pools !== void 0), "pools");
  if (m.pools) {
    check(m.pools.length === POOLS.length, "number of pools");
    m.pools.forEach((p, i) => {
      check(p.id === POOLS[i].id && p.address === POOLS[i].address, "pool list");
      check(isCount(p.deposits) && isCount(p.withdrawals) && isHex(p.root, 32), `${p.id}`);
      check(/^\d+$/.test(p.balance) && /^-?\d+$/.test(p.surplus), `${p.id} balance`);
      check(p.latest.length === Math.min(LATEST, p.deposits) && p.latest.every(isCount), `${p.id} latest`);
    });
    const events = m.pools.reduce((n, p) => n + p.deposits + p.withdrawals, 0);
    const slices = Math.max(1, Math.ceil(events / SLICE_EVENTS));
    check(m.files.core.length === slices && m.files.details.length === slices && m.files.nodes.length === 1, "number of slices");
  }
  return m;
}
function splitManifest(text2) {
  const lines = text2.split("\n");
  if (lines.length < 2 || lines.pop() !== "") throw new Error("bad manifest: no newline at the end");
  return { line: lines[0], signatures: lines.slice(1) };
}
async function checkSignature({ line, signatures }, publicKeys) {
  const keys = [publicKeys].flat();
  if (!keys.every((k) => /^[0-9a-f]{64}$/.test(k))) throw new Error("a public key is 64 lower-case hex digits");
  for (const s of signatures) {
    const [, key, signature] = /^ed25519 ([0-9a-f]{64}) ([0-9a-f]{128})$/.exec(s) ?? [];
    if (key && keys.includes(key) && await verifyEd25519(fromHex(key, 32), fromHex(signature, 64), utf8(line))) return;
  }
  throw new Error("the manifest has no valid signature by the expected key");
}

// src/shared/slices.ts
var Column = class {
  bytes;
  width;
  length;
  constructor(bytes, width) {
    this.bytes = bytes;
    this.width = width;
    this.length = bytes.length / width;
  }
  hex(i) {
    if (!(i >= 0 && i < this.length)) throw new Error(`no row ${i}`);
    return "0x" + toHex(this.bytes, i * this.width, (i + 1) * this.width);
  }
  /** Position of a value, or -1. */
  indexOf(value) {
    const { bytes, width } = this;
    next: for (let at = 0; at < bytes.length; at += width) {
      for (let j = 0; j < width; j++) if (bytes[at + j] !== value[j]) continue next;
      return at / width;
    }
    return -1;
  }
};
var CORE = { magic: "TCCORE01", deposit: 32 + 4, withdrawal: 32 };
var DETAILS = { magic: "TCDETL01", deposit: 4 + 32 + 20, withdrawal: 4 + 4 + 32 + 20 + 32 };
var NODES = "TCNODE01";
var Reader = class {
  #bytes;
  #view;
  #at = 0;
  constructor(bytes, magic) {
    this.#bytes = bytes;
    this.#view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (new TextDecoder().decode(this.take(magic.length)) !== magic) throw new Error(`not a ${magic} file`);
  }
  take(length) {
    if (this.#at + length > this.#bytes.length) throw new Error("file too short");
    this.#at += length;
    return this.#bytes.subarray(this.#at - length, this.#at);
  }
  u32() {
    this.take(4);
    return this.#view.getUint32(this.#at - 4);
  }
  deltas(n) {
    let v = 0;
    return Array.from({ length: n }, () => v += this.u32());
  }
  column(n, width) {
    return new Column(this.take(n * width), width);
  }
  end() {
    if (this.#at !== this.#bytes.length) throw new Error("file too long");
  }
};
function decodeHeader(r, index) {
  if (r.u32() !== index) throw new Error("wrong slice index");
  const n = r.u32();
  const headers = [];
  let events = 0;
  for (let i = 0; i < n; i++) {
    const h = { pool: r.u32(), firstDeposit: r.u32(), deposits: r.u32(), firstWithdrawal: r.u32(), withdrawals: r.u32() };
    if (i > 0 && h.pool <= headers[i - 1].pool) throw new Error("pools out of order");
    if (h.deposits + h.withdrawals === 0) throw new Error("empty group");
    events += h.deposits + h.withdrawals;
    headers.push(h);
  }
  if (events > SLICE_EVENTS) throw new Error("too many events in a slice");
  return headers;
}
function decodeCore(bytes, index) {
  const r = new Reader(bytes, CORE.magic);
  const headers = decodeHeader(r, index);
  const commitments = headers.map((h) => r.column(h.deposits, 32));
  const nullifiers = headers.map((h) => r.column(h.withdrawals, 32));
  const times = headers.map((h) => r.deltas(h.deposits));
  r.end();
  return headers.map((h, i) => ({ ...h, commitments: commitments[i], nullifiers: nullifiers[i], depositTimes: times[i] }));
}
function decodeDetails(bytes, index) {
  const r = new Reader(bytes, DETAILS.magic);
  const headers = decodeHeader(r, index);
  const each = (fn) => headers.map(fn);
  const depositBlocks = each((h) => r.deltas(h.deposits));
  const withdrawalBlocks = each((h) => r.deltas(h.withdrawals));
  const withdrawalTimes = each((h) => r.deltas(h.withdrawals));
  const depositTxs = each((h) => r.column(h.deposits, 32));
  const withdrawalTxs = each((h) => r.column(h.withdrawals, 32));
  const froms = each((h) => r.column(h.deposits, 20));
  const tos = each((h) => r.column(h.withdrawals, 20));
  const fees = each((h) => r.column(h.withdrawals, 32));
  r.end();
  return headers.map((h, i) => ({
    ...h,
    depositBlocks: depositBlocks[i],
    withdrawalBlocks: withdrawalBlocks[i],
    withdrawalTimes: withdrawalTimes[i],
    depositTxs: depositTxs[i],
    withdrawalTxs: withdrawalTxs[i],
    froms: froms[i],
    tos: tos[i],
    fees: fees[i]
  }));
}
function toGroups(core, details) {
  const key = ({ pool, firstDeposit, deposits, firstWithdrawal, withdrawals }) => [pool, firstDeposit, deposits, firstWithdrawal, withdrawals].join();
  if (core.map(key).join(";") !== details.map(key).join(";")) throw new Error("core and details do not match");
  return core.map((c, i) => {
    const d = details[i];
    return {
      pool: c.pool,
      firstDeposit: c.firstDeposit,
      firstWithdrawal: c.firstWithdrawal,
      deposits: c.depositTimes.map((time, j) => ({
        commitment: c.commitments.hex(j),
        time,
        block: d.depositBlocks[j],
        tx: d.depositTxs.hex(j),
        from: d.froms.hex(j)
      })),
      withdrawals: d.withdrawalTimes.map((time, j) => ({
        nullifierHash: c.nullifiers.hex(j),
        time,
        block: d.withdrawalBlocks[j],
        tx: d.withdrawalTxs.hex(j),
        to: d.tos.hex(j),
        fee: BigInt(d.fees.hex(j))
      }))
    };
  });
}
function decodeNodes(bytes, deposits) {
  const r = new Reader(bytes, NODES);
  if (r.u32() !== deposits.length) throw new Error("nodes: wrong number of pools");
  const counts = deposits.map(() => r.u32());
  if (counts.some((n, i) => n !== Math.floor(deposits[i] / BLOCK))) throw new Error("nodes: wrong count");
  const nodes = counts.map((n) => {
    const column = r.column(n, 32);
    return Array.from({ length: n }, (_, i) => BigInt(column.hex(i)));
  });
  r.end();
  return nodes;
}

// src/client/source.ts
var MANIFEST_LIMIT = 8 * 2 ** 20;
var DAY_SECONDS = 24 * 3600;
var STALL_MS = 2e4;
var TOTAL_MS = 3e4;
var BYTES_PER_MS = 2;
var PARALLEL = 6;
var TimeoutError = class extends Error {
};
async function readCapped(stream, limit, onChunk = () => {
}) {
  const chunks = [];
  let size = 0;
  const reader = stream.getReader();
  for (; ; ) {
    const { done, value } = await reader.read();
    if (done) return concat(chunks);
    onChunk();
    size += value.length;
    if (size > limit) {
      reader.cancel().catch(() => {
      });
      throw new Error("larger than declared");
    }
    chunks.push(value);
  }
}
function checkKey(key) {
  if (!/^[0-9a-f]{64}$/.test(key)) throw new Error("a public key is 64 lower-case hex digits");
  return key;
}
var Source = class {
  #mirrors;
  /** What a manifest kept by the browser may be signed by. */
  #keys;
  #maxAge;
  #minToBlock;
  #fetch;
  #store;
  #keepsAll;
  /** The newest manifest seen; what the store keeps can be lost. */
  #newest = /* @__PURE__ */ new Map();
  /** Mirrors that kept us waiting are asked last from then on. */
  #slow = /* @__PURE__ */ new Set();
  constructor({ mirrors, publicKey, maxAge = 3 * DAY_SECONDS, minToBlock = 0, persist = true, store, fetch: fetcher }) {
    if (!mirrors.length && !store) throw new Error("no mirrors");
    if (publicKey !== null) {
      if (typeof publicKey !== "string") throw new Error("publicKey is required (null to accept unsigned data)");
      checkKey(publicKey);
    }
    if (!(maxAge > 0)) throw new Error("maxAge must be positive");
    if (!Number.isSafeInteger(minToBlock) || minToBlock < 0) throw new Error("minToBlock must be a block number");
    this.#mirrors = mirrors.map((mirror) => {
      const [url, key] = mirror.split(/#(.*)/s);
      return { url: url.replace(/\/+$/, ""), key: key === void 0 ? publicKey : checkKey(key) };
    });
    this.#keys = [...new Set(this.#mirrors.map((m) => m.key))].sort();
    this.#maxAge = maxAge;
    this.#minToBlock = minToBlock;
    this.#fetch = fetcher ?? ((...args) => fetch(...args));
    this.#keepsAll = store !== void 0;
    this.#store = store ?? new BrowserStore(persist ? `tornado-index-${this.#keys.map((k) => k ?? "unsigned").join("-")}` : null);
  }
  async #download(url, limit, total, cache) {
    const abort = new AbortController();
    let timer;
    const alive = () => {
      clearTimeout(timer);
      timer = setTimeout(() => abort.abort(), STALL_MS);
    };
    alive();
    const deadline = setTimeout(() => abort.abort(), total);
    try {
      const response = await this.#fetch(url, { cache, credentials: "omit", referrerPolicy: "no-referrer", signal: abort.signal });
      if (!response.ok || !response.body) throw new Error(`HTTP ${response.status}`);
      return await readCapped(response.body, limit, alive);
    } catch (e) {
      throw abort.signal.aborted ? new TimeoutError("timed out") : e;
    } finally {
      clearTimeout(timer);
      clearTimeout(deadline);
    }
  }
  #ordered() {
    return [...this.#mirrors].sort((a, b) => Number(this.#slow.has(a)) - Number(this.#slow.has(b)));
  }
  #failed(mirror, error) {
    if (error instanceof TimeoutError) this.#slow.add(mirror);
    return `${mirror.url}: ${error.message}`;
  }
  isStale(manifest) {
    return Date.now() / 1e3 - manifest.toBlockTime > this.#maxAge;
  }
  async #parse(bytes, pack, keys, isStored = false) {
    const signed = splitManifest(new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes));
    const isTrusted = isStored && this.#keepsAll && (!signed.signatures.length || !this.#mirrors.length);
    if (!isTrusted && !keys.includes(null)) await checkSignature(signed, keys);
    const manifest = parseManifest(signed.line, pack);
    if (manifest.toBlockTime > Date.now() / 1e3 + DAY_SECONDS) throw new Error("its time lies in the future");
    if (manifest.toBlock < this.#minToBlock) throw new Error(`older than block ${this.#minToBlock}`);
    return manifest;
  }
  /** The first mirror's manifest that is recent and not older than one seen before; else the newest that can be had. */
  async manifest(pack) {
    const name = `${pack}/${MANIFEST}`;
    const load = async () => {
      const saved = await this.#store.get(name);
      return saved && await this.#parse(saved, pack, this.#keys, true).catch(() => null);
    };
    const newer = (a, b) => a && b ? a.toBlock >= b.toBlock ? a : b : a ?? b;
    let best = newer(this.#newest.get(pack), await load());
    let bestBytes;
    const problems = [];
    for (const mirror of this.#ordered()) {
      try {
        const bytes = await this.#download(`${mirror.url}/${pack}/${MANIFEST}`, MANIFEST_LIMIT, TOTAL_MS, "no-store");
        const manifest = await this.#parse(bytes, pack, [mirror.key]);
        if (best && manifest.toBlock < best.toBlock) throw new Error(`has block ${manifest.toBlock}, but ${best.toBlock} was published`);
        if (this.#keepsAll) await this.#update(manifest, bytes, best);
        best = manifest;
        bestBytes = bytes;
        if (!this.isStale(manifest)) break;
      } catch (e) {
        problems.push(this.#failed(mirror, e));
      }
    }
    if (!best) throw new Error(`${pack}: no usable manifest (${problems.join("; ") || "nothing is stored"})`);
    this.#newest.set(pack, best);
    if (this.#keepsAll) return best;
    const stored = await load();
    if (bestBytes && !(stored && stored.toBlock > best.toBlock)) await this.#store.put(name, bestBytes);
    const names = new Set(listFiles(best).map((f) => f.path));
    await this.#store.prune((name2) => name2.startsWith(`${pack}/`) && !name2.endsWith(MANIFEST) && !names.has(name2));
    return best;
  }
  /** Files of the manifest before stay until the next update, since another process may still read them. */
  async #update(manifest, bytes, before) {
    const { pack } = manifest;
    const name = `${pack}/${MANIFEST}`;
    const saved = await this.#store.get(name);
    if (saved && toHex(saved) === toHex(bytes)) return;
    await mapLimit(listFiles(manifest), PARALLEL, async ({ dataset, index, file, path: path2 }) => {
      if (!await this.#store.get(path2)) await this.file(pack, dataset, index, file);
    });
    const stored = await this.#store.get(name);
    const other = stored && await this.#parse(stored, pack, this.#keys, true).catch(() => null);
    if (other && other.toBlock > manifest.toBlock) return;
    await this.#store.put(name, bytes);
    const names = new Set([manifest, before, other].flatMap((m) => m ? listFiles(m).map((f) => f.path) : []));
    await this.#store.prune((name2) => name2.startsWith(`${pack}/`) && !names.has(name2));
  }
  /** One file, checked against its hash. */
  async file(pack, dataset, index, file) {
    const name = filePath(pack, dataset, index, file);
    const unpack = async (packed) => {
      let content = packed;
      if (packed[0] === 31 && packed[1] === 139) {
        content = await readCapped(new Blob([packed]).stream().pipeThrough(new DecompressionStream("gzip")), file.bytes);
      }
      if (content.length !== file.bytes || await sha256(content) !== file.sha256) throw new Error("does not match the manifest");
      return content;
    };
    const saved = await this.#store.get(name);
    if (saved) {
      try {
        return await unpack(saved);
      } catch {
      }
    }
    const problems = [];
    for (const mirror of this.#ordered()) {
      for (const cache of ["default", "reload"]) {
        let packed;
        try {
          packed = await this.#download(`${mirror.url}/${name}`, file.bytes + 65536, TOTAL_MS + file.bytes / BYTES_PER_MS, cache);
        } catch (e) {
          problems.push(this.#failed(mirror, e));
          break;
        }
        try {
          const content = await unpack(packed);
          await this.#store.put(name, packed);
          return content;
        } catch (e) {
          problems.push(this.#failed(mirror, e));
        }
      }
    }
    throw new Error(`${name}: cannot be loaded (${problems.join("; ") || "missing or damaged in the store"})`);
  }
};
var BrowserStore = class _BrowserStore {
  #open;
  constructor(name) {
    this.#open = name !== null && typeof caches !== "undefined" ? caches.open(name).catch(() => null) : Promise.resolve(null);
    if (name !== null) this.#open.then((cache) => cache && _BrowserStore.#dropOthers(name)).catch(() => {
    });
  }
  /** What was kept for publishers that are no longer in use. */
  static async #dropOthers(name) {
    for (const other of await caches.keys()) if (other.startsWith("tornado-index-") && other !== name) await caches.delete(other);
  }
  static #url = (name) => `https://tornado-index.invalid/${name}`;
  async get(name) {
    try {
      const response = await (await this.#open)?.match(_BrowserStore.#url(name));
      return response ? new Uint8Array(await response.arrayBuffer()) : null;
    } catch {
      return null;
    }
  }
  async put(name, content) {
    try {
      await (await this.#open)?.put(_BrowserStore.#url(name), new Response(content));
    } catch {
    }
  }
  async prune(isOld) {
    try {
      const cache = await this.#open;
      for (const request of await cache?.keys() ?? []) {
        if (isOld(new URL(request.url).pathname.slice(1))) await cache.delete(request);
      }
    } catch {
    }
  }
};

// src/shared/events.ts
var T = {
  deposit: topic("Deposit(bytes32,uint32,uint256)"),
  withdrawal: topic("Withdrawal(address,bytes32,address,uint256)"),
  note: topic("EncryptedNote(address,bytes)"),
  echo: topic("Echo(address,bytes)"),
  relayer: topic("RelayerRegistered(bytes32,string,address,uint256)"),
  proposal: topic("ProposalCreated(uint256,address,address,uint256,uint256,string)"),
  vote: topic("Voted(uint256,address,bool,uint256)"),
  delegated: topic("Delegated(address,address)"),
  undelegated: topic("Undelegated(address,address)")
};
var ROUTERS = [
  "0x905b63fff465b9ffbf41dea908ceb12478ec7601",
  "0x722122df12d4e14e13ac3b6895a86e84145b6967",
  "0xd90e2f925da726b50c4ed8d0fb90ad053324f31b"
];
var ECHO = "0x9b27dd5bb15d42dc224fcd0b7caebbe16161df42";
var REGISTRY = "0x58e8dcc13be9780fc42e8723d8ead4cf46943df2";
var GOVERNANCE = "0x5efda50f22d34f262c29268506c5fa42cb56a1ce";
var FILTERS = {
  pools: { address: POOLS.map((p) => p.address), topics: [[T.deposit, T.withdrawal]] },
  notes: { address: [...ROUTERS, ECHO], topics: [[T.note, T.echo]] },
  relayers: { address: [REGISTRY], topics: [[T.relayer]] },
  governance: { address: [GOVERNANCE], topics: [[T.proposal, T.vote, T.delegated, T.undelegated]] }
};
var matches = (filter, log) => filter.address.includes(log.address) && filter.topics[0].includes(log.topics[0]);
function parseLogs(raw, filter, from, to) {
  let last = { block: -1, logIndex: -1 };
  return raw.map((l) => {
    const log = {
      address: l.address.toLowerCase(),
      topics: l.topics.map((t) => t.toLowerCase()),
      data: l.data.toLowerCase(),
      block: Number(l.blockNumber),
      logIndex: Number(l.logIndex),
      tx: l.transactionHash.toLowerCase()
    };
    if (l.removed || !matches(filter, log)) throw new Error("the RPC returned a log outside the filter");
    if (!(log.block >= from && log.block <= to)) throw new Error("the RPC returned a log outside the range");
    if (!(log.block > last.block || log.block === last.block && log.logIndex > last.logIndex)) throw new Error("the RPC returned logs out of order");
    last = log;
    return log;
  });
}
function parsePoolLog({ address: address2, topics, data: data2, block, tx }) {
  const pool = POOL_BY_ADDRESS.get(address2);
  if (pool === void 0) throw new Error("not a pool");
  if (topics[0] === T.deposit) {
    return { type: "deposit", pool, block, tx, commitment: topics[1], leafIndex: toInt(word(data2, 0)), time: toInt(word(data2, 1)) };
  }
  return { type: "withdrawal", pool, block, tx, to: toAddress(word(data2, 0)), nullifierHash: word(data2, 1), fee: BigInt(word(data2, 2)) };
}
var isVote = (log) => log.topics[0] === T.vote;
function parseRow(log, vote) {
  try {
    return decodeRow(log, vote);
  } catch (e) {
    if (e instanceof AbiError) return null;
    throw e;
  }
}
function decodeRow({ topics, data: data2, block, logIndex, tx }, vote) {
  const topic2 = (i) => {
    if (topics[i] === void 0) throw new AbiError("topic missing");
    return topics[i];
  };
  switch (topics[0]) {
    case T.note: {
      const note = dynamic(data2, 0);
      return note === "0x" ? null : ["note", block, tx, note];
    }
    case T.echo:
      return ["account", block, logIndex, toAddress(topic2(1)), dynamic(data2, 0)];
    case T.relayer:
      return ["relayer", block, logIndex, dynamicText(data2, 1), word(data2, 0), toAddress(word(data2, 2))];
    case T.proposal: {
      const time = (i) => Number([BigInt(word(data2, i)), BigInt(Number.MAX_SAFE_INTEGER)].reduce((a, b) => a < b ? a : b));
      const [target, start, end] = [toAddress(word(data2, 0)), time(1), time(2)];
      return ["proposal", block, tx, toInt(topic2(1)), toAddress(topic2(2)), target, start, end, dynamicText(data2, 3)];
    }
    case T.vote: {
      const votes = BigInt(word(data2, 0)).toString();
      const support = BigInt(topic2(3)) === 1n;
      return ["vote", block, tx, vote.time, toInt(topic2(1)), toAddress(topic2(2)), support, votes, vote.from, vote.input];
    }
    case T.delegated:
    case T.undelegated:
      return [topics[0] === T.delegated ? "delegate" : "undelegate", block, logIndex, toAddress(topic2(1)), toAddress(topic2(2))];
    default:
      throw new Error("not a row event");
  }
}

// src/client/tail.ts
var ATTEMPTS = 6;
var FIRST_DELAY_MS = 500;
var GROW_AFTER = 16;
async function readLogs(call, pack, from, to) {
  const { address: address2, topics } = FILTERS[pack];
  const all = [];
  let size = to - from + 1;
  let perGroup = address2.length;
  let logs = [];
  let done = 0;
  let good = 0;
  let failed = 0;
  while (from <= to) {
    const end = Math.min(to, from + size - 1);
    try {
      const filter = { address: address2.slice(done, done + perGroup), topics };
      const reply = await call("eth_getLogs", [{ ...filter, fromBlock: quantity(from), toBlock: quantity(end) }]);
      if (!Array.isArray(reply)) throw new Error("eth_getLogs: the result is not a list");
      logs.push(...parseLogs(reply, filter, from, end));
      done += filter.address.length;
      failed = 0;
      if (done < address2.length) continue;
      all.push(...logs.sort((a, b) => a.block - b.block || a.logIndex - b.logIndex));
      logs = [];
      done = 0;
      from = end + 1;
      if (++good % GROW_AFTER === 0) size *= 2;
    } catch (e) {
      const message = String(e?.message ?? e);
      if (!RATE_LIMITED.test(message) && perGroup > 1 && (end === from || /address/i.test(message))) {
        perGroup = Math.ceil(perGroup / 2);
      } else if (!RATE_LIMITED.test(message) && end > from) {
        size = Math.ceil((end - from + 1) / 2);
        const last = from + size - 1;
        logs = logs.filter((l) => l.block <= last);
      } else {
        if (++failed === ATTEMPTS) throw e;
        await new Promise((r) => setTimeout(r, FIRST_DELAY_MS * 2 ** (failed - 1)));
      }
    }
  }
  return all;
}
async function latestBlock(call) {
  const block = await call("eth_blockNumber", []);
  if (typeof block !== "string" || !/^0x[0-9a-f]{1,12}$/i.test(block)) throw new Error("eth_blockNumber: no block number");
  return Number(block);
}
var emptyTail = (after) => ({ after, block: after, deposits: POOLS.map(() => []), withdrawals: POOLS.map(() => []) });
async function readPoolTail(call, after, counts) {
  const tail = emptyTail(after);
  tail.block = Math.max(after, await latestBlock(call));
  for (const log of await readLogs(call, "pools", after + 1, tail.block)) {
    const event = parsePoolLog(log);
    if (event.type === "withdrawal") {
      tail.withdrawals[event.pool].push(event);
      continue;
    }
    const list = tail.deposits[event.pool];
    if (event.leafIndex !== counts[event.pool] + list.length) throw new Error(`${POOLS[event.pool].id}: the RPC left out a deposit`);
    list.push(event);
  }
  return tail;
}
async function readRowTail(call, pack, after) {
  const logs = await readLogs(call, pack, after + 1, await latestBlock(call));
  const asked = /* @__PURE__ */ new Map();
  const once = (method, params) => {
    const key = JSON.stringify([method, params]);
    if (!asked.has(key)) asked.set(key, call(method, params));
    return asked.get(key);
  };
  const rows = await mapLimit(logs, 6, async (log) => {
    if (!isVote(log)) return parseRow(log, { time: 0, from: null, input: null });
    const [header, tx] = await Promise.all([
      once("eth_getBlockByNumber", [quantity(log.block), false]),
      once("eth_getTransactionByHash", [log.tx])
    ]);
    return parseRow(log, { time: Number(header.timestamp), from: tx.from.toLowerCase(), input: tx.input.toLowerCase() });
  });
  return rows.filter((r) => r !== null);
}

// src/client/index.ts
var PARALLEL2 = 6;
var RECHECK_MS = 10 * 6e4;
var TornadoIndex = class {
  #source;
  #call;
  #onProgress;
  #sessions = /* @__PURE__ */ new Map();
  #tail;
  constructor({ call, onProgress = () => {
  }, ...options }) {
    this.#source = new Source(options);
    this.#call = call;
    this.#onProgress = onProgress;
  }
  /** The current session of a pack. It ends with its first failure, since the hosts may have dropped its files. */
  async #session(pack) {
    const current = this.#sessions.get(pack);
    if (current) {
      const manifest = await current.manifest;
      if (!this.#source.isStale(manifest) || Date.now() - current.opened < RECHECK_MS) return current;
      this.#end(current);
    }
    const opened = this.#sessions.get(pack) ?? { pack, opened: Date.now(), manifest: this.#source.manifest(pack), loads: /* @__PURE__ */ new Map() };
    this.#sessions.set(pack, opened);
    try {
      await opened.manifest;
      return opened;
    } catch (e) {
      this.#end(opened);
      throw e;
    }
  }
  #end(session) {
    if (this.#sessions.get(session.pack) === session) this.#sessions.delete(session.pack);
  }
  #once(session, what, load) {
    let running = session.loads.get(what);
    if (!running) {
      running = load();
      session.loads.set(what, running);
      running.catch(() => this.#end(session));
    }
    return running;
  }
  async #file(session, dataset, index, file) {
    try {
      return await this.#source.file(session.pack, dataset, index, file);
    } catch (e) {
      this.#end(session);
      throw e;
    }
  }
  /** Loads all slices of a dataset and decodes each at once, so that only the decoded form stays in memory. */
  async #slices(session, dataset, decode2) {
    const files = (await session.manifest).files[dataset];
    let done = 0;
    return mapLimit(files, PARALLEL2, async (file, i) => {
      const result = decode2(await this.#file(session, dataset, i, file), i);
      this.#onProgress(session.pack, dataset, ++done, files.length);
      return result;
    });
  }
  async #core() {
    const session = await this.#session("pools");
    return this.#once(session, "core", async () => {
      const manifest = await session.manifest;
      const pools = manifest.pools;
      const [slices, nodes] = await Promise.all([
        this.#slices(session, "core", decodeCore),
        this.#slices(session, "nodes", (content) => decodeNodes(content, pools.map((p) => p.deposits)))
      ]);
      const seen = pools.map(() => ({ deposits: 0, withdrawals: 0 }));
      for (const g of slices.flat()) {
        const s = seen[g.pool];
        if (!s || g.firstDeposit !== s.deposits || g.firstWithdrawal !== s.withdrawals) throw new Error("core: slices do not fit together");
        s.deposits += g.deposits;
        s.withdrawals += g.withdrawals;
      }
      if (seen.some((s, i) => s.deposits !== pools[i].deposits || s.withdrawals !== pools[i].withdrawals)) throw new Error("core: wrong number of events");
      return { session, manifest, slices, nodes: nodes[0] };
    });
  }
  #newer({ toBlock }) {
    return this.#tail?.after === toBlock ? this.#tail : emptyTail(toBlock);
  }
  /** The published state and the newest deposits of all pools. Needs only the manifest. */
  async status() {
    const manifest = await (await this.#session("pools")).manifest;
    const tail = this.#newer(manifest);
    const pools = manifest.pools.map((p, i) => {
      const times = [...p.latest, ...tail.deposits[i].map((d) => d.time)];
      const deposits = p.deposits + tail.deposits[i].length;
      const latest = times.reverse().slice(0, 10).map((time, j) => ({ leafIndex: deposits - 1 - j, time }));
      return { id: p.id, deposits, withdrawals: p.withdrawals + tail.withdrawals[i].length, latest };
    });
    return { toBlock: manifest.toBlock, toBlockTime: manifest.toBlockTime, stale: this.#source.isStale(manifest), block: tail.block, pools };
  }
  /** Reads the pool events after the published block from the RPC, for all pools at once. Call it again for newer ones. */
  async sync() {
    return (await this.#sync(await (await this.#session("pools")).manifest)).block;
  }
  async #sync(manifest) {
    const tail = await readPoolTail(this.#rpc(), manifest.toBlock, manifest.pools.map((p) => p.deposits));
    const old = this.#tail;
    if (!old || tail.after > old.after || tail.after === old.after && tail.block >= old.block) this.#tail = tail;
    return tail;
  }
  #rpc() {
    if (!this.#call) throw new Error('this needs the option "call"');
    return this.#call;
  }
  #tree({ manifest, slices, nodes }, newer, pool) {
    const groups = slices.flat().filter((g) => g.pool === pool && g.deposits);
    const tail = newer.deposits[pool];
    const published = manifest.pools[pool].deposits;
    const leaves = [];
    const leaf = (index) => {
      if (index >= published) return BigInt(tail[index - published].commitment);
      return leaves[index] ??= (() => {
        const g = groups.find((g2) => index < g2.firstDeposit + g2.deposits);
        return checkField(POOLS[pool], BigInt(g.commitments.hex(index - g.firstDeposit)));
      })();
    };
    return { count: published + tail.length, leaf, nodes: nodes[pool] };
  }
  async findDeposit(poolId, commitment) {
    const pool = poolIndex(poolId);
    const wanted = fromHex(commitment, 32);
    const core = await this.#core();
    return this.#find(core, this.#newer(core.manifest), pool, wanted);
  }
  #find({ manifest, slices }, newer, pool, wanted) {
    const tail = newer.deposits[pool];
    const count2 = manifest.pools[pool].deposits + tail.length;
    const found = (leafIndex, time) => ({ leafIndex, time, depositsAfter: count2 - 1 - leafIndex });
    for (const g of slices.flat()) {
      const i = g.pool === pool ? g.commitments.indexOf(wanted) : -1;
      if (i >= 0) return found(g.firstDeposit + i, g.depositTimes[i]);
    }
    const late = tail.find((d) => d.commitment === "0x" + toHex(wanted));
    return late ? found(late.leafIndex, late.time) : null;
  }
  /** False only means that no withdrawal is known up to `status().block`; the pool contract has the last word. */
  async isSpent(poolId, nullifierHash) {
    const pool = poolIndex(poolId);
    const wanted = fromHex(nullifierHash, 32);
    const { manifest, slices } = await this.#core();
    return slices.some((s) => s.some((g) => g.pool === pool && g.nullifiers.indexOf(wanted) >= 0)) || this.#newer(manifest).withdrawals[pool].some((w) => w.nullifierHash === "0x" + toHex(wanted));
  }
  /** About a thousand hashes. The caller must still ask the pool contract whether it knows the root. */
  async merkleProof(poolId, commitment) {
    const pool = poolIndex(poolId);
    const wanted = fromHex(commitment, 32);
    const core = await this.#core();
    const newer = this.#newer(core.manifest);
    const found = this.#find(core, newer, pool, wanted);
    if (!found) throw new Error(`${poolId}: no such deposit`);
    const { root, pathElements, pathIndices } = merklePath(this.#tree(core, newer, pool), found.leafIndex);
    return { leafIndex: found.leafIndex, root: hex32(root), pathElements: pathElements.map(String), pathIndices };
  }
  async findEvent(poolId, type, hash2) {
    const pool = poolIndex(poolId);
    const wanted = fromHex(hash2, 32);
    const { session, manifest, slices } = await this.#core();
    const tail = this.#newer(manifest);
    const isDeposit = type === "deposit";
    const position = (g) => g.pool === pool ? (isDeposit ? g.commitments : g.nullifiers).indexOf(wanted) : -1;
    const slice2 = slices.findIndex((groups) => groups.some((g) => position(g) >= 0));
    const hex2 = "0x" + toHex(wanted);
    if (slice2 < 0) {
      if (isDeposit) {
        const d = tail.deposits[pool].find((d2) => d2.commitment === hex2);
        return d ? { leafIndex: d.leafIndex, commitment: hex2, time: d.time, blockNumber: d.block, transactionHash: d.tx, from: null } : null;
      }
      const w = tail.withdrawals[pool].find((w2) => w2.nullifierHash === hex2);
      return w ? { nullifierHash: hex2, time: null, blockNumber: w.block, transactionHash: w.tx, to: w.to, fee: w.fee.toString() } : null;
    }
    const details = await this.#once(session, "details", () => this.#slices(session, "details", decodeDetails));
    const at = slices[slice2].findIndex((g) => position(g) >= 0);
    const core = slices[slice2][at];
    const [group] = toGroups([core], details[slice2].filter((g) => g.pool === pool));
    if (isDeposit) {
      const { commitment, time: time2, block: block2, tx: tx2, from } = group.deposits[position(core)];
      return { leafIndex: core.firstDeposit + position(core), commitment, time: time2, blockNumber: block2, transactionHash: tx2, from };
    }
    const { nullifierHash, time, block, tx, to, fee } = group.withdrawals[position(core)];
    return { nullifierHash, time, blockNumber: block, transactionHash: tx, to, fee: fee.toString() };
  }
  /** All events of a pool with every field. Downloads the large dataset `details` for all pools. */
  async events(poolId) {
    const pool = poolIndex(poolId);
    const { session, manifest, slices } = await this.#core();
    const details = await this.#once(session, "details", () => this.#slices(session, "details", decodeDetails));
    const deposits = [];
    const withdrawals = [];
    details.forEach((slice2, i) => {
      const core = slices[i];
      const only = (groups) => groups.filter((g) => g.pool === pool);
      for (const g of toGroups(only(core), only(slice2))) {
        for (const { commitment, time, block, tx, from } of g.deposits) {
          deposits.push({ leafIndex: deposits.length, commitment, time, blockNumber: block, transactionHash: tx, from });
        }
        for (const { nullifierHash, time, block, tx, to, fee } of g.withdrawals) {
          withdrawals.push({ nullifierHash, time, blockNumber: block, transactionHash: tx, to, fee: fee.toString() });
        }
      }
    });
    const tail = this.#newer(manifest);
    for (const { leafIndex, commitment, time, block, tx } of tail.deposits[pool]) {
      deposits.push({ leafIndex, commitment, time, blockNumber: block, transactionHash: tx, from: null });
    }
    for (const { nullifierHash, block, tx, to, fee } of tail.withdrawals[pool]) {
      withdrawals.push({ nullifierHash, time: null, blockNumber: block, transactionHash: tx, to, fee: fee.toString() });
    }
    return { deposits, withdrawals };
  }
  /** Published rows, then newer ones from the RPC if there is one. */
  async #rows(pack, dataset, type) {
    const session = await this.#session(pack);
    const manifest = await session.manifest;
    const [published, newer] = await Promise.all([
      this.#slices(session, dataset, (content) => [...decodeRows(content)]),
      this.#call ? readRowTail(this.#call, pack, manifest.toBlock) : []
    ]);
    return [...published.flat(), ...newer.filter((r) => type === void 0 || r[0] === type)];
  }
  /** The number of parts that notes() takes. */
  async noteParts() {
    return (await (await this.#session("notes")).manifest).files.notes.length + (this.#call ? 1 : 0);
  }
  /** One part of all encrypted notes, oldest first: there can be far more than fit into memory. */
  async notes(part) {
    const session = await this.#session("notes");
    const manifest = await session.manifest;
    const file = manifest.files.notes[part];
    const rows = file ? [...decodeRows(await this.#file(session, "notes", part, file))] : await readRowTail(this.#rpc(), "notes", manifest.toBlock);
    if (file) this.#onProgress("notes", "notes", part + 1, manifest.files.notes.length);
    return rows.flatMap((r) => r[0] === "note" ? [{ blockNumber: r[1], transactionHash: r[2], encryptedNote: r[3] }] : []);
  }
  async noteAccounts() {
    const rows = await this.#rows("notes", "accounts", "account");
    return rows.map(([, blockNumber, , address2, encryptedAccount]) => ({ blockNumber, address: address2, encryptedAccount }));
  }
  /** One entry per ENS name; the last registration wins. */
  async relayers() {
    const last = /* @__PURE__ */ new Map();
    for (const [, blockNumber, , ensName, ensHash, relayerAddress] of await this.#rows("relayers", "rows")) {
      last.delete(ensName);
      last.set(ensName, { blockNumber, ensName, ensHash, relayerAddress });
    }
    return [...last.values()];
  }
  async governance() {
    const proposals = [];
    const votes = [];
    const delegations = [];
    const senders = /* @__PURE__ */ new Map();
    for (const row of await this.#rows("governance", "rows")) {
      if (row[0] === "proposal") {
        const [, blockNumber, transactionHash, id, proposer, target, startTime, endTime, description] = row;
        proposals.push({ id, proposer, target, startTime, endTime, description, blockNumber, transactionHash });
      } else if (row[0] === "vote") {
        const [, blockNumber, transactionHash, time, proposalId, voter, support, amount, from, input] = row;
        if (from !== null && input !== null) senders.set(transactionHash, { from, input });
        const sender = senders.get(transactionHash);
        if (!sender) throw new Error("governance: vote without sender");
        votes.push({ proposalId, voter, support, votes: amount, time, blockNumber, transactionHash, ...sender });
      } else {
        const [type, blockNumber, , account, delegatee] = row;
        delegations.push({ type, account, delegatee, blockNumber });
      }
    }
    return { proposals, votes, delegations };
  }
  /**
   * Checks pools against the user's own RPC, trusting neither host nor signature: number of deposits, Merkle root from all
   * leaves, every nullifier spent, balance. Reads newer events first, so that no archive node is needed. Takes about half a
   * minute of hashing for all pools. The RPC sees which pools are asked about.
   */
  async check(poolIds = POOLS.map((p) => p.id), minSurplus = {}) {
    const call = this.#rpc();
    const core = await this.#core();
    const { slices } = core;
    const tail = await this.#sync(core.manifest);
    const { block } = tail;
    const results = [];
    for (const id of poolIds) {
      const i = poolIndex(id);
      const pool = POOLS[i];
      const [tree, state] = [this.#tree(core, tail, i), await readPool(call, pool, block)];
      const nullifiers = slices.flat().flatMap((g) => g.pool === i ? Array.from({ length: g.withdrawals }, (_, j) => g.nullifiers.hex(j)) : []);
      nullifiers.push(...tail.withdrawals[i].map((w) => w.nullifierHash));
      if (new Set(nullifiers).size !== nullifiers.length) throw new Error(`${id}: duplicate nullifier`);
      const claim = { deposits: tree.count, withdrawals: nullifiers.length, root: treeRoot({ ...tree, nodes: [] }) };
      const surplus = checkPool(pool, claim, state, minSurplus[id]);
      await checkSpent(call, pool, nullifiers, block);
      results.push({ id, surplus: surplus.toString(), complete: provesComplete(pool, surplus) });
    }
    return results;
  }
};

// src/client/node.ts
var DATA_FILE = /^(pools|notes|relayers|governance)\/[a-z]+-\d+-[0-9a-f]{16}\.gz$/;
var PARTIAL_FILE = /^(pools|notes|relayers|governance)\/[a-z0-9.-]+\.\d+\.tmp$/;
var HOUR_MS = 36e5;
var PROXY_VARIABLES = ["http_proxy", "https_proxy", "all_proxy"];
var OWN_AGENTS = [import_node_http.default.globalAgent, import_node_https.default.globalAgent];
var DirectoryStore = class {
  #directory;
  constructor(directory) {
    this.#directory = directory;
  }
  async get(name) {
    try {
      return new Uint8Array(await import_node_fs.default.promises.readFile(import_node_path.default.join(this.#directory, name)));
    } catch (e) {
      if (e.code === "ENOENT") return null;
      throw e;
    }
  }
  async put(name, content) {
    const file = import_node_path.default.join(this.#directory, name);
    const partial = `${file}.${process.pid}.tmp`;
    await import_node_fs.default.promises.mkdir(import_node_path.default.dirname(file), { recursive: true });
    try {
      await import_node_fs.default.promises.writeFile(partial, content);
      await import_node_fs.default.promises.rename(partial, file);
    } catch (e) {
      await import_node_fs.default.promises.rm(partial, { force: true });
      throw e;
    }
  }
  /** Touches nothing but data files of an index. */
  async prune(isOld) {
    const names = await import_node_fs.default.promises.readdir(this.#directory, { recursive: true }).catch(() => []);
    for (const name of names.map((n) => n.split(import_node_path.default.sep).join("/"))) {
      const file = import_node_path.default.join(this.#directory, name);
      const isLeft = async () => Date.now() - (await import_node_fs.default.promises.stat(file)).mtimeMs > HOUR_MS;
      try {
        if (DATA_FILE.test(name) ? isOld(name) : PARTIAL_FILE.test(name) && await isLeft()) await import_node_fs.default.promises.rm(file, { force: true });
      } catch {
      }
    }
  }
};
var agentFetch = (headers = {}) => (url, options) => new Promise((resolve, reject) => {
  const { get, globalAgent } = String(url).startsWith("https:") ? import_node_https.default : import_node_http.default;
  const ignored = Object.keys(process.env).find((name) => PROXY_VARIABLES.includes(name.toLowerCase()) && process.env[name]);
  if (ignored && OWN_AGENTS.includes(globalAgent)) throw new Error(`the proxy in ${ignored} is not supported`);
  const request = get(String(url), { headers, signal: options?.signal ?? void 0 }, (reply) => {
    if (reply.statusCode === 200) return resolve(new Response(import_node_stream.Readable.toWeb(reply)));
    reply.destroy();
    reject(new Error(`HTTP ${reply.statusCode}`));
  });
  request.on("error", reject);
  request.on("close", () => reject(new Error("connection closed")));
});
var openIndex = ({ directory, headers, ...options }) => new TornadoIndex({ ...options, store: new DirectoryStore(directory), fetch: agentFetch(headers) });
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DirectoryStore,
  agentFetch,
  openIndex
});
