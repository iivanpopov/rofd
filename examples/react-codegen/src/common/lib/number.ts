export const createCurrencyFormatter = (currency: string, locale: string) => {
  const formatter = new Intl.NumberFormat(locale, { style: "currency", currency })
  return (value: number) => formatter.format(value)
}
