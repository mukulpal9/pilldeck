'use strict';

const os = require('os');

const VIRTUAL_NAME_RE = /virtual|vmware|vbox|hyper-v|wsl|docker|vethernet|loopback|teredo|isatap|tailscale|zerotier|hamachi|bluetooth|tap-|tun/i;

function isPrivateIPv4(ip) {
  if (!ip) return false;
  if (ip.startsWith('192.168.')) return true;
  if (ip.startsWith('10.')) return true;
  const parts = ip.split('.').map(Number);
  if (parts.length === 4 && parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
  return false;
}

function scoreInterface(name, ip) {
  let score = 0;
  if (/wi-?fi|wlan|wireless/i.test(name)) score += 40;
  if (/ethernet|eth\d/i.test(name)) score += 35;
  if (ip.startsWith('192.168.')) score += 20;
  else if (ip.startsWith('10.')) score += 12;
  else if (isPrivateIPv4(ip)) score += 8;
  if (VIRTUAL_NAME_RE.test(name)) score -= 50;
  if (ip.startsWith('169.254.')) score -= 60;
  return score;
}

function getLocalAddresses() {
  const nets = os.networkInterfaces();
  const list = [];

  for (const [name, addrs] of Object.entries(nets)) {
    if (!addrs) continue;
    for (const addr of addrs) {
      if (addr.family !== 'IPv4' || addr.internal) continue;
      list.push({
        name,
        address: addr.address,
        score: scoreInterface(name, addr.address),
      });
    }
  }

  list.sort((a, b) => b.score - a.score);
  return list;
}

function getPrimaryAddress() {
  const all = getLocalAddresses();
  return all.length > 0 ? all[0].address : '127.0.0.1';
}

function isLoopbackAddress(remoteAddress) {
  if (!remoteAddress) return false;
  return (
    remoteAddress === '127.0.0.1' ||
    remoteAddress === '::1' ||
    remoteAddress === '::ffff:127.0.0.1'
  );
}

module.exports = {
  getLocalAddresses,
  getPrimaryAddress,
  isLoopbackAddress,
};
