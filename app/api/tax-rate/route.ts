import Database from 'better-sqlite3';
import path from 'path';
import type { NextRequest } from 'next/server';

const DB_PATH = path.join(process.cwd(), 'data', 'sales_tax.db');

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

export async function GET(request: NextRequest) {
  const zip = request.nextUrl.searchParams.get('zip');

  if (!zip || !/^\d{5}$/.test(zip)) {
    return Response.json({ error: 'Invalid zip code format' }, { status: 400 });
  }

  const db = new Database(DB_PATH, { readonly: true });
  try {
    const rows = db.prepare(
      'SELECT zip_code, state, tax_region_name, estimated_combined_rate, state_rate, estimated_county_rate, estimated_city_rate, estimated_special_rate, risk_level FROM tax_rates WHERE zip_code = ?'
    ).all(zip) as TaxRate[];

    if (rows.length === 0) {
      return Response.json({ error: 'Zip code not found' }, { status: 404 });
    }

    return Response.json(rows);
  } finally {
    db.close();
  }
}
