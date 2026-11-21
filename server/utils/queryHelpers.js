// Shared helpers for pagination, filtering and searching.
const parsePagination = (query) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 100);
  return { page, limit, skip: (page - 1) * limit };
};

const buildMeta = ({ page, limit }, total) => ({ page, limit, total, pages: Math.ceil(total / limit) });

// Escape user input before using it inside a RegExp (prevents regex injection).
const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Copies only the listed keys that are present in the object.
const pick = (obj, keys) => keys.reduce((acc, k) => (obj[k] !== undefined ? { ...acc, [k]: obj[k] } : acc), {});

module.exports = { parsePagination, buildMeta, escapeRegex, pick };
