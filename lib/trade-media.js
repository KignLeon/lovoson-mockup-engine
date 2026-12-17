'use strict';

/**
 * Curated royalty-free Unsplash trade photo bundles & niche-specific copy defaults.
 * Supports 22+ dedicated local service niches PLUS a dynamic Google primaryType fallback
 * so no business is ever mislabeled as "Construction & Remodeling".
 * Strictly Google Maps Platform ToS §3.2.3 compliant (never caches or rehosts Google Place photos).
 */

const TRADES = {
  auto_detailing: {
    key: 'auto_detailing',
    display: 'Auto Detailing',
    lower: 'auto detailing',
    recommendedTemplate: '2',
    icon: 'fa-car-side',
    heroHeadline: ['SHOWROOM SHINE', 'FOR EVERY', 'VEHICLE'],
    tagline: 'Premium Interior & Exterior Auto Detailing',
    heroImage: 'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=1600&q=85',
    aboutImage: 'https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1601362840469-51e4d8d58785?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1552930294-6b595f4c2974?auto=format&fit=crop&w=900&q=80'
    ],
    services: [
      { title: 'Full Interior & Exterior Detail', desc: 'Deep cabin steam cleaning, leather conditioning, hand wash, clay bar decontamination, and gloss sealant.' },
      { title: 'Paint Correction & Polishing', desc: 'Multi stage machine polishing to remove swirl marks, light scratches, oxidation, and restore mirror depth.' },
      { title: 'Ceramic Coating Protection', desc: 'Long lasting hydrophobic ceramic protection that shields paint from UV rays, road grime, and water spots.' },
      { title: 'Deep Interior & Stain Extraction', desc: 'Hot water carpet extraction, pet hair removal, odor elimination, and UV dash protection.' },
      { title: 'Headlight Restoration & Trim', desc: 'Clear oxidized cloudy lenses and restore faded exterior plastics for sharper looks and night visibility.' },
      { title: 'Maintenance & Fleet Detailing', desc: 'Scheduled upkeep washes and multi vehicle care that keep daily drivers and work trucks spotless.' }
    ]
  },

  auto_tint_wrap: {
    key: 'auto_tint_wrap',
    display: 'Window Tinting & Wraps',
    lower: 'window tinting and vehicle wraps',
    recommendedTemplate: '2',
    icon: 'fa-car',
    heroHeadline: ['PRECISION TINT', 'WRAPS AND', 'PROTECTION'],
    tagline: 'Ceramic Window Tint, PPF & Custom Vehicle Wraps',
    heroImage: 'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=1600&q=85',
    aboutImage: 'https://images.unsplash.com/photo-1601362840469-51e4d8d58785?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1601362840469-51e4d8d58785?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1552930294-6b595f4c2974?auto=format&fit=crop&w=900&q=80'
    ],
    services: [
      { title: 'Ceramic Window Tinting', desc: 'Maximum heat rejection, 99% UV protection, and crisp edge to edge computer cut installations.' },
      { title: 'Paint Protection Film (PPF)', desc: 'Self healing clear armor that protects hoods, bumpers, and rockers from rock chips and road debris.' },
      { title: 'Color Change Vinyl Wraps', desc: 'Seamless gloss, satin, and matte wraps installed with clean tucked edges and zero paint damage.' },
      { title: 'Commercial Fleet Graphics', desc: 'High impact truck, van, and trailer branding that turns every mile into local leads.' },
      { title: 'Chrome Delete & Accents', desc: 'Clean blackout trim packages, roof wraps, and smoked lens accents tailored to your build.' },
      { title: 'Residential & Commercial Tint', desc: 'Heat reducing architectural window film for storefronts, offices, and sun facing home glass.' }
    ]
  },

  auto_repair: {
    key: 'auto_repair',
    display: 'Auto Repair',
    lower: 'auto repair and maintenance',
    recommendedTemplate: '2',
    icon: 'fa-wrench',
    heroHeadline: ['HONEST AUTO', 'REPAIR DONE', 'RIGHT'],
    tagline: 'Trusted Local Mechanics, Diagnostics & Maintenance',
    heroImage: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=1600&q=85',
    aboutImage: 'https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=900&q=80'
    ],
    services: [
      { title: 'Engine Diagnostics & Repair', desc: 'Accurate check engine light troubleshooting and dependable repairs with clear upfront estimates.' },
      { title: 'Brakes, Rotors & Suspension', desc: 'Safe brake pad replacements, rotor resurfacing, shocks, struts, and alignment checks.' },
      { title: 'Scheduled Maintenance & Oil', desc: 'Factory recommended fluid flushes, synthetic oil changes, belts, and multi point inspections.' },
      { title: 'Auto AC & Electrical', desc: 'Fast air conditioning recharge, compressor repairs, alternator, battery, and wiring fixes.' },
      { title: 'Transmission & Drivetrain', desc: 'Fluid service, clutch replacements, axles, and drivability repairs for domestic and import vehicles.' },
      { title: 'Fleet & Commercial Service', desc: 'Priority turnaround for local work trucks and vans so your business stays on the road.' }
    ]
  },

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

  solar: {
    key: 'solar',
    display: 'Solar Energy',
    lower: 'solar installation and service',
    recommendedTemplate: '1',
    icon: 'fa-solar-panel',
    heroHeadline: ['CLEAN SOLAR', 'BUILT TO', 'LOWER BILLS'],
    tagline: 'Trusted Solar Installation, Battery Storage & Service',
    heroImage: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1600&q=85',
    aboutImage: 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=900&q=80'
    ],
    services: [
      { title: 'Residential Solar Installation', desc: 'Custom engineered rooftop solar arrays built for peak output and clean roof aesthetics.' },
      { title: 'Whole Home Battery Storage', desc: 'Backup power batteries that store daytime solar and keep your home running during outages.' },
      { title: 'Solar Diagnostics & Repair', desc: 'Fast inverter troubleshooting, panel replacements, and performance tune ups.' },
      { title: 'Solar Panel Removal & Reinstall', desc: 'Safe detach and reset of existing solar arrays during roof repairs or replacements.' },
      { title: 'Panel Cleaning & Critter Guards', desc: 'Restore lost solar production and protect wiring from birds and debris.' },
      { title: 'Commercial Solar Systems', desc: 'High efficiency arrays designed to cut business utility overhead long term.' }
    ]
  },

  tree_service: {
    key: 'tree_service',
    display: 'Tree Service',
    lower: 'tree care and removal',
    recommendedTemplate: '3',
    icon: 'fa-tree',
    heroHeadline: ['SAFE, CLEAN', 'TREE CARE', 'DONE RIGHT'],
    tagline: 'Professional Tree Removal, Trimming & Stump Grinding',
    heroImage: 'https://images.unsplash.com/photo-1558904541-efa843a96f01?auto=format&fit=crop&w=1600&q=85',
    aboutImage: 'https://images.unsplash.com/photo-1592595896616-c37162298647?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1558904541-efa843a96f01?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1592595896616-c37162298647?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80'
    ],
    services: [
      { title: 'Tree Removal & Hazardous Cuts', desc: 'Controlled, insured removal of dead, leaning, or tight space trees without damaging your property.' },
      { title: 'Tree Trimming & Crown Shaping', desc: 'Healthy pruning that improves structure, sunlight, clearance, and curb appeal.' },
      { title: 'Palm Trimming & Skinning', desc: 'Clean frond removal, seed pod clearing, and trunk skinning for tall coastal palms.' },
      { title: 'Stump Grinding & Root Clearing', desc: 'Grind unsightly stumps cleanly below grade so you can replant, lay turf, or pave.' },
      { title: 'Emergency Storm Cleanup', desc: 'Fast response for fallen limbs, split trunks, and urgent driveway or roof hazards.' },
      { title: 'Brush Clearing & Fire Prep', desc: 'Defensible space clearing and full green waste haul away.' }
    ]
  },

  landscaping_tree: {
    key: 'landscaping_tree',
    display: 'Landscaping',
    lower: 'landscaping and outdoor care',
    recommendedTemplate: '3',
    icon: 'fa-leaf',
    heroHeadline: ['OUTDOOR SPACES', 'BUILT TO', 'IMPRESS'],
    tagline: 'Custom Landscaping, Turf & Hardscaping',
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
      { title: 'Irrigation & Drip Systems', desc: 'Smart water saving sprinklers and valve repairs that keep plants thriving.' },
      { title: 'Outdoor Lighting & Planting', desc: 'Low voltage pathway lighting and drought smart plants built for year round curb appeal.' },
      { title: 'Recurring Yard Maintenance', desc: 'Dependable weekly or bi weekly care that keeps your property sharp year round.' }
    ]
  },

  fencing: {
    key: 'fencing',
    display: 'Fencing & Gates',
    lower: 'fencing and gate installation',
    recommendedTemplate: '1',
    icon: 'fa-border-all',
    heroHeadline: ['STRONG FENCES', 'BUILT TO', 'LAST'],
    tagline: 'Custom Wood, Vinyl & Wrought Iron Fencing',
    heroImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85',
    aboutImage: 'https://images.unsplash.com/photo-1558904541-efa843a96f01?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1558904541-efa843a96f01?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80'
    ],
    services: [
      { title: 'Wood Privacy Fencing', desc: 'Redwood and cedar horizontal or dog ear privacy fences set deep in concrete footings.' },
      { title: 'Vinyl & Composite Fences', desc: 'Low maintenance weather resistant fencing that never rots, warps, or needs repainting.' },
      { title: 'Wrought Iron & Steel Fencing', desc: 'Custom security perimeter fences, pool enclosures, and ornamental railings.' },
      { title: 'Driveway & Side Gates', desc: 'Heavy duty manual and automated sliding or swing gates built for smooth daily use.' },
      { title: 'Fence Repair & Post Replacement', desc: 'Fast wind damage fixes, leaning post replacements, and section rebuilds.' },
      { title: 'Commercial Perimeter Fencing', desc: 'Chain link and high security enclosures for yards, warehouses, and multi family sites.' }
    ]
  },

  flooring: {
    key: 'flooring',
    display: 'Flooring & Tile',
    lower: 'flooring installation and refinishing',
    recommendedTemplate: '3',
    icon: 'fa-layer-group',
    heroHeadline: ['PRECISION FLOORS', 'BUILT FOR', 'EVERY ROOM'],
    tagline: 'Hardwood, LVP, Tile & Custom Flooring Installations',
    heroImage: 'https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=1600&q=85',
    aboutImage: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80'
    ],
    services: [
      { title: 'Luxury Vinyl Plank (LVP)', desc: 'Waterproof, scratch resistant plank flooring with seamless transitions and clean baseboards.' },
      { title: 'Hardwood Install & Refinishing', desc: 'Solid and engineered wood installation, dust controlled sanding, staining, and sealing.' },
      { title: 'Porcelain & Ceramic Tile', desc: 'Laser level floor tile, shower surrounds, and custom backsplashes with tight grout lines.' },
      { title: 'Subfloor Leveling & Prep', desc: 'Moisture barriers, self leveling pours, and squeak fixes before new floors go down.' },
      { title: 'Staircases & Trim Work', desc: 'Matching stair treads, risers, flush nosings, and crisp quarter round finishing.' },
      { title: 'Commercial Flooring', desc: 'Durable retail and office flooring installed cleanly on tight turnaround schedules.' }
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

  pool_service: {
    key: 'pool_service',
    display: 'Pool Service & Repair',
    lower: 'pool service and repair',
    recommendedTemplate: '3',
    icon: 'fa-water',
    heroHeadline: ['CRYSTAL CLEAR', 'POOLS ALL', 'YEAR ROUND'],
    tagline: 'Weekly Pool Maintenance, Equipment Repair & Cleaning',
    heroImage: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=1600&q=85',
    aboutImage: 'https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1558904541-efa843a96f01?auto=format&fit=crop&w=900&q=80'
    ],
    services: [
      { title: 'Weekly Pool Maintenance', desc: 'Consistent skimming, brushing, vacuuming, and exact water chemistry balancing every week.' },
      { title: 'Pump, Filter & Heater Repair', desc: 'Fast diagnostics and replacement for variable speed pumps, cartridges, salt cells, and heaters.' },
      { title: 'Green to Clean Recovery', desc: 'Shock treatments, algae removal, and deep filtration that restore neglected pools quickly.' },
      { title: 'Tile Calcium & Acid Washing', desc: 'Remove stubborn waterline scale and surface stains to bring back bright plaster finishes.' },
      { title: 'Saltwater & Automation Upgrades', desc: 'Control lighting, heating, and schedules right from your phone.' },
      { title: 'Pool Inspections & Leak Checks', desc: 'Thorough equipment and shell inspections for homeowners and real estate buyers.' }
    ]
  },

  pest_control: {
    key: 'pest_control',
    display: 'Pest Control',
    lower: 'pest control and extermination',
    recommendedTemplate: '1',
    icon: 'fa-shield-halved',
    heroHeadline: ['PROTECT YOUR', 'PROPERTY FROM', 'PESTS'],
    tagline: 'Safe, Effective Local Pest & Termite Control',
    heroImage: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1600&q=85',
    aboutImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1558904541-efa843a96f01?auto=format&fit=crop&w=900&q=80'
    ],
    services: [
      { title: 'General Pest Protection', desc: 'Targeted family and pet conscious treatments for ants, spiders, roaches, and earwigs.' },
      { title: 'Rodent Control & Exclusion', desc: 'Seal entry points, remove nesting activity, and sanitize attic or crawlspace areas.' },
      { title: 'Termite Inspections & Treatment', desc: 'Thorough structural checks and localized or full perimeter termite defense.' },
      { title: 'Mosquito & Flea Yard Defense', desc: 'Reclaim patios and yards with seasonal barrier treatments.' },
      { title: 'Wasp & Bee Removal', desc: 'Safe nest removal around eaves, sheds, and high traffic entryways.' },
      { title: 'Commercial Pest Plans', desc: 'Discreet, scheduled compliance protection for restaurants, offices, and warehouses.' }
    ]
  },

  garage_door: {
    key: 'garage_door',
    display: 'Garage Door Service',
    lower: 'garage door repair and installation',
    recommendedTemplate: '2',
    icon: 'fa-warehouse',
    heroHeadline: ['FAST GARAGE', 'DOOR REPAIR', 'SAME DAY'],
    tagline: 'Same Day Spring Repair, Openers & New Garage Doors',
    heroImage: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1600&q=85',
    aboutImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80'
    ],
    services: [
      { title: 'Broken Spring Replacement', desc: 'High cycle torsion and extension springs replaced safely on the first visit.' },
      { title: 'Opener Repair & Smart Upgrades', desc: 'Quiet belt drive openers with smartphone control, battery backup, and keypad setup.' },
      { title: 'New Garage Door Installs', desc: 'Insulated modern, carriage, and custom glass doors installed with precision balance.' },
      { title: 'Off Track & Cable Repair', desc: 'Realign jammed tracks, replace frayed cables, and restore smooth safe travel.' },
      { title: 'Roller & Hardware Tune Ups', desc: 'Quiet nylon rollers, hinge lubrication, and full safety sensor calibration.' },
      { title: '24/7 Emergency Door Service', desc: 'Rapid help when your door is stuck open or your car is trapped inside.' }
    ]
  },

  restoration: {
    key: 'restoration',
    display: 'Water & Fire Restoration',
    lower: 'water and fire damage restoration',
    recommendedTemplate: '1',
    icon: 'fa-house-flood-water',
    heroHeadline: ['RAPID DAMAGE', 'RESTORATION', '24/7'],
    tagline: 'Emergency Water Extraction, Mold & Fire Recovery',
    heroImage: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1600&q=85',
    aboutImage: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80'
    ],
    services: [
      { title: 'Emergency Water Extraction', desc: 'Rapid standing water removal and thermal moisture mapping to stop structural damage.' },
      { title: 'Structural Drying & Dehumidifying', desc: 'Commercial air movers and dehumidifiers monitored daily until fully dry.' },
      { title: 'Mold Remediation', desc: 'Containment, HEPA air scrubbing, and safe removal of hidden mold growth.' },
      { title: 'Fire & Smoke Cleanup', desc: 'Soot removal, odor neutralization, and structural stabilization after fire events.' },
      { title: 'Sewage & Biohazard Cleanup', desc: 'Certified sanitization and safe disposal for backups and emergency spills.' },
      { title: 'Insurance Documentation & Rebuild', desc: 'Detailed photo logs and turnkey drywall, flooring, and finish reconstruction.' }
    ]
  },

  moving: {
    key: 'moving',
    display: 'Moving & Hauling',
    lower: 'moving and relocation',
    recommendedTemplate: '2',
    icon: 'fa-truck-moving',
    heroHeadline: ['STRESS FREE', 'LOCAL MOVING', 'DONE RIGHT'],
    tagline: 'Careful Local Moves, Packing & Commercial Relocation',
    heroImage: 'https://images.unsplash.com/photo-1600518464441-9154a4dea21b?auto=format&fit=crop&w=1600&q=85',
    aboutImage: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1600518464441-9154a4dea21b?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=80'
    ],
    services: [
      { title: 'Local Home & Apartment Moves', desc: 'Blanket wrapped furniture protection, careful loading, and upfront hourly or flat rates.' },
      { title: 'Full Packing & Unpacking', desc: 'Sturdy boxes, fragile wrapping, and room by room setup so moving day stays effortless.' },
      { title: 'Commercial & Office Moves', desc: 'Organized weekend or after hours moves that minimize business downtime.' },
      { title: 'Long Distance Relocation', desc: 'Direct dedicated truck transport with clear delivery windows and constant updates.' },
      { title: 'Labor Only Loading & Unloading', desc: 'Experienced crews to load or unload pods, rentals, and storage units safely.' },
      { title: 'Heavy & Specialty Items', desc: 'Safe transport for safes, gym equipment, large sectionals, and fragile heirlooms.' }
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

  handyman: {
    key: 'handyman',
    display: 'Handyman & Home Repair',
    lower: 'handyman and home repair',
    recommendedTemplate: '3',
    icon: 'fa-screwdriver-wrench',
    heroHeadline: ['RELIABLE HOME', 'REPAIRS DONE', 'ON TIME'],
    tagline: 'Trusted Local Handyman, Maintenance & Property Fixes',
    heroImage: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1600&q=85',
    aboutImage: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=900&q=80'
    ],
    services: [
      { title: 'General Home Repairs', desc: 'Doors, trim, hardware, caulking, and everyday fixes handled cleanly in one visit.' },
      { title: 'Drywall Patching & Paint Touch Ups', desc: 'Seamless hole patching, texture matching, and clean finish coats.' },
      { title: 'TV Mounting & Fixture Installs', desc: 'Level wall mounts, shelves, blinds, ceiling fans, and smart home hardware.' },
      { title: 'Deck, Fence & Exterior Fixes', desc: 'Board replacements, gate adjustments, weatherstripping, and exterior upkeep.' },
      { title: 'Rental & Turnover Maintenance', desc: 'Fast punch lists for landlords, Airbnb hosts, and property managers.' },
      { title: 'Custom Carpentry & Assembly', desc: 'Sturdy shelving, closet organizers, and heavy furniture assembly.' }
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

function toTitleCase(str = '') {
  return String(str || '')
    .trim()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\b([a-z])/g, (_, ch) => ch.toUpperCase());
}

/**
 * Dynamic fallback for ANY niche not in TRADES (e.g., Welding, Locksmith, Dog Grooming,
 * Upholstery, Towing, Dental, Barber, etc.) using Google's actual primaryTypeDisplayName
 * so a business is NEVER mislabeled as "Construction & Remodeling".
 */
function buildDynamicTrade(rawCategory = '') {
  const cleaned = String(rawCategory || '')
    .replace(/\b(service|services|company|contractor|shop|business|establishment|point_of_interest)\b/gi, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const display = cleaned ? toTitleCase(cleaned) : 'Local Service';
  const lower = display.toLowerCase();
  const upperWords = display.toUpperCase().split(' ').filter(Boolean);

  return {
    key: 'custom_' + lower.replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''),
    display,
    lower,
    recommendedTemplate: '1',
    icon: 'fa-star',
    heroHeadline: [
      'TRUSTED LOCAL',
      upperWords.slice(0, 2).join(' ') || 'SERVICE',
      'DONE RIGHT'
    ],
    tagline: `Trusted Local ${display} Specialists`,
    heroImage: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=85',
    aboutImage: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=80'
    ],
    services: [
      { title: `Full ${display} Service`, desc: `Complete, detail focused ${lower} tailored to your exact needs with upfront pricing.` },
      { title: `Custom ${display} Packages`, desc: `Flexible options built around your schedule, budget, and long term results.` },
      { title: 'Express & Same Day Service', desc: 'Fast turnaround and responsive communication when you need help quickly.' },
      { title: 'Preventive Care & Maintenance', desc: `Routine ${lower} upkeep that keeps everything performing and looking its best.` },
      { title: 'Commercial & Multi Unit Accounts', desc: `Dependable local ${lower} support for businesses, fleets, and repeat clients.` },
      { title: 'Free Consultations & Quotes', desc: 'Clear written estimates with zero hidden fees and zero pressure.' }
    ]
  };
}

function classifyTrade(input = '', primaryType = '') {
  const text = String(input || '').toLowerCase();

  // Automotive niches FIRST (before generic "cleaning" / "window" / "coat" matches!)
  if (/(auto detail|car detail|mobile detail|detailing|ceramic coat|paint correction|car wash)/.test(text)) return TRADES.auto_detailing;
  if (/(window tint|auto tint|vehicle wrap|car wrap|vinyl wrap|ppf|paint protection film)/.test(text)) return TRADES.auto_tint_wrap;
  if (/(auto repair|car repair|mechanic|automotive|brake repair|transmission|tire shop|oil change|auto body|collision)/.test(text)) return TRADES.auto_repair;

  // Core trades & home services
  if (/(roof|shingle|gutter|waterproof)/.test(text)) return TRADES.roofing;
  if (/(plumb|drain|sewer|pipe|rooter|water heater|septic)/.test(text)) return TRADES.plumbing;
  if (/(hvac|air condition|heating|cooling|furnace|duct|a\/c|ac repair|chimney)/.test(text)) return TRADES.hvac;
  if (/(solar|photovoltaic|solar panel)/.test(text)) return TRADES.solar;
  if (/(electr|wiring|panel|lighting|volt|amp)/.test(text)) return TRADES.electrical;
  if (/(tree service|tree removal|tree care|stump|arborist|palm trim)/.test(text)) return TRADES.tree_service;
  if (/(fence|fencing|gate install|wrought iron)/.test(text)) return TRADES.fencing;
  if (/(flooring|hardwood|carpet install|tile contractor|laminate|lvp)/.test(text)) return TRADES.flooring;
  if (/(pool service|pool clean|pool repair|swimming pool|spa repair)/.test(text)) return TRADES.pool_service;
  if (/(pest control|exterminat|termite|rodent|mosquito)/.test(text)) return TRADES.pest_control;
  if (/(garage door|overhead door)/.test(text)) return TRADES.garage_door;
  if (/(water damage|fire damage|restoration|mold remediat|flood)/.test(text)) return TRADES.restoration;
  if (/(moving company|movers|relocation|moving service)/.test(text)) return TRADES.moving;
  if (/(junk|haul|dump|debris|cleanout|trash|demo|rubbish)/.test(text)) return TRADES.junk_removal;
  if (/(landscap|lawn|turf|yard|garden|hardscap|paver|irrigat)/.test(text)) return TRADES.landscaping_tree;
  if (/(paint|stucco|drywall|cabinet)/.test(text)) return TRADES.painting;
  if (/(concrete|mason|brick|stone|asphalt|driveway|foundation|paving)/.test(text)) return TRADES.masonry_concrete;
  if (/(clean|pressure wash|power wash|window wash|janitor|maid|carpet clean)/.test(text)) return TRADES.cleaning;
  if (/(handyman|home repair|odd job)/.test(text)) return TRADES.handyman;
  if (/(general contract|remodel|construct|builder|renovat|carpenter|adu|framing)/.test(text)) return TRADES.general_contractor;

  // Dynamic fallback using Google's actual primaryTypeDisplayName instead of mislabeling as Construction!
  if (primaryType && String(primaryType).trim()) {
    return buildDynamicTrade(primaryType);
  }

  return buildDynamicTrade('');
}

module.exports = {
  TRADES,
  classifyTrade,
  buildDynamicTrade
};
