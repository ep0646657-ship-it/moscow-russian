// Calendar days in the device's time zone, independent of DST changes.
const study = (() => {
  const intervals = [1, 3, 7, 14, 30, 60]
  function day(now = new Date()) {
    return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000
  }
  function key(row, category) {
    return row[5] ? 'issue-' + row[5].id : category + '-' + row[4]
  }
  function empty() {
    return {stars: [], cards: {}, daily: {}, theme:'light', size:1, target:10}
  }
  function mark(data, id, today, answer) {
    const card = data.cards[id] || {level:0}
    const log = data.daily[today] ??= {learn:0, review:0, correct:0, total:0}
    if (answer === 'miss' || answer === 'hit') {
      log.total++
      if (answer === 'hit') {
        log.correct++
        return
      }
    } else if (card.due == null) {
      card.first = today
      log.learn++
    } else if (card.due <= today && answer === 'yes' && card.reviewed !== today) {
      log.review++
      card.reviewed=today
    }
    data.cards[id]=card
    if (answer === 'yes') {
      card.level = Math.min(intervals.length, card.level + 1)
      card.due = today + intervals[card.level-1]
    } else {
      card.level = 0
      card.due = today
    }
  }
  function streak(data, today) {
    let count = 0
    if (!data.daily[today]) today--
    while (data.daily[today--]) count++
    return count
  }
  function plan(data, ids, today) {
    const cards = data.cards
    const learned = data.daily[today]?.learn || 0
    const due = ids.filter(k=>cards[k]?.due <= today).sort((a,b)=>cards[a].due-cards[b].due)
    const fresh = ids.filter(k=>!cards[k])
    const mastered = ids.filter(k=>cards[k]?.level >= 3)
    const pending = ids.filter(k=>cards[k] && cards[k].level < 3)
    const target=Number.isInteger(data.target)&&data.target>0 ? data.target : 10
    return {learned, due, fresh, mastered, pending, target,
      next:fresh.slice(0, Math.max(0,target-learned)), streak:streak(data,today)}
  }
  return {day, key, empty, mark, streak, plan, intervals}
})()
if (typeof module !== 'undefined') module.exports = study
