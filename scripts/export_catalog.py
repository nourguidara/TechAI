"""Export collected catalogue offers as structured JSON and CSV."""
import argparse
import csv
import json
import sys
from pathlib import Path

from sqlalchemy import select

# Allow direct execution from the repository root.
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from backend.database import Session
from backend.models import Offer

FIELDS = ('id','name','category','brand','model','supplier','supplier_product_id','price_tnd',
          'stock_status','available_quantity','product_url','image_url','scraped_at','is_demo',
          'specifications')


def rows(supplier=None, category=None, include_demo=True):
    with Session() as db:
        offers = db.scalars(select(Offer).order_by(Offer.id)).all()
        result = []
        seen = set()
        for o in offers:
            p = o.product
            if supplier and o.supplier_name != supplier: continue
            if category and p.category != category: continue
            if not include_demo and o.is_demo: continue
            key = (o.supplier_name, o.supplier_product_id)
            if key in seen: continue
            seen.add(key)
            result.append(dict(
                id=o.id, name=p.name, category=p.category, brand=p.brand, model=p.model,
                supplier=o.supplier_name, supplier_product_id=o.supplier_product_id,
                price_tnd=str(o.price_tnd), stock_status=o.stock_status,
                available_quantity=o.available_quantity, product_url=o.product_url,
                image_url=o.image_url, scraped_at=o.scraped_at.isoformat(), is_demo=o.is_demo,
                specifications=dict((p.raw_specifications or {}).get('attributes') or {}),
            ))
        return result


def export(data, output_dir):
    out = Path(output_dir); out.mkdir(parents=True, exist_ok=True)
    (out/'offers.json').write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding='utf-8')
    with (out/'offers.csv').open('w', encoding='utf-8', newline='') as fh:
        writer = csv.DictWriter(fh, fieldnames=FIELDS)
        writer.writeheader()
        for row in data:
            record = dict(row)
            record['specifications'] = json.dumps(record['specifications'], ensure_ascii=False, sort_keys=True)
            writer.writerow(record)
    return out/'offers.json', out/'offers.csv'


def main():
    parser = argparse.ArgumentParser(description='Export collected offers to JSON and CSV.')
    parser.add_argument('--supplier')
    parser.add_argument('--category')
    parser.add_argument('--output-dir', default='data/export')
    parser.add_argument('--no-demo', action='store_true', help='Exclude DEMO fixtures')
    args = parser.parse_args()
    data = rows(args.supplier, args.category, include_demo=not args.no_demo)
    json_path, csv_path = export(data, args.output_dir)
    print(f'{len(data)} offers -> {json_path}, {csv_path}')


if __name__ == '__main__':
    main()
