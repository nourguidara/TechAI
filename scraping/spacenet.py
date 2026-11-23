from scraping.parser import parse_product

ROOT='https://spacenet.tn'
CATEGORIES={'laptop':ROOT+'/74-pc-portable-tunisie','desktop':ROOT+'/79-pc-bureau-tunisie','tablet':ROOT+'/15-tablette-android-tunisie'}
TERMS=ROOT+'/content/3-terms-and-conditions-of-use'
PARSER=parse_product
PRODUCT_LINKS='a.product-thumbnail::attr(href), a.product-item-link::attr(href), h2.product-title a::attr(href)'
NEXT_LINKS='a.next::attr(href), a.action.next::attr(href), link[rel="next"]::attr(href)'
