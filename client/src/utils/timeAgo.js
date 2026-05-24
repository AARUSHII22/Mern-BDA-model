import { formatDistanceToNow } from 'date-fns';

/**
 * Returns a human-readable relative time string.
 * e.g. '3 minutes ago', 'about 2 hours ago', '5 days ago'
 *
 * @param {string|Date} dateString - ISO date string or Date object
 * @returns {string}
 */
const timeAgo = (dateString) => {
  try {
    return formatDistanceToNow(new Date(dateString), { addSuffix: true });
  } catch {
    return 'some time ago';
  }
};

export default timeAgo;
