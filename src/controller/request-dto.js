export function requestDto(row) {
  return { id: row.id, title: row.title, description: row.description, status: row.status };
}
