from typing import Literal

IT_CATEGORIES = ('laptop','desktop','tablet')
APPLIANCE_CATEGORIES = ('refrigerator','washing_machine','dishwasher','air_conditioner','cooker')
CATEGORIES = IT_CATEGORIES + APPLIANCE_CATEGORIES

# Shared literal so API schemas and the scraper accept the same catalogue.
Category = Literal['laptop','desktop','tablet','refrigerator','washing_machine',
                   'dishwasher','air_conditioner','cooker']

CATEGORY_LABELS = {
    'laptop': 'Laptop',
    'desktop': 'Desktop',
    'tablet': 'Tablet',
    'refrigerator': 'Refrigerator',
    'washing_machine': 'Washing machine',
    'dishwasher': 'Dishwasher',
    'air_conditioner': 'Air conditioner',
    'cooker': 'Cooker',
}
