"""Builds the RD Computers migration dataset from values extracted (2026-11-30) from the live
WooCommerce Store API (/wp-json/wc/store/v1/products, /products/categories) and WP REST API
(/wp-json/wp/v2/pages, /posts). Prices are LKR (Store API minor units / 100).
Nothing here is invented: unknown values are null and every inconsistency is listed in dataIssues.
Usage: python3 build_dataset.py <repo_root>
"""
import csv, json, sys, os

ROOT = sys.argv[1]
DATA = os.path.join(ROOT, 'data')
os.makedirs(DATA, exist_ok=True)
SRC = 'https://rdcomputers.lk'
U = SRC + '/wp-content/uploads/'
EXTRACTED_AT = '2026-11-30'

def kv(s):
    out = {}
    for part in s.split('; '):
        k, _, v = part.partition(': ')
        out[k.strip()] = v.strip()
    return out

PRODUCTS = [
  dict(id=963, slug='gamdias-aura-gc5-elite-with-digital-display-argb-mid-tower-case-white',
       name='Gamdias Aura GC5 Elite With Digital Display ARGB Mid-Tower Case White',
       regular=16000, sale=14900, cats=['computer-casing', 'computer-components'], brand='GAMDIAS', tags=[],
       images=[U+'2026/11/8044.png', U+'2026/11/8046.png', U+'2026/11/8045.png'],
       short=['Brand – GAMDIAS', 'Case type – ATX – Mid Tower', 'Lighting – ARGB'],
       specs=kv('Model: AURA GC5 ARGB; Case Type: Mid Tower; MB Support: ATX/Micro-ATX/Mini-ITX; Synchronization: 5V 3-Pin Addressable Header; Case Color: White; Expansion Slots: 7; Material: SPCC & ABS & Tempered glass; Window: Left; Radiator Support: Front 360mm / Rear 120mm; Fan Support: Top 2 x 120mm / Front 3 x 120mm / Rear 1 x 120mm; Pre-installed Fans: Front 2 x 120mm ARGB / Rear 1 x 120mm ARGB; Drive Bays: 2 x 3.5" or 1 x 2.5"+1 x 3.5" (HDD Cage) / 1 x 2.5"; I/O Port: USB 3.0 x1, USB 2.0 x2, HD Audio x1, LED Switch Button x1, Monitor Mode Switch x1; Clearance: CPU cooler height 160mm, VGA length 300mm, PSU length 150mm; Dimensions (L x W x H): 370 x 210 x 450 mm; Net Weight: 4.7 kg; Pre-installed Control BOX: No'),
       warranty=None, condition=None, issues=['Warranty not stated on live site']),
  dict(id=959, slug='dell-15-dc15250-i5-1355u-ddr5-8gb-512gb-nvme-ssd-15-6-fhd-display-windows-11',
       name='DELL 15 DC15250 i5-1355U | DDR5 8GB | 512GB NVME SSD | 15.6” FHD DISPLAY | WINDOWS 11',
       regular=235000, sale=225000, cats=['brand-new-laptops', 'laptops'], brand='DELL', tags=[],
       images=[U+'2026/11/19659231.jpeg'],
       short=['Intel Core i5-1355U processor', 'DDR5 8GB RAM', '512GB NVMe SSD', '15.6-inch Full HD display', '120Hz refresh rate', 'Intel UHD Graphics', 'Pre-installed Windows 11', '3-year warranty'],
       specs=kv('Model: Dell 15 DC15250; Processor: Intel Core i5-1355U (10 cores, up to 5.0GHz); RAM: 8GB DDR4; Storage: 512GB NVMe SSD; Display: 15.6 in, Full HD (1920 x 1080), Anti-glare IPS, 120Hz; Graphics: Intel UHD; OS: Windows 11; Keyboard: Full-size with numeric keypad; Audio: Dual speakers; Camera: HD 720p; Connectivity: Wi-Fi 6, Bluetooth; Ports: USB-A, USB-C, HDMI, Audio jack; Battery: 3-cell ~41Wh; Warranty: 3 years manufacturer'),
       warranty='3 Years Manufacturer Warranty', condition='Brand New',
       issues=['Name/short description say DDR5 8GB but spec table says 8GB DDR4']),
  dict(id=956, slug='asus-vivobook-go-15-e1504fa-amd-ryzen-3-30-ddr5-8gb-ram-256gb-nvme-ssd-15-6-fhd-display-windows-11',
       name='ASUS VIVOBOOK GO 15 E1504FA AMD RYZEN 3 30 | DDR5 8GB RAM | 256GB NVME SSD | 15.6” FHD DISPLAY | WINDOWS 11',
       regular=199000, sale=189000, cats=['brand-new-laptops', 'laptops'], brand='ASUS', tags=['ASUS LAPTOP'],
       images=[U+'2026/11/X1504ZA-NJ192W-Main.jpg'],
       short=['AMD Ryzen 3 30 processor', 'DDR5 8GB RAM', '256GB NVMe SSD', 'Windows 11', '15.6" display', '02 Years warranty', 'Free ASUS backpack'],
       specs={'Processor': 'AMD Ryzen 3 30', 'RAM': 'DDR5 8GB', 'Storage': '256GB NVMe SSD', 'Display': '15.6" FHD', 'OS': 'Windows 11'},
       warranty='02 Years Warranty', condition='Brand New',
       issues=['No long description on live site (specs taken from product name/short description)', 'Image file name X1504ZA does not match model E1504FA']),
  dict(id=678, slug='hp-15-fd0689tucore-5-120u-14th-genddr4-8gb-ram512gb-nvme-ssd15-6-fhd-displaywindows-11-home03-years-company-warranty',
       name='HP NOTEBOOK 250 G10 | Core 5 120U 14th Gen | DDR5 16GB Ram | 512GB NVME SSD | 15.6” FHD Display | Windows 11 | 01 Year Warranty',
       regular=249000, sale=239000, cats=['brand-new-laptops', 'laptops'], brand='HP', tags=['BRAND NEW', 'HP', 'I5 LAPTOP'],
       images=[U+'2025/12/Untitled-design-35-400x400-1.jpg', U+'2025/12/17usa4-1200x1200-1.webp'],
       short=['Intel Core 5 120U (up to 5.0 GHz, 12 MB L3 cache, 10 cores, 12 threads)', '8GB DDR5 RAM (max 64GB)', 'Intel Integrated Graphics', '512GB PCIe 4.0 NVMe SSD', '15.6-inch FHD (1920 x 1080)', '03 Years warranty (01 Year Hardware + 02 Service)'],
       specs=kv('Processor: Intel Core 5 120U (up to 5.0 GHz, 12 MB L3, 10 cores, 12 threads); RAM: 8GB DDR5 (max 64GB); Graphics: Intel Integrated; Storage: 512GB PCIe 4.0 NVMe SSD; Display: 15.6-inch FHD (1920 x 1080), 16:9, LED backlit, 60Hz, 250 nits; Camera: HD 720p with privacy shutter, dual array digital microphones; Audio: HP built-in speaker; Wireless: Wi-Fi 6E (802.11ax) 1x1 + Bluetooth 5.3; Ports: USB 2.0 Type-A, USB 3.2 Gen 1 Type-C, USB 3.2 Gen 1 Type-A, HDMI 1.4; Battery: 41 Whr, 3-cell Li-ion; Adapter: 45W, 19V DC, 2.37A; Weight: 1.70 kg (3.75 lbs); Color: Natural; Warranty: 03 years (1 year hardware + 2 years service)'),
       warranty='03 Years (01 Year Hardware + 02 Years Service)', condition='Brand New',
       issues=['Name says DDR5 16GB RAM, description says 8GB DDR5', 'Name says 01 Year Warranty, description says 03 years', 'Slug references model 15-fd0689tu, name says 250 G10']),
  dict(id=677, slug='asus-vivobook-x1504vcore-5-120u-14thddr4-8gb-ram512gb-nvme15-6-fhd-displaybacklight-keyboardwindows-11-home02-years-company-warranty',
       name='Asus Vivobook X1504V | Core 5 120U 14th | DDR5 8GB Ram | 512GB Nvme | 15.6” FHD Display | DOS',
       regular=231000, sale=221000, cats=['brand-new-laptops', 'laptops'], brand='ASUS', tags=['ASUS', 'BRAND NEW', 'I5 LAPTOP'],
       images=[U+'2025/12/1739448370_pdt_1.jpg', U+'2025/12/Untitled-design-50.jpg', U+'2025/12/Untitled-design-46.jpg', U+'2025/12/Asus-Vivobook-15-X1504-–-i7-03-1.jpg', U+'2025/12/main-1.jpg', U+'2025/12/victus-2.jpg'],
       short=['ASUS Vivobook 15 X1504VA Core 5 14th Gen', 'Intel Core 5-120U (12M cache, up to 5GHz)', '8GB DDR5 (8GB x 1)', '512GB NVMe M.2 SSD', '15.6" FHD (1920x1080) IPS-level', 'Intel Graphics', '1.7 kg, 42WHrs', '03 Years warranty (01 Year Hardware + 02 Years Service)'],
       specs={'Model': 'ASUS Vivobook 15 X1504VAP', 'Processor': 'Intel Core 5-120U (12M cache, up to 5GHz)', 'RAM': '8GB DDR5 (8GB x 1)', 'Storage': '512GB NVMe M.2 SSD', 'Display': '15.6" FHD (1920x1080) IPS-level', 'Graphics': 'Intel Graphics', 'Weight / Battery': '1.7 kg, 42WHrs', 'OS': 'DOS', 'Bundle': 'ASUS Backpack'},
       warranty='03 Years (01 Year Hardware + 02 Years Service)', condition='Brand New',
       issues=['Short description says 03 years warranty, long description says 01 Year', 'Slug says DDR4 / Windows 11 Home, name says DDR5 / DOS', 'Gallery includes victus-2.jpg (HP Victus image) and an i7 image']),
  dict(id=651, slug='asus-vivobook-x1504vcore-i7-1355u-13thddr4-16gb-ram512gb-nvme15-6-fhd-display-shared-intel-iris-xe-graphics-windows-11-home01-year-warranty',
       name='Asus Vivobook X1504V | Core 7 150U | DDR4 8GB Ram | 512GB Nvme | 15.6” FHD Display | Shared Intel Iris Xe Graphics | 01 Year Warranty',
       regular=250000, sale=239500, cats=['brand-new-laptops', 'laptops'], brand='ASUS', tags=['BRAND NEW', 'I7 LAPTOP', 'LAPTOP'],
       images=[U+'2025/12/1739448370_pdt_1.jpg', U+'2025/12/Untitled-design-50.jpg', U+'2025/12/Untitled-design-46.jpg', U+'2025/12/main-1.jpg', U+'2025/12/Asus-Vivobook-15-X1504-–-i7-03-1.jpg', U+'2025/12/victus-2.jpg'],
       short=['Intel Core i7-1355U (12MB cache, up to 5.0 GHz, 10 cores, 12 threads)', '16GB DDR4-3200 (1 x 8GB), max 40GB', '512GB PCIe 3.0 NVMe SSD (upgradable)', 'Genuine Windows 11 License', '15.6" FHD (1920*1080)', '3 Years Warranty (1 Year Hardware + 2 Year Service)', 'FREE Backpack & Mouse'],
       specs=kv('Processor: Intel Core 7 150U; Memory: 8GB DDR4 onboard, dual-channel, max 40GB; Storage: 512GB M.2 NVMe PCIe 3.0 SSD; GPU: Intel Iris Xe Graphics; Display: 15.6" FHD (1920 x 1080), 16:9, LED backlit, 60Hz, 250 nits, 45% NTSC, anti-glare, TÜV Rheinland-certified, IPS-level; Audio: SonicMaster built-in speaker, array microphone; Network: Wi-Fi 6E (802.11ax) 1x1 + Bluetooth 5.3; Camera: 720p HD with privacy shutter; Keyboard: Chiclet, 1.4mm key travel; Battery: 42 Whr, 3-cell Li-ion; Power: 45W AC adapter, 19V DC, 2.37A; Weight: 1.70 kg (3.75 lbs); Protection: MIL-STD 810H; Warranty: 1 Year Hardware + 2 Year Service'),
       warranty='3 Years (1 Year Hardware + 2 Years Service)', condition='Brand New',
       issues=['Processor listed as both Core 7 150U and Core i7-1355U', 'RAM listed as 8GB and 16GB', 'Name says 01 Year Warranty, descriptions say 3 years', 'Gallery includes victus-2.jpg (HP Victus image)']),
  dict(id=584, slug='hp-smart-tank-520-photo-copy-scan-print-out-3in1-printer',
       name='HP SMART TANK 520 (PHOTO COPY / SCAN / PRINT OUT) 3IN1 PRINTER',
       regular=49500, sale=48500, cats=['printers'], brand='HP', tags=['HP', 'INKTANK', 'PRINTERS'],
       images=[U+'2025/12/HP-Smart-Tank-7305-Features-Med.jpg'],
       short=['Brand: HP', 'Model: Smart Tank 520', 'Weight: 7.05KG', 'Warranty: 01 Year Company'],
       specs=kv('Functions: Print, copy, scan; Print speed black: up to 12 ppm (ISO), 22 ppm (draft A4); Print speed color: up to 5 ppm (ISO), 16 ppm (draft A4); Print quality black: up to 1200 x 1200 rendered dpi; Print quality color: up to 4800 x 1200 optimized dpi; Duplex: Manual; Duty cycle: up to 3,000 pages/month; Recommended monthly volume: 400 to 800; Connectivity: 1 Hi-Speed USB 2.0; Wireless: No; Paper input: 100 sheets; Paper output: 30 sheets; Media sizes: A4, B5, A6, DL envelope, legal; Scanner: Flatbed, CIS, up to 1200 dpi optical; Copy speed: up to 10 cpm black, 2 cpm color; Power: 100 to 240 VAC, 50/60 Hz; Weight: 5.03 kg; Color: Light basalt; In the box: Printer, 3 x GT53XL black ink, GT52 cyan/magenta/yellow ink, black and tri-color printheads, power cord'),
       warranty='01 Year Company Warranty', condition=None,
       issues=['Short description weight 7.05KG vs spec 5.03 kg', 'Image file is HP Smart Tank 7305, not 520']),
  dict(id=582, slug='epson-eco-tank-l3210-3in1-printer',
       name='EPSON ECO TANK L3210 3IN1 PRINTER (PHOTO COPY / PRINTOUT / SCAN)',
       regular=69000, sale=65000, cats=['printers'], brand='EPSON', tags=['EPSON', 'INKTANK', 'PRINTERS'],
       images=[U+'2025/12/L3210-2.jpg'],
       short=['Brand – EPSON', 'Model – L3210', 'Function – Photo copy / Scan / Print out', 'Warranty – 01 Year Company'],
       specs=kv('Functions: Print, scan, copy; Technology: On-demand inkjet (piezoelectric); Max resolution: 5760 x 1440 dpi; Auto 2-sided: No; Print speed draft A4: up to 33 ppm black, 15 ppm colour; Print speed ISO A4: 10 ipm black, 5 ipm colour; Scanner: Flatbed CIS, 600 x 1200 dpi optical; Paper input: 100 sheets plain, 20 glossy photo; Paper output: 30 plain, 20 glossy; Connectivity: USB 2.0; Dimensions: 375 x 347 x 179 mm; Weight: 3.9 kg; Black ink bottle yield: 4,500 pages'),
       warranty='01 Year Company Warranty', condition=None,
       issues=['WooCommerce brand taxonomy set to CANON; product is EPSON (brand corrected from product name)']),
  dict(id=581, slug='canon-pixma-g3010-wifi-photo-copy-scan-print-all-in-one-printer',
       name='CANON PIXMA G3010 (WIFI / PHOTO COPY / SCAN / PRINT) ALL IN ONE PRINTER',
       regular=60500, sale=59000, cats=['printers'], brand='CANON', tags=['CANON', 'INKTANK', 'PRINTERS'],
       images=[U+'2025/12/61q-jy26AqL._SL1500_-1-1.jpg', U+'2025/12/a581b6d596694511920c67b0f7be87f2_G2X10_SIS_LCD_en.jpg'],
       short=['Brand – CANON', 'Model – G3010', 'Function – Wireless print / Photocopy / Scan / Printout', 'Warranty – 01 Year Company'],
       specs=kv('Type: Ink tank all-in-one (print, scan, copy, wireless); Ink bottle yield: up to 7000 pages; Max print resolution: 4800 x 1200 dpi; Speed: up to 8.8 ipm B/W, 5 ipm colour; Scanner: Flatbed 600 x 1200 dpi optical; Wireless: IEEE 802.11b/g/n with mobile printing; Paper sizes: A4, Letter, Legal, 4x6", 5x7", 8x10", square 5x5"'),
       warranty='01 Year Company Warranty', condition=None,
       issues=['Same images as Canon G2010 listing', 'Homepage card labels this product "CANON G2010"']),
  dict(id=578, slug='canon-pixma-g2010-print-copy-scan-refillable-ink-tank-printer',
       name='CANON PIXMA G2010 (Print | Copy | Scan) – Refillable Ink Tank PRINTER',
       regular=53500, sale=51000, cats=['printers'], brand='CANON', tags=['CANON', 'INK TANK', 'PRINTERS'],
       images=[U+'2025/12/61q-jy26AqL._SL1500_-1-1.jpg', U+'2025/12/a581b6d596694511920c67b0f7be87f2_G2X10_SIS_LCD_en.jpg'],
       short=['Brand – CANON', 'Model – G2010', 'Function – Print / Photocopy / Scan', 'Warranty – 01 Year Company Warranty'],
       specs=kv('Brand: Canon; Model: PIXMA G2010; Format: A4; Function: Print | Copy | Scan; Connectivity: USB; Mobile printing: No; Print resolution: 4800 x 1200 dpi; Duplex: No; Speed: 8.8 ipm (mono) / 5.0 ipm (colour); First print out time: 17s; Paper input: A4/Letter 50 sheets, Legal 10 sheets'),
       warranty='01 Year Company Warranty', condition=None,
       issues=['Same images as Canon G3010 listing']),
]

CATEGORIES = [
  # (slug, name, parent, wpId or None) — wpId None means category exists in live menu but has no published products
  ('laptops', 'Laptops', None, 23), ('brand-new-laptops', 'Brand New Laptops', 'laptops', 32),
  ('gaming-laptops', 'Gaming Laptops', 'laptops', None), ('used-laptops', 'Used Laptops', 'laptops', None),
  ('desktops', 'Desktops', None, None), ('accessories-cables', 'Accessories & Cables', None, None),
  ('computer-components', 'Computer Components', None, 25), ('computer-casing', 'Computer Casing', 'computer-components', 86),
  ('gaming-gear', 'Gaming Gear', None, None), ('monitors-displays', 'Monitors & Displays', None, None),
  ('printers', 'Printers', None, 58),
  # Added at client request (2026-11-30) — not on the live WordPress site
  ('printer-accessories', 'Printer Accessories', 'printers', 'new'),
  ('toners', 'Toners', 'printer-accessories', 'new'), ('cartridges', 'Cartridges', 'printer-accessories', 'new'),
  ('ink-bottles', 'Ink Bottles', 'printer-accessories', 'new'),
  # ── Category expansion (client brief 2026-11-30), merged non-destructively ──
  # Reused existing records (no new rows): Components -> computer-components, Computer Cases -> computer-casing,
  # Monitors -> monitors-displays (cross-listed under Components), Accessories -> accessories-cables,
  # Pre-Built Desktops -> desktops, Special Offers -> /special-offers (dynamic page, not a category).
  ('processors', 'Processors (CPU)', 'computer-components', 'new'),
  ('hard-disk-drives', 'Hard Disk Drives (HDD)', 'computer-components', 'new'),
  ('cpu-coolers', 'CPU Coolers', 'computer-components', 'new'),
  ('solid-state-drives', 'Solid State Drives (SSD)', 'computer-components', 'new'),
  ('motherboards', 'Motherboards', 'computer-components', 'new'),
  ('power-supplies', 'Power Supplies (PSU)', 'computer-components', 'new'),
  ('memory-ram', 'Memory (RAM)', 'computer-components', 'new'),
  ('optical-disk-drives', 'Optical Disk Drives (ODD)', 'computer-components', 'new'),
  ('graphics-cards', 'Graphics Cards (GPU)', 'computer-components', 'new'),
  ('gaming-chairs', 'Gaming Chairs', None, 'new'),
  ('mouse-mats', 'Mouse Mats', 'accessories-cables', 'new'),
  ('usb-rgb-hubs', 'USB & RGB Hubs', 'accessories-cables', 'new'),
  ('cables-adapters', 'Cables & Adapters', 'accessories-cables', 'new'),
  ('network-accessories', 'Network Accessories', None, 'new'),
  ('network-cables', 'Network Cables', 'network-accessories', 'new'),
  ('led-strips', 'LED Strips', 'accessories-cables', 'new'),
  ('thermal-paste', 'Thermal Paste', 'accessories-cables', 'new'),
  ('cooling-fans', 'Cooling Fans', 'accessories-cables', 'new'),
  ('streaming-devices', 'Streaming Devices', 'accessories-cables', 'new'),
  ('laptop-cooling-pads', 'Laptop Cooling Pads', 'accessories-cables', 'new'),
  ('gaming-backpacks', 'Gaming Backpacks', 'accessories-cables', 'new'),
  ('peripherals', 'Peripherals', None, 'new'),
  ('keyboards', 'Keyboards', 'peripherals', 'new'),
  ('mice', 'Mice', 'peripherals', 'new'),
  ('headsets', 'Headsets', 'peripherals', 'new'),
  ('speakers', 'Speakers', 'peripherals', 'new'),
  ('headset-stands', 'Headset Stands', 'peripherals', 'new'),
  ('gaming-controllers', 'Gaming Controllers', 'peripherals', 'new'),
  ('external-hard-drives', 'External Hard Drives', 'peripherals', 'new'),
  ('webcams', 'Webcams', 'peripherals', 'new'),
  ('microphones', 'Microphones', 'peripherals', 'new'),
  # Added with the client's 56-product list (2026-11-30)
  ('ups', 'UPS', None, 'new'),
  ('cctv', 'CCTV', None, 'new'),
]

# Names from the brief that map onto existing records (searchable aliases) and cross-listings.
CATEGORY_ALIASES = {
  'computer-components': ['Components'], 'computer-casing': ['Computer Cases'], 'monitors-displays': ['Monitors'],
  'accessories-cables': ['Accessories'], 'desktops': ['Pre-Built Desktops', 'Prebuilt Desktops'],
}
CATEGORY_ALSO_IN = {'monitors-displays': ['computer-components']}

import re as _re
def _norm(n):
    n = _re.sub(r'\(.*?\)', '', n.lower()).replace('&', ' ').replace(' and ', ' ')
    n = _re.sub(r'[^a-z0-9 ]+', ' ', n)
    return ' '.join(w[:-1] if w.endswith('s') and len(w) > 3 else w for w in n.split())

# Guard: no duplicate slugs or equivalent names (aliases count as names of their record)
_seen = {}
for _slug, _name, _parent, _ in CATEGORIES:
    assert _slug not in {v for v in _seen.values()} or False, f'duplicate slug {_slug}'
    for _n in [_name] + CATEGORY_ALIASES.get(_slug, []):
        _k = _norm(_n)
        assert _seen.get(_k, _slug) == _slug, f'duplicate category name: {_n!r} ({_slug}) vs {_seen[_k]}'
        _seen[_k] = _slug
assert len({c[0] for c in CATEGORIES}) == len(CATEGORIES), 'duplicate slug'
assert all(c[2] is None or c[2] in {x[0] for x in CATEGORIES} for c in CATEGORIES), 'unknown parent'

def wp_cat_path(slug):
    chain = [slug]
    parent = next(c[2] for c in CATEGORIES if c[0] == slug)
    while parent:
        chain.insert(0, parent)
        parent = next(c[2] for c in CATEGORIES if c[0] == parent)
    return '/product-category/' + '/'.join(chain) + '/'

# ── Client product list (WhatsApp, 2026-11-30) with studio images (data/client-products-manifest.json) ──
# Prices were not supplied: new items have no price ("Call / WhatsApp for Price"). Items already on the
# live site are matched by WooCommerce id and keep their real prices; they only gain the studio image.
CLIENT_MANIFEST = json.load(open(os.path.join(ROOT, 'data', 'client-products-manifest.json')))
EXISTING_MATCH = {2: 651, 3: 677, 10: 956, 12: 678, 17: 959, 43: 578, 44: 581, 45: 584, 46: 582}
CLIENT_CATS = {
  'new-laptops': ['brand-new-laptops', 'laptops'], 'used-laptops': ['used-laptops', 'laptops'], 'printers': ['printers'],
  'ups': ['ups'], 'cctv': ['cctv'],
  50: ['mice', 'peripherals'], 51: ['mice', 'peripherals'], 52: ['keyboards', 'peripherals'],
  53: ['keyboards', 'mice', 'peripherals'], 54: ['speakers', 'peripherals'], 55: ['graphics-cards', 'computer-components'],
}
CLIENT_BRAND = {50: 'LOGITECH', 51: 'T-WOLF', 52: 'T-VOLF', 53: 'TURBOGEAR', 54: 'MICROLAB', 55: 'MSI', 56: 'EZVIZ', 47: 'DCP', 48: 'DCP', 49: 'KSTAR'}
def client_brand(item):
    if item['id'] in CLIENT_BRAND: return CLIENT_BRAND[item['id']]
    first = item['name'].split()[0].upper()
    return {'LENOVO': 'LENOVO', 'DELL': 'DELL', 'HP': 'HP', 'ASUS': 'ASUS', 'MSI': 'MSI', 'ACER': 'ACER'}.get(first, first)

for m in CLIENT_MANIFEST:
    wp = EXISTING_MATCH.get(m['id'])
    if wp:  # reuse existing record: studio image first, keep originals in the gallery
        for p in PRODUCTS:
            if p['id'] == wp:
                p['images'] = [m['image']] + [i for i in p['images'] if i != m['image']]
                p['clientListNo'] = m['id']
        continue
    cats = CLIENT_CATS.get(m['id']) or CLIENT_CATS[m['category']]
    used = m['category'] == 'used-laptops'
    new = m['category'] == 'new-laptops'
    PRODUCTS.append(dict(
        id=f"rd-{m['id']:02d}", slug=m['slug'].split('-', 1)[1], name=m['name'], regular=None, sale=None,
        cats=cats, brand=client_brand(m), tags=[], images=[m['image']], short=[], specs={},
        warranty=None, condition='Used' if used else ('Brand New' if new else None), clientListNo=m['id'],
        issues=['Price not supplied — shown as Call / WhatsApp for Price', 'Specs and warranty not supplied'],
    ))
# ── Cables price list (WhatsApp, 2026-11-30) with studio images (data/cables-manifest.json) ──
CABLE_TYPES = [  # (slug prefix, display name, chips) — checked longest prefix first
  ('usb-printer-cable', 'USB Printer Cable', ['USB-A to USB-B']),
  ('usb-extension-cable', 'USB Extension Cable', ['USB-A Male to Female']),
  ('hdmi-cable-4k', 'HDMI 4K Cable', ['4K']),
  ('hdmi-cable', 'HDMI Cable', []),
  ('vga-cable', 'VGA Cable', []),
  ('network-cable-cat6', 'Cat6 Network Cable', ['Cat6', 'RJ45']),
  ('dvi-cable', 'DVI Cable', []),
  ('dp-to-dp-cable', 'DisplayPort to DisplayPort Cable', ['DP to DP']),
]
def _len_m(slug):
    m = _re.search(r'(?<![a-z\d])(\d+(?:-5)?)m$', slug)
    return float(m.group(1).replace('-5', '.5'))
CABLES = json.load(open(os.path.join(ROOT, 'data', 'cables-manifest.json')))
CABLES.sort(key=lambda c: ([t[0] for t in CABLE_TYPES].index(next(t[0] for t in CABLE_TYPES if c['slug'].startswith(t[0]))), _len_m(c['slug'])))
for i, c in enumerate(CABLES, 1):
    prefix, label, chips = next(t for t in CABLE_TYPES if c['slug'].startswith(t[0]))
    length = f"{_len_m(c['slug']):g}m"
    PRODUCTS.append(dict(
        id=f'rd-c{i:02d}', slug=c['slug'], name=f'{label} {length}', regular=c['price'], sale=c['price'],
        cats=(['network-cables', 'network-accessories'] if prefix == 'network-cable-cat6' else []) + ['cables-adapters', 'accessories-cables'],
        brand='', tags=[], images=[c['image']], short=[],
        specs={'Type': label, 'Length': length}, warranty=None, condition=None,
        issues=['Stock status not supplied'], _chips=[length] + chips, _stockUnknown=True,
    ))

# ── Converters price list (WhatsApp, 2026-11-30) with client promo images (data/converters-manifest.json) ──
for i, c in enumerate(json.load(open(os.path.join(ROOT, 'data', 'converters-manifest.json'))), 1):
    PRODUCTS.append(dict(
        id=f'rd-v{i:02d}', slug=c['slug'], name=c['name'], regular=c['price'], sale=c['price'],
        cats=['cables-adapters', 'accessories-cables'], brand='', tags=[], images=[c['image']], short=[],
        specs={'Type': c['keySpecs'][0]}, warranty=None, condition=None,
        issues=['Stock status not supplied'], _chips=c['keySpecs'], _stockUnknown=True,
    ))

# ── Christmas printer offers (client promo posters, WhatsApp 2026-11-30): normal → discount price ──
PROMO = '/images/products/promos/'
PRINTER_OFFERS = {578: (57000, 50000, 'canon-pixma-g2010'), 581: (65000, 57500, 'canon-pixma-g3010'),
                  582: (68000, 63500, 'epson-ecotank-l3210'), 584: (53000, 47500, 'hp-smart-tank-520')}
for p in PRODUCTS:
    if p['id'] in PRINTER_OFFERS:
        p['regular'], p['sale'], img = PRINTER_OFFERS[p['id']]
        p['images'] = p['images'][:1] + [PROMO + img + '-christmas.webp'] + p['images'][1:]
PRODUCTS.append(dict(
    id='rd-p01', slug='canon-lbp6030-laser-printer', name='Canon LBP6030 Laser Printer', regular=52000, sale=48000,
    cats=['printers'], brand='CANON', tags=['CANON', 'LASER', 'PRINTERS'], images=[PROMO + 'canon-lbp6030-christmas.webp'],
    short=['Mono laser print', '18 ppm print speed', 'Compact design', '01 Year Warranty'],
    specs={'Model': 'Canon LBP6030', 'Type': 'Mono Laser Printer', 'Print Speed': '18 ppm'},
    warranty='01 Year Warranty', condition='Brand New', issues=[],
    _chips=['Mono Laser', '18 ppm', 'Compact'], _stockUnknown=True,
))

# ── Microlab subwoofers (client promo posters, WhatsApp 2026-11-30) ──
for p in PRODUCTS:
    if p['slug'] == 'microlab-m890bt-subwoofer':
        p.update(regular=19900, sale=19900, warranty='06 Month Company Warranty', _stockUnknown=True,
                 _chips=['2.1 3-Way', 'Bluetooth 5.3', '40W RMS', 'USB / SD / FM'])
        p['images'] = p['images'][:1] + [PROMO + 'microlab-m890bt-christmas.webp'] + p['images'][1:]
        p['specs'] = {**p.get('specs', {}), 'Type': '2.1 3-Way Bluetooth Subwoofer', 'Bluetooth': '5.3', 'Output': '40W RMS', 'Inputs': 'USB / SD / FM'}
PRODUCTS.append(dict(
    id='rd-s01', slug='microlab-m280bt-subwoofer', name='Microlab M280BT Subwoofer', regular=16000, sale=16000,
    cats=['speakers', 'peripherals'], brand='MICROLAB', tags=['MICROLAB', 'SPEAKERS'], images=[PROMO + 'microlab-m280bt-christmas.webp'],
    short=['2.1 Bluetooth Subwoofer System', 'Bluetooth', '46W RMS', 'USB / AUX', '06 Month Warranty'],
    specs={'Model': 'Microlab M280BT', 'Type': '2.1 Bluetooth Subwoofer System', 'Output': '46W RMS', 'Inputs': 'Bluetooth / USB / AUX'},
    warranty='06 Month Warranty', condition='Brand New', issues=['Stock status not supplied'],
    _chips=['2.1', 'Bluetooth', '46W RMS', 'USB / AUX'], _stockUnknown=True,
))

assert len({p['slug'] for p in PRODUCTS}) == len(PRODUCTS), 'duplicate product slug'
assert len({p['name'].lower() for p in PRODUCTS}) == len(PRODUCTS), 'duplicate product name'

# ── Clean display names + key spec chips (2026-11-30) ──
# The original listing title is kept as `fullName`. Chips only use values present in the product's own data;
# values the live listing contradicts itself on (e.g. RAM on 678/651) are left out.
DISPLAY = {
  963: ('Gamdias Aura GC5 Elite ARGB Mid-Tower Case (White)', ['ATX Mid Tower', 'ARGB', 'Tempered Glass', '3 ARGB Fans']),
  959: ('Dell 15 DC15250 Core i5-1355U', ['Core i5-1355U', '8GB RAM', '512GB NVMe SSD', '15.6" FHD 120Hz']),
  956: ('ASUS Vivobook Go 15 E1504FA Ryzen 3', ['Ryzen 3', '8GB DDR5', '256GB NVMe SSD', '15.6" FHD']),
  678: ('HP 250 G10 Core 5 120U', ['Core 5 120U', '512GB NVMe SSD', '15.6" FHD', 'Wi-Fi 6E']),
  677: ('ASUS Vivobook X1504V Core 5 120U', ['Core 5 120U', '8GB DDR5', '512GB NVMe SSD', '15.6" FHD']),
  651: ('ASUS Vivobook X1504V Core 7 150U', ['Core 7 150U', '512GB NVMe SSD', '15.6" FHD', 'Iris Xe Graphics']),
  584: ('HP Smart Tank 520 All-in-One Printer', ['Print · Copy · Scan', 'Ink Tank', 'USB']),
  582: ('Epson EcoTank L3210 All-in-One Printer', ['Print · Copy · Scan', 'Ink Tank', 'USB']),
  581: ('Canon PIXMA G3010 Wi-Fi All-in-One Printer', ['Print · Copy · Scan', 'Wi-Fi', 'Ink Tank']),
  578: ('Canon PIXMA G2010 All-in-One Printer', ['Print · Copy · Scan', 'Ink Tank', 'USB']),
}
NAME_FIXES = [('Elitebook', 'EliteBook'), ('Thinkpad', 'ThinkPad'), ('EZVIZ H8c Pro 4G', 'EZVIZ H8c Pro 4G Camera')]
import re as _re2
_CPU = _re2.compile(r'(Core i\d-\w+|Core i\d \d+th Gen|Core i\d|Core [3579] \d+U|Core [3579]|Ryzen \d-\w+|Ryzen \d|H Processor)')
def derived_chips(name):
    chips = []
    m = _CPU.search(name)
    if m: chips.append(m.group(1))
    for pat, label in [(r'(\d+VA)', None), (r'(\d+GB)', None), (r'Touchscreen', 'Touchscreen'), (r'\b4G\b', '4G'),
                       (r'Mechanical', 'Mechanical'), (r'\bRGB\b', 'RGB'), (r'Wired', 'Wired'), (r'Combo', 'Keyboard + Mouse')]:
        mm = _re2.search(pat, name)
        if mm: chips.append(label or mm.group(1))
    return chips[:4]
for p in PRODUCTS:
    p['fullName'] = p['name']
    if p['id'] in DISPLAY:
        p['name'], p['keySpecs'] = DISPLAY[p['id']]
    elif '_chips' in p:
        p['keySpecs'] = p['_chips']
    else:
        for a, b in NAME_FIXES:
            p['name'] = p['name'].replace(a, b)
        p['keySpecs'] = derived_chips(p['name'])

products = []
for p in PRODUCTS:
    primary = p['cats'][0]
    products.append({
        'id': str(p['id']), 'wpId': p['id'] if isinstance(p['id'], int) else None, 'clientListNo': p.get('clientListNo'),
        'slug': p['slug'], 'sku': None, 'name': p['name'], 'fullName': p['fullName'], 'keySpecs': p['keySpecs'], 'brand': p['brand'],
        'categories': p['cats'], 'primaryCategory': primary, 'tags': p['tags'],
        'regularPriceLkr': p['regular'], 'salePriceLkr': p['sale'],
        'discountPercent': round((p['regular'] - p['sale']) / p['regular'] * 100) if p['regular'] else 0,
        'currency': 'LKR', 'inStock': None if p.get('_stockUnknown') else (True if p['regular'] else None), 'stockQuantity': None, 'condition': p['condition'],
        'warranty': p['warranty'], 'shortDescription': p['short'], 'specs': p['specs'],
        'images': list(dict.fromkeys(p['images'])),
        'sourceUrl': f"{SRC}/product/{p['slug']}/" if isinstance(p['id'], int) else None, 'newPath': f"/product/{p['slug']}",
        'dataIssues': p['issues'],
    })

cat_rows = []
for slug, name, parent, wpid in CATEGORIES:
    count = sum(1 for p in products if slug in p['categories'])
    is_new = wpid == 'new'
    cat_rows.append({'slug': slug, 'name': name, 'parent': parent, 'aliases': CATEGORY_ALIASES.get(slug, []), 'alsoIn': CATEGORY_ALSO_IN.get(slug, []),
                     'wpId': None if is_new else wpid, 'productCount': count,
                     'sourceUrl': None if is_new else SRC + wp_cat_path(slug), 'newPath': f'/category/{slug}',
                     'note': 'New category requested by client (not on live site)' if is_new else (None if wpid else 'Shown in live site menu but has no published products')})

brands = []
for b in sorted({p['brand'] for p in products if p['brand']}):
    brands.append({'name': b, 'slug': b.lower(), 'productCount': sum(1 for p in products if p['brand'] == b), 'logo': None})

company = {
  'name': 'RD Computer Services Minuwangoda', 'brand': 'RD COMPUTERS', 'domain': 'rdcomputers.lk',
  'phone': '077 393 5750', 'whatsapp': '+94 77 393 5750',
  'emails': {'primary': 'rdcomputerservices31@gmail.com', 'liveSiteFooter': 'info@rdcomputers.lk'},
  'address': {'liveSite': 'Siriwardhana Rd, Minuwangoda', 'full': '21/A, Siriwardhana Road, Minuwangoda, Sri Lanka, 11550'},
  'openingHours': '9.30 AM – 6.30 PM',
  'paymentMethods': ['Cash', 'Card', 'Bank Transfer', 'KOKO'],
  'onlineOrderFeePercent': 3,
  'social': {'instagram': 'https://instagram.com/rd_computer1', 'facebook': None, 'youtube': None},
  'sources': {'emails.primary, openingHours, paymentMethods, onlineOrderFeePercent': 'Client (WhatsApp, 2026-11-30)',
              'phone, emails.liveSiteFooter, address.liveSite': 'Live site footer',
              'address.full, social.instagram': 'Existing Next.js project data (not on live site)'},
  'notes': ['Live site footer lists Facebook and YouTube icons but with no URLs', 'No Google Maps link on live site', 'No About Us page content on live site (menu link is "#")'],
}

pages = [
  {'wpId': 125, 'slug': 'home', 'title': 'Home', 'url': SRC + '/', 'modified': '2026-06-17T17:08:12', 'builder': 'Elementor 4.4.2',
   'sections': [
     {'type': 'hero-slide', 'title': 'Hear the Game. Own the Win.', 'subtitle': 'Sharp sound, deep bass, built for gamers.', 'tags': ['Good Sound', 'Comfy', 'Best Material']},
     {'type': 'hero-slide', 'title': 'Print Smarter. Work Faster.', 'subtitle': 'Reliable, sharp, and built for everyday tasks.', 'tags': ['Fine Colour', 'Long Lasting Ink', 'Best Material']},
     {'type': 'hero-slide', 'title': 'Power Up Your Day with A7 Laptop', 'subtitle': 'Fast, sleek, and built to perform.'},
     {'type': 'promo-banner', 'title': 'RD Special Deal', 'subtitle': 'Prices Dropped Hard!'},
     {'type': 'promo-banner', 'title': 'RD Limited Offer', 'subtitle': 'Grab It Before It Vanishes!'},
     {'type': 'promo-banner', 'title': 'RD Mega Saver', 'subtitle': 'Big savings on top tech for one day.'},
     {'type': 'flash-sale', 'title': 'Flash sale of the day', 'note': 'Countdown timer; end time not exposed'},
   ], 'note': 'Content after the flash-sale section was not retrievable (page JSON exceeds fetch limit)'},
  {'wpId': 757, 'slug': 'order-summary', 'title': 'Order Summary', 'url': SRC + '/order-summary/', 'note': 'Empty Elementor container'},
  {'wpId': 711, 'slug': 'loop-not-working', 'title': 'Loop Not working', 'url': SRC + '/loop-not-working/', 'note': 'Internal test page (product loop); exclude from migration'},
]
posts = [
  {'wpId': 522, 'slug': 'essential-accessories-every-laptop-user-needs-in-2026', 'title': 'Essential Accessories Every Laptop User Needs in 2026', 'date': '2025-12-02T22:39:14'},
  {'wpId': 520, 'slug': 'the-future-of-wireless-networking-wifi-7-and-beyond', 'title': 'The Future of Wireless Networking: WiFi 7 and Beyond', 'date': '2025-12-02T22:38:38'},
  {'wpId': 518, 'slug': 'top-5-pc-components-to-upgrade-for-maximum-performance', 'title': 'Top 5 PC Components to Upgrade for Maximum Performance', 'date': '2025-12-02T22:37:55'},
  {'wpId': 1, 'slug': 'hello-world', 'title': 'How to Choose the Perfect Laptop in 2026', 'date': '2025-11-18T16:49:10'},
]
for p in posts:
    p['url'] = f"{SRC}/{p['slug']}/"
    p['content'] = None
pages_out = {'pages': pages, 'posts': posts,
             'note': 'Blog post bodies were not migrated verbatim; export them from WP Admin (Tools → Export) to migrate full text.'}

promotions = {
  'onSale': [{'productId': p['id'], 'regularPriceLkr': p['regularPriceLkr'], 'salePriceLkr': p['salePriceLkr'], 'discountPercent': p['discountPercent']} for p in products if p['regularPriceLkr'] and p['discountPercent'] > 0],
  'bundles': [
    {'productId': '956', 'offer': 'Free ASUS backpack'},
    {'productId': '677', 'offer': 'ASUS Backpack (long description)'},
    {'productId': '651', 'offer': 'FREE Backpack & Mouse'},
  ],
  'homepageBanners': [s for s in pages[0]['sections'] if s['type'] in ('promo-banner', 'flash-sale')],
  'note': 'All 10 published products are on sale. No sale schedule (date_on_sale_from/to) is exposed by the public API.',
}
testimonials = {'items': [], 'note': 'No testimonials or product reviews on live site ("There are no reviews yet").'}

seo = {
  'siteTitleSuffix': ' – RD Computers', 'metaGenerator': 'Elementor 4.4.2 (WordPress + WooCommerce)',
  'products': [{'slug': p['slug'], 'title': p['name'] + ' – RD Computers', 'description': ('; '.join(p['shortDescription']) or p['name'])[:160]} for p in products],
  'liveSiteFindings': ['No canonical tags found on sampled product page', 'No Open Graph tags', 'No JSON-LD structured data', 'No Yoast/RankMath SEO plugin output detected', 'sitemap_index.xml not reachable'],
}

redirects = []
for p in products:
    if not p['sourceUrl']:
        continue
    redirects.append({'from': f"/product/{p['slug']}/", 'to': p['newPath'], 'status': 301, 'note': 'Slug preserved'})
for c in cat_rows:
    if c['sourceUrl'] is None:
        continue
    redirects.append({'from': wp_cat_path(c['slug']), 'to': c['newPath'], 'status': 301})
redirects += [
  {'from': '/shop/', 'to': '/shop', 'status': 301}, {'from': '/cart/', 'to': '/cart', 'status': 301},
  {'from': '/my-account/', 'to': '/account', 'status': 301}, {'from': '/checkout/', 'to': '/checkout', 'status': 301},
  {'from': '/order-summary/', 'to': '/cart', 'status': 301},
]
for p in posts:
    redirects.append({'from': f"/{p['slug']}/", 'to': None, 'status': None, 'note': 'Blog post — needs content export before a target page exists'})

report = {
  'extractedAt': EXTRACTED_AT, 'source': SRC,
  'platform': 'WordPress + WooCommerce, pages built with Elementor 4.4.2',
  'methods': ['WooCommerce Store API /wp-json/wc/store/v1/products (per_page=100)', 'Store API /products/categories', 'WP REST /wp/v2/pages, /wp/v2/posts', 'Rendered homepage and product page'],
  'totals': {'products': len(products), 'categoriesWithProducts': sum(1 for c in cat_rows if c['productCount']), 'categoriesInMenu': len(cat_rows),
             'brands': len(brands), 'uniqueImages': len({i for p in products for i in p['images']}), 'imagesDownloaded': 0,
             'pages': len(pages), 'posts': len(posts), 'testimonials': 0},
  'notExtracted': [
    'Product images were not downloaded: the build environment cannot reach rdcomputers.lk directly. The site loads them from the original wp-content URLs via Next.js Image optimisation. Run `npm run images:download` (needs internet) before moving the domain off WordPress.',
    'SKUs: none set on any product.', 'Stock quantities: not exposed (all products report in stock).',
    'Long descriptions were captured as structured spec lists, not raw HTML. Export from WP Admin for verbatim HTML.',
    'Blog post bodies (4 posts): metadata only. Requires WP Admin export.',
    'Orders, customers, coupons, shipping zones, tax and payment-gateway settings: require WooCommerce admin access.',
    'Facebook/YouTube URLs, Google Maps link, About page, policies (warranty/privacy/returns/refunds), delivery information: not present on live site.',
    'ACF fields, custom post types and taxonomies beyond product_cat/product_brand/product_tag: none exposed publicly; requires admin access to confirm.',
  ],
  'featureInventory': {
    'present': ['WooCommerce shop, product pages, cart, my-account', 'Product categories and brand taxonomy', 'Sale prices on all products', 'Homepage hero slider, promo banners, flash-sale countdown (Elementor)', 'Blog (4 posts)'],
    'menuLinksWithoutTarget': ['Build PC', 'About', 'Contact', 'Blog', 'Track Order', 'Log In'],
    'notFound': ['Build Your Own PC tool', 'Technical consultation form', 'Customer testimonials', 'WhatsApp ordering', 'Structured data / SEO plugin'],
  },
  'dataQualityIssues': {p['id']: p['dataIssues'] for p in products if p['dataIssues']},
}

def dump(name, obj):
    with open(os.path.join(DATA, name), 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, indent=2)
        f.write('\n')

dump('products.json', products); dump('categories.json', cat_rows); dump('brands.json', brands)
dump('company.json', company); dump('pages.json', pages_out); dump('promotions.json', promotions)
dump('testimonials.json', testimonials); dump('seo.json', seo); dump('url-redirects.json', redirects)
dump('extraction-report.json', report)
with open(os.path.join(DATA, 'products.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f)
    w.writerow(['id', 'slug', 'name', 'brand', 'primary_category', 'categories', 'regular_price_lkr', 'sale_price_lkr', 'discount_percent', 'in_stock', 'warranty', 'images', 'source_url'])
    for p in products:
        w.writerow([p['id'], p['slug'], p['name'], p['brand'], p['primaryCategory'], ';'.join(p['categories']), p['regularPriceLkr'], p['salePriceLkr'], p['discountPercent'], p['inStock'], p['warranty'] or '', ';'.join(p['images']), p['sourceUrl']])
print(json.dumps(report['totals']))
