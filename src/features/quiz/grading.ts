export function correctKeys(answerKey: string) {
  return answerKey.split(',').map(key => key.trim());
}

export function gradeMultiple(answerKey: string, selected: readonly string[]) {
  const expected = correctKeys(answerKey).sort();
  const actual = [...selected].sort();
  return expected.length === actual.length && expected.every((key, index) => key === actual[index]);
}

export function gradeShortAnswer(answerKey: string, input: string) {
  const answer = input.trim().toLowerCase();
  return answer.length > 0 && answerKey.split(';').some(value => value.trim().toLowerCase() === answer);
}
