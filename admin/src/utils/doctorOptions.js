export const experienceOptions = [
  ...Array.from({ length: 10 }, (_, index) => {
    const years = index + 1
    return `${years} ${years === 1 ? 'Year' : 'Years'}`
  }),
  '10 Years +',
]
