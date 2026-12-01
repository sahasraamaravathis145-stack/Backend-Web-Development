
const postRepository = require('../repositories/postRepository');

function listPosts() {
  return postRepository.findAll();
}

function getPost(id) {
  return postRepository.findById(id);
}

function createPost(fields) {
  if (!fields || !fields.title) {
    const error = new Error('Title is required');
    error.statusCode = 422;
    throw error;
  }

  return postRepository.create({
    title: fields.title,
    body: fields.body || '',
    authorId: fields.authorId,
  });
}

function updatePost(id, patch) {
  const post = getPost(id);
  if (!post) return null;

  const updatedFields = {};

  if (patch.title !== undefined) {
    updatedFields.title = patch.title;
  }

  if (patch.body !== undefined) {
    updatedFields.body = patch.body;
  }

  return postRepository.update(id, updatedFields);
}

function removePost(id) {
  return postRepository.remove(id);
}

module.exports = {
  listPosts,
  getPost,
  createPost,
  updatePost,
  removePost,
};
