export async function fetchTrivia(amount = 10, category) {
  const params = new URLSearchParams({
    amount: String(amount),
    type: 'multiple',
    encode: 'url3986',
  });
  if (category && category.id) params.append('category', String(category.id));

  const res = await fetch(`https://opentdb.com/api.php?${params.toString()}`);
  const json = await res.json();
  if (!json || json.response_code !== 0) throw new Error('Failed to fetch questions');

  return json.results.map((r) => ({
    question: decodeURIComponent(r.question),
    correct_answer: decodeURIComponent(r.correct_answer),
    incorrect_answers: r.incorrect_answers.map((a) => decodeURIComponent(a)),
    category: decodeURIComponent(r.category || ''),
  }));
}

export async function fetchCategories() {
  const res = await fetch('https://opentdb.com/api_category.php');
  const json = await res.json();
  return (json.trivia_categories || []).map((c) => ({ id: c.id, name: c.name }));
}
