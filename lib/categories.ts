export const categoryPaths = {
  BOOKS: 'activity-books', FREE: 'free-worksheets', BUNDLE: 'bundled-books', ALL: 'learning-materials',
} as const;
export type Category = keyof typeof categoryPaths;

export const categories = {
  BOOKS: {
    title: 'Printable Activity Books for Kids Ages 3–10 | Axarmala',
    description: 'Find printable activity books for ages 3–10. Preview pages for tracing, maths, reading, science and crafts, then choose a PDF or read online.',
  },
  FREE: {
    title: 'Free Printable Worksheets for Kids PDF | Axarmala',
    description: 'Download free printable worksheets for kids in PDF or image format. Try a single page of maths, English, Hindi or French practice at home.',
  },
  BUNDLE: {
    title: 'Printable Workbook Bundles for Kids | Axarmala',
    description: 'Explore printable workbook bundles for kids. Compare age ranges, subjects and page counts to choose a set of activities for your child’s week.',
  },
  ALL: {
    title: 'Learning Materials for Kids Ages 3–10 | Axarmala',
    description: 'Browse learning materials for children aged 3–10. Find printable activity books, workbook bundles and free worksheets by subject and language.',
  },
};
