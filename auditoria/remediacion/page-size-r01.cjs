'use strict';
// CSS Paged Media Level 3 §7.1: the named page size "letter" is 8.5in wide and
// 11in high. CSSOM may omit the redundant portrait keyword. No other
// canonicalization is allowed: landscape, paper type and unexpected tokens
// remain distinguishable.
function canonicalPageSize(value) {
  if (typeof value !== 'string' || !value.trim()) return [];
  const tokens = value.toLowerCase().trim().split(/\s+/).sort();
  return tokens.length === 1 && tokens[0] === 'letter' ? ['letter','portrait'] : tokens;
}
module.exports = {canonicalPageSize};
