const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export const dayLabel = (date: string) => day.format(new Date(`${date}T00:00:00Z`))
