// Generates a URL-friendly slug from a string.
const generateSlug = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-') // Replace spaces with -
    // eslint-disable-next-line
    .replace(/[^\w\-]+/g, '') // Remove all non-word chars
    // eslint-disable-next-line
    .replace(/\-\-+/g, '-') // Replace multiple - with single -
    .replace(/^-+/, '') // Trim - from start
    .replace(/-+$/, ''); // Trim - from end
};

module.exports = generateSlug;
