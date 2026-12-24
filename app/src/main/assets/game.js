const rounds = [
  ['2 tríos', 'T','T'],
  ['1 trío y 1 escala','T','E'],
  ['2 escalas','E','E'],
  ['3 tríos','T','T','T'],
  ['2 tríos y 1 escala','T','T','E'],
  ['1 trío y 2 escalas','T','E','E'],
  ['3 escalas','E','E','E'],
  ['4 tríos','T','T','T','T'],
  ['Escala sucia','S'],
  ['Escala real','R']
]
const values = {A:20, Joker:20, J:10, Q:10, K:10}
const points = rank => values[rank] ?? Number(rank)
const count = cards => cards.reduce((sum, rank) => sum + points(rank), 0)
const empty = () => ({names:['','','',''], scores:[], hands:[], current:0})
function complete(game) {
  const row = game.scores[game.current]
  return row?.length === game.names.length && row.every(n => Number.isInteger(n) && n >= 0)
}
function advance(game) {
  if (!complete(game)) return false
  game.current++
  if (game.current < rounds.length) {
    game.scores.push(game.names.map(() => null))
    game.hands.push(game.names.map(() => []))
  }
  return true
}
function ranking(game) {
  if (game.current !== rounds.length) return []
  return game.names.map((name,i) => ({
    name, total:game.scores.reduce((sum,row) => sum+row[i],0)
  })).sort((a,b) => a.total-b.total)
}
