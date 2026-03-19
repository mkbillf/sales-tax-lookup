'use client';

import React, { useState } from 'react';

interface TaxRate {
  zip_code: string;
  state: string;
  tax_region_name: string;
  estimated_combined_rate: number;
  state_rate: number;
  estimated_county_rate: number;
  estimated_city_rate: number;
  estimated_special_rate: number;
  risk_level: number;
}

function pct(rate: number) {
  return (rate * 100).toFixed(4) + '%';
}

function RateCard({ rate }: { rate: TaxRate }) {
  return (
    <div className="border border-zinc-200 rounded-lg p-5 bg-white shadow-sm">
      <h2 className="text-lg font-semibold text-zinc-900 mb-3">
        {rate.tax_region_name} — {rate.state}
      </h2>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
        <dt className="text-zinc-500">Combined Rate</dt>
        <dd className="font-medium text-zinc-900">{pct(rate.estimated_combined_rate)}</dd>
        <dt className="text-zinc-500">State Rate</dt>
        <dd className="font-medium text-zinc-900">{pct(rate.state_rate)}</dd>
        <dt className="text-zinc-500">County Rate</dt>
        <dd className="font-medium text-zinc-900">{pct(rate.estimated_county_rate)}</dd>
        <dt className="text-zinc-500">City Rate</dt>
        <dd className="font-medium text-zinc-900">{pct(rate.estimated_city_rate)}</dd>
        <dt className="text-zinc-500">Special Rate</dt>
        <dd className="font-medium text-zinc-900">{pct(rate.estimated_special_rate)}</dd>
        <dt className="text-zinc-500">Risk Level</dt>
        <dd className="font-medium text-zinc-900">{rate.risk_level}</dd>
      </dl>
    </div>
  );
}

export default function Home() {
  const [zip, setZip] = useState('');
  const [results, setResults] = useState<TaxRate[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setResults(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/tax-rate?zip=${encodeURIComponent(zip)}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'An error occurred');
      } else {
        setResults(data);
      }
    } catch {
      setError('Failed to fetch tax rate. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col items-center py-16 px-4">
      <div className="w-full max-w-xl">
        <h1 className="text-3xl font-bold text-zinc-900 mb-2">Sales Tax Lookup</h1>
        <p className="text-zinc-500 mb-8">Enter a US zip code to get the sales tax rate.</p>

        <form onSubmit={handleSubmit} className="flex gap-3 mb-8">
          <input
            type="text"
            inputMode="numeric"
            pattern="\d{5}"
            maxLength={5}
            placeholder="e.g. 07001"
            value={zip}
            onChange={e => setZip(e.target.value.replace(/\D/g, ''))}
            className="flex-1 border border-zinc-300 rounded-lg px-4 py-2 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-zinc-900 text-white rounded-lg font-medium hover:bg-zinc-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Looking up…' : 'Look Up'}
          </button>
        </form>

        {error && (
          <p className="text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3 mb-6">
            {error}
          </p>
        )}

        {results && (
          <div className="flex flex-col gap-4">
            {results.length > 1 && (
              <p className="text-sm text-zinc-500">
                Zip code {results[0].zip_code} spans multiple tax regions:
              </p>
            )}
            {results.map(r => (
              <RateCard key={`${r.zip_code}-${r.state}-${r.tax_region_name}`} rate={r} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
