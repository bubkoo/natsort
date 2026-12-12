import natsort from '../../src'

describe('mixed values types: ', () => {

  it('number always comes first', () => {

    const arr1 = ['a', 1]
    const arr2 = [1, 'a']

    expect(arr1.sort(natsort())).toEqual(arr2)
    expect(arr2.sort(natsort())).toEqual(arr2)
  })

  it('number vs numeric string - should remain unchanged (error in chrome)', () => {

    const arr1 = ['1', 1]
    const arr2 = [1, '1']

    expect(arr1.sort(natsort())).toEqual(arr1)
    expect(arr2.sort(natsort())).toEqual(arr2)
  })

  it('padding numeric string vs number', () => {

    const arr1 = ['02', 3, 2, '01']
    const arr2 = ['01', '02', 2, 3]

    expect(arr1.sort(natsort())).toEqual(arr2)
  })

  it('orders a number before the same number with a letter suffix', () => {
    const values = ['02', '04', '15', '22', '099', '02B', '04B', '15B', '22B', '099B']

    expect(values.sort(natsort())).toEqual([
      '02', '02B', '04', '04B', '15', '15B', '22', '22B', '099', '099B',
    ])
  })

  it('keeps standalone numbers equal across padding and before matching compounds', () => {
    const compare = natsort()

    expect(compare('2', '02')).toBe(0)
    expect(compare('2', '02B')).toBe(-1)
    expect(compare('02', '2B')).toBe(-1)
  })

  it('orders different padding widths by numeric value in mixed text', () => {
    const compare = natsort()

    expect(compare('02B', '09')).toBe(-1)
    expect(compare('09', '010B')).toBe(-1)
    expect(compare('02B', '010B')).toBe(-1)
  })

  it('text with padding numeric string vs text with similar number', () => {

    const arr1 = ['text 02', 'text 3', 'text 2', 'text 1', 'text 001', 'text 01', '3 text']
    const arr2 = ['3 text', 'text 001', 'text 01', 'text 1', 'text 02', 'text 2', 'text 3']

    expect(arr1.sort(natsort())).toEqual(arr2)
  })

})
