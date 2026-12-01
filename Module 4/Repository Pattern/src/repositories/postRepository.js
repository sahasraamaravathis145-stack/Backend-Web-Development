
// When this repository is replaced with a Prisma-backed implementation,
// only this file needs to change. The service interface stays the same.

const initialPosts = [
  {
    id: 1,
    title: 'First post',
    body: 'Repository boundaries protect change.',
    authorId: 7,
  },
  {
    id: 2,
    title: 'Second post',
    body: 'Services should speak in domain language.',
    authorId: 8,
  },
];

const posts = new Map(initialPosts.map((post) => [post.id, post]));

let nextId = 3;

function findAll() {
  return [...posts.values()];
}

function findById(id) {
  return posts.get(Number(id)) ?? null;
}

function create(fields) {
  const record = {
    ...fields,
    id: nextId++,
  };

  posts.set(record.id, record);
  return record;
}

function update(id, patch) {
  const post = findById(id);

  if (!post) return null;

  const updatedPost = { ...post, ...patch };
  posts.set(post.id, updatedPost);

  return updatedPost;
}

function remove(id) {
  return posts.delete(Number(id));
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
