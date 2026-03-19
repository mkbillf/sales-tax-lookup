import Database from 'better-sqlite3';
import { parse } from 'csv-parse/sync';
import * as fs from 'fs';
import * as path from 'path';

const DB_PATH = path.join(__dirname, '..', 'data', 'sales_tax.db');
const CSV_DIR = path.join(__dirname, '..', 'data', 'csv');

const db = new Database(DB_PATH);

db.exec(`
  DROP TABLE IF EXISTS tax_rates;
  CREATE TABLE tax_rates (
    zip_code TEXT NOT NULL,
    state TEXT NOT NULL,
    tax_region_name TEXT,
    estimated_combined_rate REAL,
    state_rate REAL,
    estimated_county_rate REAL,
    estimated_city_rate REAL,
    estimated_special_rate REAL,
    risk_level INTEGER,
    PRIMARY KEY (zip_code, state)
  );
`);

const insert = db.prepare(`
  INSERT OR REPLACE INTO tax_rates
    (zip_code, state, tax_region_name, estimated_combined_rate, state_rate,
     estimated_county_rate, estimated_city_rate, estimated_special_rate, risk_level)
  VALUES
    (@zip_code, @state, @tax_region_name, @estimated_combined_rate, @state_rate,
     @estimated_county_rate, @estimated_city_rate, @estimated_special_rate, @risk_level)
`);

const csvFiles = fs.readdirSync(CSV_DIR).filter(f => f.endsWith('.csv'));

const insertMany = db.transaction((rows: Record<string, unknown>[]) => {
  for (const row of rows) {
    insert.run(row);
  }
});

for (const filename of csvFiles) {
  // Extract state code from filename, e.g. TAXRATES_ZIP5_NJ202504.csv → NJ
  const match = filename.match(/[_]([A-Z]{2})\d+\.csv$/);
  if (!match) {
    console.warn(`Skipping unrecognized filename: ${filename}`);
    continue;
  }
  const stateFromFilename = match[1];

  const content = fs.readFileSync(path.join(CSV_DIR, filename), 'utf-8');
  const records = parse(content, { columns: true, skip_empty_lines: true }) as Record<string, string>[];

  const rows = records.map(r => ({
    zip_code: r['ZipCode']?.trim(),
    state: r['State']?.trim() || stateFromFilename,
    tax_region_name: r['TaxRegionName']?.trim(),
    estimated_combined_rate: parseFloat(r['EstimatedCombinedRate']) || 0,
    state_rate: parseFloat(r['StateRate']) || 0,
    estimated_county_rate: parseFloat(r['EstimatedCountyRate']) || 0,
    estimated_city_rate: parseFloat(r['EstimatedCityRate']) || 0,
    estimated_special_rate: parseFloat(r['EstimatedSpecialRate']) || 0,
    risk_level: parseInt(r['RiskLevel'], 10) || 0,
  }));

  insertMany(rows);
  console.log(`Seeded ${rows.length} rows from ${filename} (${stateFromFilename})`);
}

db.close();
console.log('Done. Database ready at', DB_PATH);
