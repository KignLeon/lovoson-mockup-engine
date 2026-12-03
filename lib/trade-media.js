'use strict';

/**
 * Curated royalty-free Unsplash trade photo bundles & contractor copy defaults.
 * Strictly Google Maps Platform ToS §3.2.3 compliant (never caches or rehosts Google Place photos).
 */

const TRADES = {
  roofing: {
    key: 'roofing',
    display: 'Roofing',
    lower: 'roofing',
    recommendedTemplate: '1',
    icon: 'fa-house-chimney',
    heroHeadline: ['BUILT TO', 'PROTECT YOUR', 'PROPERTY'],
    tagline: 'Trusted Local Roofing & Leak Repair',
    heroImage: 'https://images.unsplash.com/photo-1632759145351-1d592919f522?auto=format&fit=crop&w=1600&q=85',
    aboutImage: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1632759145351-1d592919f522?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=900&q=80'
    ],
    services: [
      { title: 'Full Roof Replacement', desc: 'Complete tear off and installation using top rated architectural shingles, tile, or standing seam metal.' },
      { title: 'Emergency Leak Repair', desc: 'Fast source detection and durable waterproof repairs to stop interior damage before it spreads.' },
      { title: 'Roof Inspections', desc: 'Detailed photo inspections for homeowners, storm checks, and real estate buyers with zero pressure.' },
      { title: 'Flat & Commercial Roofing', desc: 'TPO, torch down, and silicone roof coatings engineered to last under harsh sun and heavy rain.' },
      { title: 'Gutter & Flashing Repair', desc: 'Proper drainage, valley flashing, and chimney sealing that keep water safely away from your structure.' },
      { title: 'Preventive Maintenance', desc: 'Annual tune ups and shingle replacements that add years to your roof lifespan.' }
    ]
  },

  plumbing: {
    key: 'plumbing',
    display: 'Plumbing',
    lower: 'plumbing',
    recommendedTemplate: '3',
    icon: 'fa-faucet-drip',
    heroHeadline: ['FAST, CLEAN', 'LOCAL PLUMBING', 'DONE RIGHT'],
    tagline: 'Reliable Residential & Commercial Plumbing',
    heroImage: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=1600&q=85',
    aboutImage: 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=900&q=80'
    ],
    services: [
      { title: 'Drain Cleaning & Hydro Jetting', desc: 'Clear stubborn kitchen, bath, and main sewer backups quickly without damaging your pipes.' },
      { title: 'Water Heater Repair & Install', desc: 'Same day repairs and energy saving tankless or standard water heater replacements.' },
      { title: 'Leak Detection & Repiping', desc: 'Pinpoint hidden slab or wall leaks accurately and restore reliable water pressure.' },
      { title: 'Sewer Line Repair', desc: 'Camera diagnostics and trenchless or traditional main sewer repair built for long term flow.' },
      { title: 'Fixture & Faucet Upgrades', desc: 'Clean installations for sinks, toilets, disposals, and shower valves with upfront pricing.' },
      { title: 'Emergency Plumbing Dispatch', desc: 'Rapid response for burst pipes, shutoff failures, and urgent overflows.' }
    ]
  },

  hvac: {
    key: 'hvac',
    display: 'HVAC & Air',
    lower: 'heating and cooling',
    recommendedTemplate: '1',
    icon: 'fa-wind',
    heroHeadline: ['TOTAL HOME', 'COMFORT ALL', 'YEAR ROUND'],
    tagline: 'Trusted Heating, Cooling & Air Quality Pros',
    heroImage: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=1600&q=85',
    aboutImage: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80'
    ],
    services: [
      { title: 'AC Repair & Diagnostics', desc: 'Fast troubleshooting and honest repairs on all major air conditioning brands.' },
      { title: 'System Replacement & Install', desc: 'High efficiency AC, furnace, and heat pump installations properly sized for your home.' },
      { title: 'Mini Split Systems', desc: 'Whisper quiet ductless heating and cooling for rooms, ADUs, and offices.' },
      { title: 'Furnace & Heating Service', desc: 'Safe ignition checks, blower repairs, and dependable winter tune ups.' },
      { title: 'Ductwork & Airflow Balancing', desc: 'Seal leaky ducts and eliminate hot or cold rooms while lowering energy bills.' },
      { title: 'Seasonal Maintenance Plans', desc: 'Bi annual cleanings and safety inspections that prevent costly summer breakdowns.' }
    ]
  },

  electrical: {
    key: 'electrical',
    display: 'Electrical',
    lower: 'electrical',
    recommendedTemplate: '2',
    icon: 'fa-bolt',
    heroHeadline: ['POWERING', 'YOUR HOME', 'SAFELY'],
    tagline: 'Licensed Residential & Commercial Electricians',
    heroImage: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1600&q=85',
    aboutImage: 'https://images.unsplash.com/photo-1621905252472-943af68a0a20?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1621905252472-943af68a0a20?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1565538810643-b5bdb714032a?auto=format&fit=crop&w=900&q=80'
    ],
    services: [
      { title: 'Main Panel Upgrades', desc: 'Code compliant 200A service upgrades built to power modern appliances and EV chargers safely.' },
      { title: 'EV Charger Installation', desc: 'Dedicated Level 2 home and commercial EV charging stations installed cleanly.' },
      { title: 'Lighting & Ceiling Fans', desc: 'Recessed LED layouts, exterior security lighting, and custom fixture upgrades.' },
      { title: 'Electrical Troubleshooting', desc: 'Pinpoint dead outlets, tripping breakers, and hidden wiring faults on the first visit.' },
      { title: 'Whole Home Rewiring', desc: 'Replace outdated wiring with grounded circuits built to pass inspection cleanly.' },
      { title: 'Backup Generator Hookups', desc: 'Transfer switches and subpanel wiring to keep essential power running during outages.' }
    ]
  },

  junk_removal: {
    key: 'junk_removal',
    display: 'Junk Removal',
    lower: 'junk removal and hauling',
    recommendedTemplate: '2',
    icon: 'fa-truck-ramp-box',
    heroHeadline: ['WE HAUL IT', 'ALL AWAY', 'FAST'],
    tagline: 'Same Day Junk Removal & Cleanouts',
    heroImage: 'https://images.unsplash.com/photo-1600518464441-9154a4dea21b?auto=format&fit=crop&w=1600&q=85',
    aboutImage: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1600518464441-9154a4dea21b?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80'
    ],
    services: [
      { title: 'Full Property & Garage Cleanouts', desc: 'Point to what goes and our crew lifts, loads, sweeps, and hauls everything away.' },
      { title: 'Furniture & Appliance Hauling', desc: 'Careful removal of sofas, mattresses, fridges, washers, and heavy household items.' },
      { title: 'Construction Debris Removal', desc: 'Fast jobsite clearing for drywall, lumber, tile, concrete, and remodel waste.' },
      { title: 'Estate & Eviction Cleanouts', desc: 'Respectful, fast turnaround cleanouts for families, landlords, and property managers.' },
      { title: 'Yard Waste & Green Debris', desc: 'Clear branches, brush, fencing, and storm debris with eco friendly disposal.' },
      { title: 'Light Demolition & Shed Removal', desc: 'Safe teardown and full haul away for hot tubs, sheds, decks, and playsets.' }
    ]
  },

  landscaping_tree: {
    key: 'landscaping_tree',
    display: 'Landscaping',
    lower: 'landscaping and outdoor care',
    recommendedTemplate: '3',
    icon: 'fa-leaf',
    heroHeadline: ['OUTDOOR SPACES', 'BUILT TO', 'IMPRESS'],
    tagline: 'Custom Landscaping, Tree Care & Hardscaping',
    heroImage: 'https://images.unsplash.com/photo-1558904541-efa843a96f01?auto=format&fit=crop&w=1600&q=85',
    aboutImage: 'https://images.unsplash.com/photo-1592595896616-c37162298647?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1558904541-efa843a96f01?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1592595896616-c37162298647?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80'
    ],
    services: [
      { title: 'Landscape Design & Installs', desc: 'Complete front and backyard transformations tailored to your property and climate.' },
      { title: 'Pavers, Patios & Hardscaping', desc: 'Durable walkways, retaining walls, fire pits, and outdoor living spaces built to last.' },
      { title: 'Turf & Sod Installation', desc: 'Lush artificial turf or fresh sod installed with proper grading and drainage.' },
      { title: 'Tree Trimming & Removal', desc: 'Safe pruning, canopy shaping, and stump grinding with complete debris cleanup.' },
      { title: 'Irrigation & Drip Systems', desc: 'Smart water saving sprinklers and valve repairs that keep plants thriving.' },
      { title: 'Recurring Yard Maintenance', desc: 'Dependable weekly or bi weekly care that keeps your property sharp year round.' }
    ]
  },

  painting: {
    key: 'painting',
    display: 'Painting',
    lower: 'interior and exterior painting',
    recommendedTemplate: '3',
    icon: 'fa-paint-roller',
    heroHeadline: ['FLAWLESS FINISHES', 'INSIDE AND', 'OUT'],
    tagline: 'Precision Residential & Commercial Painting',
    heroImage: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=1600&q=85',
    aboutImage: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=900&q=80'
    ],
    services: [
      { title: 'Exterior House Painting', desc: 'Thorough surface prep, caulking, priming, and weather tough coatings built for curb appeal.' },
      { title: 'Interior Painting', desc: 'Crisp cut lines, zero drips, furniture protection, and spotless daily cleanup.' },
      { title: 'Cabinet Refinishing', desc: 'Factory smooth kitchen and bath cabinet spraying at a fraction of replacement cost.' },
      { title: 'Stucco & Drywall Repair', desc: 'Seamless patching and texture matching before the first coat ever goes on.' },
      { title: 'Commercial Repaints', desc: 'Off hours and weekend scheduling so offices and storefronts stay open smoothly.' },
      { title: 'Deck & Fence Staining', desc: 'Deep penetrating wood stains that protect outdoor structures from sun and moisture.' }
    ]
  },

  masonry_concrete: {
    key: 'masonry_concrete',
    display: 'Concrete & Masonry',
    lower: 'concrete and masonry',
    recommendedTemplate: '1',
    icon: 'fa-trowel-bricks',
    heroHeadline: ['SOLID CONCRETE', 'AND MASONRY', 'CRAFT'],
    tagline: 'Driveways, Patios, Retaining Walls & Structural Work',
    heroImage: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1600&q=85',
    aboutImage: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=900&q=80'
    ],
    services: [
      { title: 'Concrete Driveways & Flatwork', desc: 'Properly compacted base, rebar reinforcement, and clean broom or smooth finishes.' },
      { title: 'Stamped & Decorative Concrete', desc: 'Custom patterns and architectural color finishes that elevate patios and walkways.' },
      { title: 'Block & Retaining Walls', desc: 'Engineered structural walls, planters, and stone veneers built for decades.' },
      { title: 'Foundations & Slabs', desc: 'Accurate form work and structural pours for additions, garages, and ADUs.' },
      { title: 'Paver Patios & Walkways', desc: 'Interlocking stone installations with crisp borders and proper slope drainage.' },
      { title: 'Concrete Repair & Resurfacing', desc: 'Fix cracked slabs, spalling steps, and uneven walkways cleanly.' }
    ]
  },

  cleaning: {
    key: 'cleaning',
    display: 'Exterior & Deep Cleaning',
    lower: 'cleaning and pressure washing',
    recommendedTemplate: '3',
    icon: 'fa-sparkles',
    heroHeadline: ['SPOTLESS RESULTS', 'YOU CAN SEE', 'IMMEDIATELY'],
    tagline: 'Trusted Residential & Commercial Cleaning Pros',
    heroImage: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1600&q=85',
    aboutImage: 'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=900&q=80'
    ],
    services: [
      { title: 'Pressure & Soft Washing', desc: 'Lift years of oil, algae, and grime from driveways, stucco, siding, and patios safely.' },
      { title: 'Window & Solar Panel Cleaning', desc: 'Streak free purified water washes that maximize natural light and solar efficiency.' },
      { title: 'Deep Home & Move Out Cleaning', desc: 'Top to bottom detailed cleaning ready for walkthroughs, listings, or fresh starts.' },
      { title: 'Commercial & Storefront Care', desc: 'Scheduled exterior and interior cleaning that keeps your business looking sharp.' },
      { title: 'Roof & Gutter Washing', desc: 'Gentle low pressure treatments that clear debris and protect surface materials.' },
      { title: 'Post Construction Cleanup', desc: 'Remove fine dust, paint specks, and jobsite residue for turnkey handoffs.' }
    ]
  },

  general_contractor: {
    key: 'general_contractor',
    display: 'Construction & Remodeling',
    lower: 'construction and remodeling',
    recommendedTemplate: '1',
    icon: 'fa-helmet-safety',
    heroHeadline: ['CRAFTSMANSHIP', 'BUILT TO STAND', 'THE TEST'],
    tagline: 'Licensed General Contracting, Remodels & Custom Builds',
    heroImage: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1600&q=85',
    aboutImage: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=900&q=80'
    ],
    services: [
      { title: 'Kitchen & Bath Remodeling', desc: 'Complete layout updates, cabinetry, tile work, and modern finishes delivered on schedule.' },
      { title: 'Home Additions & ADUs', desc: 'Full design, permitting, framing, and finish work that expand livable square footage.' },
      { title: 'Whole Home Renovations', desc: 'Single point project management from demolition through final inspection walkthrough.' },
      { title: 'Commercial Tenant Improvements', desc: 'Buildouts for retail, office, and hospitality spaces delivered cleanly and on budget.' },
      { title: 'Decks, Patios & Structural Framing', desc: 'Code compliant exterior structures and load bearing modifications built to last.' },
      { title: 'Repairs & Property Upgrades', desc: 'Dependable carpentry, drywall, flooring, and finish upgrades with clear pricing.' }
    ]
  }
};

function classifyTrade(input = '') {
  const text = String(input || '').toLowerCase();
  if (/(roof|shingle|gutter|waterproof)/.test(text)) return TRADES.roofing;
  if (/(plumb|drain|sewer|pipe|rooter|water heater)/.test(text)) return TRADES.plumbing;
  if (/(hvac|air condition|heating|cooling|furnace|duct|a\/c|ac repair|chimney)/.test(text)) return TRADES.hvac;
  if (/(electr|wiring|panel|solar|lighting|volt|amp)/.test(text)) return TRADES.electrical;
  if (/(junk|haul|dump|debris|cleanout|trash|demo|rubbish)/.test(text)) return TRADES.junk_removal;
  if (/(landscap|lawn|tree|turf|yard|garden|hardscap|paver|irrigat|arbor)/.test(text)) return TRADES.landscaping_tree;
  if (/(paint|coat|stucco|drywall|cabinet)/.test(text)) return TRADES.painting;
  if (/(concrete|mason|brick|stone|asphalt|driveway|foundation|paving)/.test(text)) return TRADES.masonry_concrete;
  if (/(clean|pressure wash|power wash|window wash|janitor|maid|carpet|pool)/.test(text)) return TRADES.cleaning;
  return TRADES.general_contractor;
}

module.exports = {
  TRADES,
  classifyTrade
};
