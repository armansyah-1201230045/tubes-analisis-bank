// Implementasi manual sesuai Bank Soal Nomor 1.
export function linearSearch(data, target) {
  let comparisons = 0;
  for (let i = 0; i < data.length; i++) {
    comparisons++;
    if (String(data[i].Title).toLocaleLowerCase() === target.toLocaleLowerCase()) {
      return { index: i, comparisons };
    }
  }
  return { index: -1, comparisons };
}

export function binarySearchRecursive(sortedData, target, low = 0, high = sortedData.length - 1, comparisons = 0) {
  if (low > high) return { index: -1, comparisons };
  const mid = Math.floor((low + high) / 2);
  comparisons++;
  const current = String(sortedData[mid].Title).toLocaleLowerCase();
  const sought = target.toLocaleLowerCase();
  if (current === sought) return { index: mid, comparisons };
  if (sought.localeCompare(current) < 0) return binarySearchRecursive(sortedData, target, low, mid - 1, comparisons);
  return binarySearchRecursive(sortedData, target, mid + 1, high, comparisons);
}

// Strategy Pattern: pemanggil cukup memanggil strategy.search(data, target).
export const searchStrategies = {
  linear: { name: 'Linear Search (Iteratif)', search: linearSearch },
  binary: { name: 'Binary Search (Rekursif)', search: (data, target) => {
    const ordered = [...data].sort((a, b) => String(a.Title).toLocaleLowerCase().localeCompare(String(b.Title).toLocaleLowerCase()));
    return binarySearchRecursive(ordered, target);
  } }
};
