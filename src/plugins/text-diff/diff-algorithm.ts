export interface DiffOperation {
  type: 'equal' | 'delete' | 'insert'
  value: string
  oldStart: number
  oldEnd: number
  newStart: number
  newEnd: number
}

// Avoid quadratic memory/time for large, unrelated text regions. In that case a
// coarse replacement is preferable to blocking the editor while finding an LCS.
const MAX_LCS_CELLS = 1_000_000

/**
 * Compute character-level diff between two strings
 * Returns an array of operations (equal, delete, insert)
 */
export function computeDiff(oldText: string, newText: string): DiffOperation[] {
  if (oldText === newText) {
    return [createOperation('equal', oldText, 0, oldText.length, 0, newText.length)]
  }

  if (oldText === '') {
    return [createOperation('insert', newText, 0, 0, 0, newText.length)]
  }

  if (newText === '') {
    return [createOperation('delete', oldText, 0, oldText.length, 0, 0)]
  }

  const prefixLength = commonPrefixLength(oldText, newText)
  const suffixLength = commonSuffixLength(oldText, newText, prefixLength)
  const oldMiddleEnd = oldText.length - suffixLength
  const newMiddleEnd = newText.length - suffixLength
  const oldMiddle = oldText.slice(prefixLength, oldMiddleEnd)
  const newMiddle = newText.slice(prefixLength, newMiddleEnd)
  const operations: DiffOperation[] = []

  if (prefixLength > 0) {
    operations.push(
      createOperation('equal', oldText.slice(0, prefixLength), 0, prefixLength, 0, prefixLength)
    )
  }

  operations.push(...computeMiddleDiff(oldMiddle, newMiddle, prefixLength))

  if (suffixLength > 0) {
    operations.push(
      createOperation(
        'equal',
        oldText.slice(oldMiddleEnd),
        oldMiddleEnd,
        oldText.length,
        newMiddleEnd,
        newText.length
      )
    )
  }

  return operations
}

function computeMiddleDiff(oldText: string, newText: string, offset: number): DiffOperation[] {
  if (oldText === '') {
    return [createOperation('insert', newText, offset, offset, offset, offset + newText.length)]
  }

  if (newText === '') {
    return [createOperation('delete', oldText, offset, offset + oldText.length, offset, offset)]
  }

  if (oldText.length * newText.length > MAX_LCS_CELLS) {
    return [
      createOperation('delete', oldText, offset, offset + oldText.length, offset, offset),
      createOperation('insert', newText, offset, offset, offset, offset + newText.length)
    ]
  }

  const operations: DiffOperation[] = []
  const lcs = computeLCS(oldText, newText)
  let oldIndex = 0
  let newIndex = 0
  let lcsIndex = 0

  while (oldIndex < oldText.length || newIndex < newText.length) {
    if (
      lcsIndex < lcs.length &&
      oldIndex < oldText.length &&
      newIndex < newText.length &&
      oldText[oldIndex] === lcs[lcsIndex] &&
      newText[newIndex] === lcs[lcsIndex]
    ) {
      const startOld = oldIndex
      const startNew = newIndex

      while (
        lcsIndex < lcs.length &&
        oldIndex < oldText.length &&
        newIndex < newText.length &&
        oldText[oldIndex] === lcs[lcsIndex] &&
        newText[newIndex] === lcs[lcsIndex]
      ) {
        oldIndex++
        newIndex++
        lcsIndex++
      }

      operations.push(
        createOperation(
          'equal',
          oldText.slice(startOld, oldIndex),
          offset + startOld,
          offset + oldIndex,
          offset + startNew,
          offset + newIndex
        )
      )
      continue
    }

    const deleteStart = oldIndex
    const insertStart = newIndex

    while (
      oldIndex < oldText.length &&
      (lcsIndex >= lcs.length || oldText[oldIndex] !== lcs[lcsIndex])
    ) {
      oldIndex++
    }

    while (
      newIndex < newText.length &&
      (lcsIndex >= lcs.length || newText[newIndex] !== lcs[lcsIndex])
    ) {
      newIndex++
    }

    if (oldIndex > deleteStart) {
      operations.push(
        createOperation(
          'delete',
          oldText.slice(deleteStart, oldIndex),
          offset + deleteStart,
          offset + oldIndex,
          offset + insertStart,
          offset + insertStart
        )
      )
    }

    if (newIndex > insertStart) {
      operations.push(
        createOperation(
          'insert',
          newText.slice(insertStart, newIndex),
          offset + deleteStart,
          offset + deleteStart,
          offset + insertStart,
          offset + newIndex
        )
      )
    }
  }

  return operations
}

function createOperation(
  type: DiffOperation['type'],
  value: string,
  oldStart: number,
  oldEnd: number,
  newStart: number,
  newEnd: number
): DiffOperation {
  return { type, value, oldStart, oldEnd, newStart, newEnd }
}

function commonPrefixLength(str1: string, str2: string): number {
  const limit = Math.min(str1.length, str2.length)
  let length = 0
  while (length < limit && str1[length] === str2[length]) length++
  return length
}

function commonSuffixLength(str1: string, str2: string, prefixLength: number): number {
  const limit = Math.min(str1.length, str2.length) - prefixLength
  let length = 0
  while (length < limit && str1[str1.length - 1 - length] === str2[str2.length - 1 - length]) {
    length++
  }
  return length
}

/** Compute Longest Common Subsequence for the bounded middle region. */
function computeLCS(str1: string, str2: string): string {
  const m = str1.length
  const n = str2.length
  const dp: number[][] = Array(m + 1)
    .fill(null)
    .map(() => Array(n + 1).fill(0))

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (str1[i - 1] === str2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1])
      }
    }
  }

  const characters: string[] = []
  let i = m
  let j = n

  while (i > 0 && j > 0) {
    if (str1[i - 1] === str2[j - 1]) {
      characters.push(str1[i - 1])
      i--
      j--
    } else if (dp[i - 1][j] > dp[i][j - 1]) {
      i--
    } else {
      j--
    }
  }

  return characters.reverse().join('')
}
