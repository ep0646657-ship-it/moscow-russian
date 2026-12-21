// Standalone cardinal numbers and prices in whole rubles, in the nominative.
function numberReader(rows) {
  const values = new Map(), terms = new Map()
  for (const [kind, ru, zh, note, id] of rows) {
    if (/^\d+$/.test(zh)) values.set(+zh,ru)
    terms.set(ru.replaceAll('\u0301',''),ru)
  }
  function form(n, one, few, many) {
    const end = n % 100, last = end % 10
    return terms.get(end>=11 && end<=14 ? many : last===1 ? one : last>=2 && last<=4 ? few : many)
  }
  function chunk(n, feminine=false) {
    const words=[]
    if(n>=100)words.push(values.get(n-n%100))
    n%=100
    if(n>=20){words.push(values.get(n-n%10));n%=10}
    if(n)words.push(feminine&&n<=2 ? terms.get(n===1?'одна':'две') : values.get(n))
    return words
  }
  return function read(n, money=false) {
    if(!Number.isInteger(n)||n<0||n>999999)throw new RangeError('请输入 0 到 999999 的整数')
    const thousands=Math.floor(n/1000)
    const result=[]
    if(!n)result.push(values.get(0))
    if(thousands)result.push(...chunk(thousands,true),form(thousands,'тысяча','тысячи','тысяч'))
    result.push(...chunk(n%1000))
    if(money)result.push(form(n,'рубль','рубля','рублей'))
    return result
  }
}
if(typeof module!=='undefined')module.exports=numberReader
