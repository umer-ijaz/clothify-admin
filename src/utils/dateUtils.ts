import { format, parseISO } from 'date-fns';

/**
 * Formats a date string or Date object into a more readable format.
 * Handles ISO strings and potentially Firebase Timestamp objects.
 * @param {string | Date | {toDate: () => Date}} dateInput - The date to format.
 * @param {string} formatString - The desired output format (default: 'PPpp').
 * @returns {string} Formatted date string or 'Invalid Date'.
 */
export const formatDate = (dateInput: string | Date | { toDate: () => Date; }, formatString: string = 'PPpp'): string => { // PPpp -> May 6, 2025 at 1:47:42 AM GMT+5
  if (!dateInput) {
    return 'N/A';
  }

  let date;
  try {
    if (typeof dateInput === 'string') {
      // Attempt to parse ISO string (like Firestore timestamps often are)
      date = parseISO(dateInput);
    } else if (dateInput instanceof Date) {
      // It's already a Date object
      date = dateInput;
    } else if (typeof dateInput === 'object' && typeof dateInput.toDate === 'function') {
      // Handle Firebase Timestamp objects
      date = dateInput.toDate();
    } else {
      return 'Invalid Date Input';
    }

    // Check if the parsed date is valid
    if (isNaN(date.getTime())) {
      return 'Invalid Date';
    }

    return format(date, formatString);
  } catch (error) {
    console.error("Error formatting date:", dateInput, error);
    return 'Invalid Date';
  }
};

// Example of another useful date function you might add later
// export const timeAgo = (dateInput) => { ... }
