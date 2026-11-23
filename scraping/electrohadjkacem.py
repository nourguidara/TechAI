"""Electro Hadj Kacem source policy.

robots.txt (fetched 2026-11-23) allows generic crawlers and publishes
`Content-Signal: search=yes,ai-train=no,use=reference`. We therefore collect only
for runtime product reference/recommendation, never for model training, and do not
use an AI-crawler identity. Terms of sale do not prohibit catalogue consultation.
"""
from scraping.parser import parse_electrohadjkacem_product

ROOT = 'https://electrohadjkacem.com'
CATEGORIES = {
    'refrigerator': ROOT + '/categories/gros-electromenager/refrigerateur-en-tunisie',
    'washing_machine': ROOT + '/categories/gros-electromenager/machine-a-laver-en-tunisie',
    'dishwasher': ROOT + '/categories/gros-electromenager/lave-vaisselle-en-tunisie',
    'air_conditioner': ROOT + '/categories/climatisation-chauffage/climatisation/climatiseur',
    'cooker': ROOT + '/categories/cuisine/cuisinieres',
}
TERMS = ROOT + '/terms-conditions'

PARSER = parse_electrohadjkacem_product
PRODUCT_LINKS = 'a[href^="/products/"]::attr(href)'
NEXT_LINKS = None
