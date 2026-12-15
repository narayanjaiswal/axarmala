'use client';

type CountryOption = {
  code: string;
  name: string;
  currency: string;
};

export function CountrySelector({ country, countries }: {
  country: string;
  countries: CountryOption[];
}) {
  return (
    <form action="/api/country" method="GET">
      <label className="sr-only" htmlFor="locale">Country</label>
      <select
        id="locale"
        name="code"
        defaultValue={country}
        onChange={event => event.currentTarget.form?.requestSubmit()}
        className="rounded-full border border-amber-200 bg-cream px-3 py-2"
      >
        {countries.map(option => (
          <option value={option.code} key={option.code}>
            {option.name} ({option.currency.toUpperCase()})
          </option>
        ))}
      </select>
    </form>
  );
}
