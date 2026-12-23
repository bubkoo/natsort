export type OptionsType = {
  /*
  * Desc sorting.
  */
  desc?: boolean,
  /*
  * Case-Insensitive sorting.
  */
  insensitive?: boolean,
  /*
  * Compare dotted version strings by their integer components.
  */
  version?: boolean,
}

export default function natsort(options: OptionsType = {}) {

  const ore = /^0/
  const sre = /\s+/g
  // unicode
  const ure = /[^\x00-\x80]/
  // hex
  const hre = /^0x[0-9a-f]+$/i
  // Version mode leaves dots between numeric tokens.
  const nre = options.version
    ? /(0x[\da-fA-F]+|(^[+\-]?\d+(?:[eE][+\-]?\d+)?(?=\D|$))|\d+)/g
    : /(0x[\da-fA-F]+|(^[\+\-]?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?(?=\D|\s|$))|\d+)/g
  // Match clock prefixes by comma count so variable-length runs cannot overlap.
  // One digit on each side of the colon is enough here. Date.parse checks the rest.
  const datePrefix = /^(?:[\w ]+(?:[\w ]|,[\w ]+|,[\w ]{2,},[\w ]+)\d:\d|\d{1,4}[\/\-]\d{1,4}[\/\-]\d{1,4}|\w+, \w+ \d+, \d{4})/ // tslint:disable-line
  const toLowerCase = String.prototype.toLocaleLowerCase || String.prototype.toLowerCase

  const GREATER = options.desc ? -1 : 1
  const SMALLER = -GREATER
  const normalize = options.insensitive
    ? (s: string | number) => toLowerCase.call(`${s}`).trim()
    : (s: string | number) => (`${s}`).trim()

  function tokenize(s: string): string[] {
    return s.replace(nre, '\0$1\0')
      .replace(/\0$/, '')
      .replace(/^\0/, '')
      .split('\0')
  }

  function parse(s: string, l: number) {
    // normalize spaces; find floats not starting with '0',
    // string or 0 if not defined (Clint Priest)
    return (!s.match(ore) || l === 1)
      && parseFloat(s)
      || s.replace(sre, ' ').trim()
      || 0
  }

  return function (
    a: string | number,
    b: string | number,
  ): number {

    // trim pre-post whitespace
    const aa = normalize(a)
    const bb = normalize(b)

    // return immediately if at least one of the values is empty.
    // empty string < any others
    if (!aa && !bb) {
      return 0
    }

    if (!aa && bb) {
      return SMALLER
    }

    if (aa && !bb) {
      return GREATER
    }

    // tokenize: split numeric strings and default strings
    const aArr = tokenize(aa)
    const bArr = tokenize(bb)

    // hex or date detection
    const aHex = aa.match(hre)
    const bHex = bb.match(hre)
    const av = (aHex && bHex) ? parseInt(aHex[0], 16) : (aArr.length !== 1 && Date.parse(aa))
    const bv = (aHex && bHex)
      ? parseInt(bHex[0], 16)
      : av && datePrefix.test(bb) && Date.parse(bb) || null

    // try and sort Hex codes or Dates
    if (bv) {
      if (av === bv) {
        return 0
      }

      if (av < bv) {
        return SMALLER
      }

      if (av > bv) {
        return GREATER
      }
    }

    const al = aArr.length
    const bl = bArr.length

    // handle numeric strings and default strings
    for (let i = 0, l = Math.max(al, bl); i < l; i += 1) {

      const af = parse(aArr[i] || '', al)
      const bf = parse(bArr[i] || '', bl)
      const aNumber = Number(af)
      const bNumber = Number(bf)
      const aNumeric = !isNaN(aNumber)
      const bNumeric = !isNaN(bNumber)

      // handle numeric vs string comparison.
      // numeric < string
      if (aNumeric !== bNumeric) {
        return aNumeric ? SMALLER : GREATER
      }

      // if unicode use locale comparison
      if (ure.test((af as string) + (bf as string)) && (af as string).localeCompare) {
        const comp = (af as string).localeCompare(bf as string)

        if (comp > 0) {
          return GREATER
        }

        if (comp < 0) {
          return SMALLER
        }

        if (i === l - 1) {
          return 0
        }
      }

      const aValue = aNumeric ? aNumber : af
      const bValue = bNumeric ? bNumber : bf

      if (aValue < bValue) {
        return SMALLER
      }

      if (aValue > bValue) {
        return GREATER
      }

      // A standalone number precedes the same numeric prefix with a suffix.
      if (i === 0 && aNumeric && (al === 1) !== (bl === 1)) {
        return al === 1 ? SMALLER : GREATER
      }

      if (`${af}` < `${bf}`) {
        return SMALLER
      }

      if (`${af}` > `${bf}`) {
        return GREATER
      }
    }

    return 0
  }
}
