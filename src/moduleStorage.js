export function moduleStorageKey(key, accountName) {
  return accountName ? 'autocare:account:' + encodeURIComponent(accountName) + ':' + key : key
}
