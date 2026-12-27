-- Run after fresh-install.sql. Safe to rerun; category names and descriptions are synchronized.
BEGIN;

-- Replace the legal name with the exact registered business name.
INSERT INTO public.company_profiles
    (is_singleton, legal_name, business_name, invoice_prefix, receipt_width_mm, currency_code)
VALUES
    (TRUE, 'Vennila Electricals and Rewing Works',
     'Vennila Electricals and Rewing Works', 'INV', 80, 'INR')
ON CONFLICT (is_singleton) DO NOTHING;

INSERT INTO public.categories (code, name, description, is_active)
VALUES
    ('LIGHTING', 'Lighting Products',
     'LED bulbs, tube lights, panel lights, street lights, flood lights and decorative lighting',
     TRUE),
    ('WIRES-CABLES', 'Wires & Cables',
     'House wires, flexible wires, power cables, control cables and industrial cables',
     TRUE),
    ('SWITCHES', 'Electrical Switches',
     'One-way switches, two-way switches, modular switches, bell push switches, intermediate switches, DP switches, fan regulators and dimmer switches',
     TRUE),
    ('SOCKETS', 'Electrical Sockets',
     '2-pin sockets, 3-pin sockets, 5-pin sockets, 6A sockets, 16A sockets, 20A sockets, USB sockets, universal sockets, industrial sockets, weatherproof sockets and shuttered sockets',
     TRUE),
    ('PLUGS', 'Electrical Plugs',
     '2-pin plugs, 3-pin plugs, 6A plugs, 16A plugs, industrial plugs and plug tops',
     TRUE),
    ('MCB-MCCB', 'MCB, MCCB & Protection',
     'MCB, MCCB, RCCB, ELCB, RCBO, circuit breakers and electrical protection devices',
     TRUE),
    ('DISTRIBUTION', 'Distribution Boards & Panels',
     'Distribution boards, SPN boxes, TPN boxes, electrical panels and panel accessories',
     TRUE),
    ('FANS', 'Fans & Ventilation',
     'Ceiling fans, exhaust fans, table fans, wall fans and ventilation equipment',
     TRUE),
    ('CAPACITORS', 'Capacitors',
     'Electrical capacitors, power capacitors, fan capacitors and general-purpose capacitors',
     TRUE),
    ('HOLDERS', 'Lamp Holders & Accessories',
     'Bulb holders, batten holders, pendant holders and lamp holder accessories',
     TRUE),
    ('ELECTRICAL-ACCESSORIES', 'Electrical Accessories',
     'Electrical connectors, terminals, adaptors, cable accessories and installation accessories',
     TRUE),
    ('CONDUITS', 'Conduits & Cable Management',
     'PVC conduits, flexible conduits, casing capping, cable trays and trunking systems',
     TRUE),
    ('EARTHING', 'Earthing & Lightning Protection',
     'Earthing electrodes, earth wires, lightning arresters and earthing accessories',
     TRUE),
    ('TRANSFORMERS', 'Transformers',
     'Electrical transformers, control transformers and transformer accessories',
     TRUE),
    ('RELAYS', 'Relays & Contactors',
     'Electrical relays, magnetic contactors, overload relays and control devices',
     TRUE),
    ('METERS', 'Electrical Measuring Instruments',
     'Energy meters, voltmeters, ammeters, multimeters and electrical measuring devices',
     TRUE),
    ('STABILIZERS', 'Voltage Stabilizers',
     'Automatic voltage stabilizers, servo stabilizers and voltage protection equipment',
     TRUE),
    ('INVERTERS', 'Inverters & UPS',
     'Home inverters, online UPS, offline UPS and inverter accessories',
     TRUE),
    ('BATTERIES', 'Batteries',
     'Inverter batteries, automotive batteries and rechargeable electrical batteries',
     TRUE),
    ('SOLAR', 'Solar Products',
     'Solar panels, solar inverters, solar controllers and solar electrical accessories',
     TRUE),
    ('BELLS', 'Bells & Buzzers',
     'Electric bells, doorbells, buzzers and electronic alert devices',
     TRUE),
    ('EXTENSION', 'Extension Boards & Power Strips',
     'Extension boards, multi-plug adapters, power strips and electrical extension accessories',
     TRUE),
    ('ELECTRIC-MOTORS', 'Electric Motors',
     'Single-phase motors, three-phase motors, induction motors and electric motor assemblies',
     TRUE),
    ('MOTOR-SPARES', 'Motor Spare Parts',
     'Motor spare parts, rotor components, stator components and replacement parts',
     TRUE),
    ('COPPER-WINDING', 'Copper Winding Wire',
     'Enamelled copper wires and copper winding materials for motor rewinding',
     TRUE),
    ('ALUMINIUM-WINDING', 'Aluminium Winding Wire',
     'Enamelled aluminium wires and aluminium winding materials for motor rewinding',
     TRUE),
    ('INSULATION', 'Insulation Materials',
     'Insulation paper, electrical sleeves, insulation sheets, slot insulation and insulating materials',
     TRUE),
    ('MOTOR-BEARINGS', 'Motor Bearings',
     'Ball bearings, roller bearings and motor shaft bearings',
     TRUE),
    ('MOTOR-CAPACITORS', 'Motor Capacitors',
     'Motor starting capacitors, running capacitors and dual-purpose motor capacitors',
     TRUE),
    ('MOTOR-FANS', 'Motor Cooling Fans',
     'Motor cooling fans, external cooling fans and fan covers',
     TRUE),
    ('MOTOR-SHAFTS', 'Motor Shafts',
     'Motor shafts, rotor shafts and replacement shaft components',
     TRUE),
    ('MOTOR-SEALS', 'Oil Seals & Mechanical Seals',
     'Oil seals, mechanical seals and motor sealing components',
     TRUE),
    ('VARNISH', 'Insulation Varnish & Chemicals',
     'Electrical insulating varnish, motor dipping varnish and rewinding chemicals',
     TRUE),
    ('REWINDING-TOOLS', 'Rewinding Tools',
     'Motor rewinding tools, winding accessories and workshop equipment',
     TRUE),
    ('MOTOR-PUMPS', 'Motor Pumps',
     'Electric motor pump assemblies and motor-driven pumping equipment',
     TRUE),
    ('MOTOR-ACCESSORIES', 'Motor Accessories',
     'Motor terminal boxes, cooling covers, fan guards and motor mounting accessories',
     TRUE),
    ('WATER-PUMPS', 'Water Pumps',
     'Domestic, agricultural and industrial water pumps',
     TRUE),
    ('SUBMERSIBLE', 'Submersible Pumps',
     'Submersible water pumps, borewell submersible pump assemblies and accessories',
     TRUE),
    ('MONOBLOCK', 'Monoblock Pumps',
     'Single-phase and three-phase monoblock water pumps',
     TRUE),
    ('BOREWELL', 'Borewell Pumps',
     'Borewell submersible pumps and borewell pumping systems',
     TRUE),
    ('SEWAGE-PUMPS', 'Sewage Pumps',
     'Sewage, drainage and wastewater pumping equipment',
     TRUE),
    ('PRESSURE-PUMPS', 'Pressure Booster Pumps',
     'Pressure booster pumps, domestic pressure pumps and water pressure systems',
     TRUE),
    ('PUMP-SPARES', 'Pump Spare Parts',
     'Pump impellers, diffusers, mechanical seals, pump shafts and replacement parts',
     TRUE),
    ('PVC-PIPES', 'PVC Pipes',
     'PVC water pipes, agricultural pipes and general-purpose PVC piping systems',
     TRUE),
    ('CPVC-PIPES', 'CPVC Pipes',
     'CPVC hot and cold water pipes and plumbing systems',
     TRUE),
    ('UPVC-PIPES', 'UPVC Pipes',
     'UPVC plumbing pipes, pressure pipes and drainage pipes',
     TRUE),
    ('HDPE-PIPES', 'HDPE Pipes',
     'High-density polyethylene pipes for water supply and industrial applications',
     TRUE),
    ('PPR-PIPES', 'PPR Pipes',
     'Polypropylene random copolymer pipes and hot and cold water plumbing systems',
     TRUE),
    ('PIPE-FITTINGS', 'Pipe Fittings',
     'Elbows, tees, sockets, reducers, unions, couplings and plumbing fittings',
     TRUE),
    ('VALVES', 'Valves',
     'Ball valves, gate valves, check valves, foot valves and water control valves',
     TRUE),
    ('TAPS', 'Taps & Faucets',
     'Water taps, bib cocks, pillar cocks, faucets and plumbing taps',
     TRUE),
    ('BATHROOM', 'Bathroom Accessories',
     'Shower accessories, bathroom fittings and general bathroom plumbing accessories',
     TRUE),
    ('TANKS', 'Water Storage Tanks',
     'Plastic water tanks, overhead water tanks and water storage accessories',
     TRUE),
    ('PLUMBING-TOOLS', 'Plumbing Tools',
     'Pipe cutters, pipe wrenches, plumbing installation and maintenance tools',
     TRUE),
    ('ADHESIVES', 'Pipe Adhesives & Solvents',
     'PVC solvent cement, CPVC adhesive, pipe jointing compounds and plumbing sealants',
     TRUE),
    ('TAPES', 'Tapes & Insulation Tapes',
     'PVC insulation tape, electrical insulation tape, self-amalgamating tape, cotton insulation tape, fiberglass tape, aluminium foil tape, duct tape, double-sided tape, masking tape, Teflon tape, PTFE thread seal tape, harness tape, cloth insulation tape, Kapton tape and warning tape',
     TRUE)
ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    is_active = EXCLUDED.is_active,
    updated_at = CURRENT_TIMESTAMP,
    version = categories.version + 1
WHERE categories.name IS DISTINCT FROM EXCLUDED.name
   OR categories.description IS DISTINCT FROM EXCLUDED.description
   OR categories.is_active IS DISTINCT FROM EXCLUDED.is_active;

WITH seed(category_code, name, description) AS (
    VALUES

    -- 1. LIGHTING
    ('LIGHTING', 'LED Bulbs', 'LED lamps and bulbs'),
    ('LIGHTING', 'LED Tube Lights', 'LED tube lights'),
    ('LIGHTING', 'LED Batten Lights', 'LED batten lighting'),
    ('LIGHTING', 'LED Panel Lights', 'LED panel lights'),
    ('LIGHTING', 'LED Downlights', 'Recessed LED downlights'),
    ('LIGHTING', 'LED Spot Lights', 'LED spot lighting'),
    ('LIGHTING', 'LED Strip Lights', 'LED strip lighting'),
    ('LIGHTING', 'LED Street Lights', 'Outdoor LED street lights'),
    ('LIGHTING', 'LED Flood Lights', 'LED flood lighting'),
    ('LIGHTING', 'LED High Bay Lights', 'Industrial high bay lights'),
    ('LIGHTING', 'Decorative Lights', 'Decorative lighting products'),
    ('LIGHTING', 'Emergency Lights', 'Rechargeable emergency lights'),
    ('LIGHTING', 'Night Lamps', 'Night lamps'),
    ('LIGHTING', 'CFL Bulbs', 'Compact fluorescent lamps'),
    ('LIGHTING', 'Halogen Lamps', 'Halogen lighting products'),
    ('LIGHTING', 'Sodium Vapour Lamps', 'Sodium vapour lamps'),
    ('LIGHTING', 'Metal Halide Lamps', 'Metal halide lamps'),

    -- 2. WIRES-CABLES
    ('WIRES-CABLES', 'House Wires', 'Electrical house wiring wires'),
    ('WIRES-CABLES', 'Flexible Wires', 'Flexible electrical wires'),
    ('WIRES-CABLES', 'Single Core Wires', 'Single core electrical wires'),
    ('WIRES-CABLES', 'Multi Core Cables', 'Multi core electrical cables'),
    ('WIRES-CABLES', 'Submersible Cables', 'Submersible pump cables'),
    ('WIRES-CABLES', 'Flat Cables', 'Flat electrical cables'),
    ('WIRES-CABLES', 'Power Cables', 'Electrical power cables'),
    ('WIRES-CABLES', 'Control Cables', 'Electrical control cables'),
    ('WIRES-CABLES', 'Coaxial Cables', 'Coaxial cables'),
    ('WIRES-CABLES', 'Telephone Cables', 'Telephone cables'),
    ('WIRES-CABLES', 'Networking Cables', 'LAN and networking cables'),
    ('WIRES-CABLES', 'Aluminium Cables', 'Aluminium conductor cables'),
    ('WIRES-CABLES', 'Copper Cables', 'Copper conductor cables'),
    ('WIRES-CABLES', 'Welding Cables', 'Welding machine cables'),
    ('WIRES-CABLES', 'Armoured Cables', 'Armoured electrical cables'),
    ('WIRES-CABLES', 'Unarmoured Cables', 'Unarmoured electrical cables'),

    -- 3. SWITCHES
    ('SWITCHES', 'Modular Switches', 'Modular electrical switches'),
    ('SWITCHES', 'One-Way Switches', 'One-way switches'),
    ('SWITCHES', 'Two-Way Switches', 'Two-way switches'),
    ('SWITCHES', 'Intermediate Switches', 'Intermediate switches'),
    ('SWITCHES', 'Bell Push Switches', 'Bell push switches'),
    ('SWITCHES', 'Double Pole Switches', 'Double pole switches'),
    ('SWITCHES', 'Triple Pole Switches', 'Triple pole switches'),
    ('SWITCHES', 'Four Pole Switches', 'Four pole switches'),
    ('SWITCHES', 'Fan Regulators', 'Fan speed regulators'),
    ('SWITCHES', 'Step Regulators', 'Step-type fan regulators'),
    ('SWITCHES', 'Electronic Regulators', 'Electronic fan regulators'),
    ('SWITCHES', 'Dimmer Switches', 'Light dimmer switches'),
    ('SWITCHES', 'Touch Switches', 'Touch-operated switches'),
    ('SWITCHES', 'Smart Switches', 'Smart electrical switches'),
    ('SWITCHES', 'Indicator Switches', 'Switches with indicators'),
    ('SWITCHES', 'Changeover Switches', 'Manual electrical changeover switches'),

    -- 4. SOCKETS
    ('SOCKETS', '2-Pin Sockets', 'Two-pin electrical sockets'),
    ('SOCKETS', '3-Pin Sockets', 'Three-pin electrical sockets'),
    ('SOCKETS', '5-Pin Sockets', 'Five-pin electrical sockets'),
    ('SOCKETS', '6A Sockets', '6 amp electrical sockets'),
    ('SOCKETS', '10A Sockets', '10 amp electrical sockets'),
    ('SOCKETS', '16A Sockets', '16 amp electrical sockets'),
    ('SOCKETS', '20A Sockets', '20 amp electrical sockets'),
    ('SOCKETS', 'Universal Sockets', 'Universal electrical sockets'),
    ('SOCKETS', 'USB Sockets', 'Sockets with USB charging ports'),
    ('SOCKETS', 'Shuttered Sockets', 'Safety shutter electrical sockets'),
    ('SOCKETS', 'Industrial Sockets', 'Industrial electrical sockets'),
    ('SOCKETS', 'Weatherproof Sockets', 'Weather-resistant sockets'),
    ('SOCKETS', 'Modular Sockets', 'Modular electrical sockets'),
    ('SOCKETS', 'Floor Sockets', 'Floor-mounted electrical sockets'),

    -- 5. PLUGS
    ('PLUGS', '2-Pin Plugs', 'Two-pin electrical plugs'),
    ('PLUGS', '3-Pin Plugs', 'Three-pin electrical plugs'),
    ('PLUGS', '6A Plug Tops', '6 amp plug tops'),
    ('PLUGS', '16A Plug Tops', '16 amp plug tops'),
    ('PLUGS', '20A Plug Tops', '20 amp plug tops'),
    ('PLUGS', 'Universal Plugs', 'Universal electrical plugs'),
    ('PLUGS', 'Industrial Plugs', 'Industrial electrical plugs'),
    ('PLUGS', 'Rubber Plugs', 'Rubber-bodied electrical plugs'),
    ('PLUGS', 'Angled Plugs', 'Angled electrical plugs'),
    ('PLUGS', 'Rewireable Plugs', 'Rewireable electrical plugs'),
    ('PLUGS', 'Travel Adapters', 'Travel electrical adapters'),

    -- 6. MCB-MCCB
    ('MCB-MCCB', 'SP MCB', 'Single pole miniature circuit breakers'),
    ('MCB-MCCB', 'DP MCB', 'Double pole miniature circuit breakers'),
    ('MCB-MCCB', 'TP MCB', 'Triple pole miniature circuit breakers'),
    ('MCB-MCCB', 'TPN MCB', 'Triple pole and neutral MCB'),
    ('MCB-MCCB', 'FP MCB', 'Four pole miniature circuit breakers'),
    ('MCB-MCCB', 'MCCB', 'Moulded case circuit breakers'),
    ('MCB-MCCB', 'RCCB', 'Residual current circuit breakers'),
    ('MCB-MCCB', 'ELCB', 'Earth leakage circuit breakers'),
    ('MCB-MCCB', 'RCBO', 'Residual current circuit breakers with overcurrent protection'),
    ('MCB-MCCB', 'Isolators', 'Electrical isolation switches'),
    ('MCB-MCCB', 'Fuse Units', 'Electrical fuse units'),
    ('MCB-MCCB', 'HRC Fuses', 'High rupturing capacity fuses'),
    ('MCB-MCCB', 'Surge Protection Devices', 'Electrical surge protection devices'),
    ('MCB-MCCB', 'Overload Protection Devices', 'Electrical overload protection devices'),

    -- 7. DISTRIBUTION
    ('DISTRIBUTION', 'SPN Distribution Boards', 'Single phase and neutral distribution boards'),
    ('DISTRIBUTION', 'TPN Distribution Boards', 'Three phase and neutral distribution boards'),
    ('DISTRIBUTION', 'Double Door DB', 'Double door distribution boards'),
    ('DISTRIBUTION', 'Single Door DB', 'Single door distribution boards'),
    ('DISTRIBUTION', 'Concealed DB', 'Concealed distribution boards'),
    ('DISTRIBUTION', 'Surface DB', 'Surface-mounted distribution boards'),
    ('DISTRIBUTION', 'Metal DB', 'Metal distribution boards'),
    ('DISTRIBUTION', 'PVC DB', 'PVC distribution boards'),
    ('DISTRIBUTION', 'Main Distribution Panels', 'Main electrical distribution panels'),
    ('DISTRIBUTION', 'Changeover Panels', 'Electrical changeover panels'),
    ('DISTRIBUTION', 'Busbar Chambers', 'Electrical busbar chambers'),
    ('DISTRIBUTION', 'DB Accessories', 'Distribution board accessories'),

    -- 8. FANS
    ('FANS', 'Ceiling Fans', 'Ceiling-mounted fans'),
    ('FANS', 'BLDC Fans', 'Brushless DC ceiling fans'),
    ('FANS', 'Table Fans', 'Table fans'),
    ('FANS', 'Wall Fans', 'Wall-mounted fans'),
    ('FANS', 'Pedestal Fans', 'Pedestal fans'),
    ('FANS', 'Exhaust Fans', 'Exhaust ventilation fans'),
    ('FANS', 'Industrial Fans', 'Industrial ventilation fans'),
    ('FANS', 'Ventilation Fans', 'General ventilation fans'),
    ('FANS', 'Cabin Fans', 'Cabin ventilation fans'),
    ('FANS', 'Orbit Fans', 'Orbit fans'),
    ('FANS', 'Fan Blades', 'Replacement fan blades'),
    ('FANS', 'Fan Accessories', 'Fan installation and replacement accessories'),

    -- 9. CAPACITORS
    ('CAPACITORS', 'Fan Capacitors', 'Capacitors for electrical fans'),
    ('CAPACITORS', 'Starting Capacitors', 'Electrical motor starting capacitors'),
    ('CAPACITORS', 'Running Capacitors', 'Electrical motor running capacitors'),
    ('CAPACITORS', 'Motor Capacitors', 'General motor capacitors'),
    ('CAPACITORS', 'Power Capacitors', 'Power factor correction capacitors'),
    ('CAPACITORS', 'Electrolytic Capacitors', 'Electrolytic capacitors'),
    ('CAPACITORS', 'Polypropylene Capacitors', 'Polypropylene film capacitors'),
    ('CAPACITORS', 'Capacitor Banks', 'Power capacitor bank assemblies'),
    ('CAPACITORS', 'Capacitor Accessories', 'Capacitor mounting and connection accessories'),

    -- 10. HOLDERS
    ('HOLDERS', 'Batten Holders', 'Batten lamp holders'),
    ('HOLDERS', 'Pendant Holders', 'Pendant lamp holders'),
    ('HOLDERS', 'Angle Holders', 'Angle lamp holders'),
    ('HOLDERS', 'Ceiling Holders', 'Ceiling lamp holders'),
    ('HOLDERS', 'Pin Holders', 'Pin-type lamp holders'),
    ('HOLDERS', 'Screw Holders', 'Screw-type lamp holders'),
    ('HOLDERS', 'Ceramic Holders', 'Ceramic lamp holders'),
    ('HOLDERS', 'LED Holders', 'LED lamp holders'),
    ('HOLDERS', 'Holder Accessories', 'Lamp holder accessories'),

    -- 11. ELECTRICAL-ACCESSORIES
    ('ELECTRICAL-ACCESSORIES', 'Connector Strips', 'Electrical connector strips'),
    ('ELECTRICAL-ACCESSORIES', 'Terminal Blocks', 'Electrical terminal blocks'),
    ('ELECTRICAL-ACCESSORIES', 'Cable Lugs', 'Electrical cable lugs'),
    ('ELECTRICAL-ACCESSORIES', 'Cable Glands', 'Electrical cable glands'),
    ('ELECTRICAL-ACCESSORIES', 'Junction Boxes', 'Electrical junction boxes'),
    ('ELECTRICAL-ACCESSORIES', 'Electrical Connectors', 'Electrical wire connectors'),
    ('ELECTRICAL-ACCESSORIES', 'Wire Clips', 'Electrical wire clips'),
    ('ELECTRICAL-ACCESSORIES', 'Cable Ties', 'Cable fastening ties'),
    ('ELECTRICAL-ACCESSORIES', 'Adaptors', 'Electrical adaptors'),
    ('ELECTRICAL-ACCESSORIES', 'Plug Adaptors', 'Electrical plug adaptors'),
    ('ELECTRICAL-ACCESSORIES', 'Modular Plates', 'Modular switch and socket plates'),
    ('ELECTRICAL-ACCESSORIES', 'Switch Boxes', 'Electrical switch boxes'),
    ('ELECTRICAL-ACCESSORIES', 'Electrical Indicators', 'Electrical indicator lamps'),
    ('ELECTRICAL-ACCESSORIES', 'Connector Accessories', 'Electrical connector accessories'),

    -- 12. CONDUITS
    ('CONDUITS', 'PVC Conduits', 'PVC electrical conduits'),
    ('CONDUITS', 'Flexible Conduits', 'Flexible electrical conduits'),
    ('CONDUITS', 'GI Conduits', 'Galvanised iron conduits'),
    ('CONDUITS', 'PVC Casing', 'PVC electrical casing'),
    ('CONDUITS', 'PVC Capping', 'PVC electrical capping'),
    ('CONDUITS', 'Cable Trays', 'Electrical cable trays'),
    ('CONDUITS', 'Cable Trunking', 'Electrical cable trunking'),
    ('CONDUITS', 'Conduit Bends', 'Electrical conduit bends'),
    ('CONDUITS', 'Conduit Junction Boxes', 'Conduit junction boxes'),
    ('CONDUITS', 'Conduit Accessories', 'Electrical conduit accessories'),

    -- 13. EARTHING
    ('EARTHING', 'GI Earthing Rods', 'Galvanised iron earthing rods'),
    ('EARTHING', 'Copper Earthing Rods', 'Copper earthing rods'),
    ('EARTHING', 'Earthing Plates', 'Electrical earthing plates'),
    ('EARTHING', 'Earth Wires', 'Protective earth wires'),
    ('EARTHING', 'Earth Clamps', 'Earthing clamps'),
    ('EARTHING', 'Earthing Electrodes', 'Electrical earthing electrodes'),
    ('EARTHING', 'Earth Pits', 'Earthing inspection pits'),
    ('EARTHING', 'Lightning Arresters', 'Lightning protection arresters'),
    ('EARTHING', 'Earthing Accessories', 'Earthing installation accessories'),

    -- 14. TRANSFORMERS
    ('TRANSFORMERS', 'Step-Up Transformers', 'Voltage step-up transformers'),
    ('TRANSFORMERS', 'Step-Down Transformers', 'Voltage step-down transformers'),
    ('TRANSFORMERS', 'Control Transformers', 'Electrical control transformers'),
    ('TRANSFORMERS', 'Isolation Transformers', 'Electrical isolation transformers'),
    ('TRANSFORMERS', 'Distribution Transformers', 'Electrical distribution transformers'),
    ('TRANSFORMERS', 'Transformer Accessories', 'Transformer installation accessories'),

    -- 15. RELAYS
    ('RELAYS', 'Magnetic Contactors', 'Magnetic electrical contactors'),
    ('RELAYS', 'Auxiliary Contactors', 'Auxiliary contactors'),
    ('RELAYS', 'Overload Relays', 'Motor overload protection relays'),
    ('RELAYS', 'Timer Relays', 'Electrical timer relays'),
    ('RELAYS', 'Thermal Relays', 'Thermal protection relays'),
    ('RELAYS', 'Control Relays', 'Electrical control relays'),
    ('RELAYS', 'Voltage Relays', 'Voltage monitoring relays'),
    ('RELAYS', 'Current Relays', 'Current monitoring relays'),
    ('RELAYS', 'Phase Failure Relays', 'Phase failure protection relays'),
    ('RELAYS', 'Relay Accessories', 'Relay and contactor accessories'),

    -- 16. METERS
    ('METERS', 'Energy Meters', 'Electrical energy meters'),
    ('METERS', 'Single Phase Meters', 'Single phase electricity meters'),
    ('METERS', 'Three Phase Meters', 'Three phase electricity meters'),
    ('METERS', 'Digital Voltmeters', 'Digital voltage meters'),
    ('METERS', 'Digital Ammeters', 'Digital current meters'),
    ('METERS', 'Analog Voltmeters', 'Analog voltage meters'),
    ('METERS', 'Analog Ammeters', 'Analog current meters'),
    ('METERS', 'Multimeters', 'Electrical multimeters'),
    ('METERS', 'Clamp Meters', 'Clamp-type electrical meters'),
    ('METERS', 'Megger Meters', 'Electrical insulation resistance testers'),
    ('METERS', 'Frequency Meters', 'Electrical frequency meters'),

    -- 17. STABILIZERS
    ('STABILIZERS', 'TV Stabilizers', 'Television voltage stabilizers'),
    ('STABILIZERS', 'Refrigerator Stabilizers', 'Refrigerator voltage stabilizers'),
    ('STABILIZERS', 'AC Stabilizers', 'Air conditioner voltage stabilizers'),
    ('STABILIZERS', 'Mainline Stabilizers', 'Mainline voltage stabilizers'),
    ('STABILIZERS', 'Servo Stabilizers', 'Servo-controlled voltage stabilizers'),
    ('STABILIZERS', 'Industrial Stabilizers', 'Industrial voltage stabilizers'),
    ('STABILIZERS', 'Stabilizer Accessories', 'Voltage stabilizer accessories'),

    -- 18. INVERTERS
    ('INVERTERS', 'Home Inverters', 'Domestic power inverters'),
    ('INVERTERS', 'Pure Sine Wave Inverters', 'Pure sine wave power inverters'),
    ('INVERTERS', 'Modified Sine Wave Inverters', 'Modified sine wave inverters'),
    ('INVERTERS', 'Solar Inverters', 'Solar power inverters'),
    ('INVERTERS', 'Online UPS', 'Online uninterruptible power supplies'),
    ('INVERTERS', 'Offline UPS', 'Offline uninterruptible power supplies'),
    ('INVERTERS', 'Line Interactive UPS', 'Line interactive UPS systems'),
    ('INVERTERS', 'Inverter Accessories', 'Inverter accessories'),
    ('INVERTERS', 'UPS Accessories', 'UPS replacement and installation accessories'),

    -- 19. BATTERIES
    ('BATTERIES', 'Inverter Batteries', 'Batteries for power inverters'),
    ('BATTERIES', 'Tubular Batteries', 'Tubular inverter batteries'),
    ('BATTERIES', 'Flat Plate Batteries', 'Flat plate batteries'),
    ('BATTERIES', 'SMF Batteries', 'Sealed maintenance-free batteries'),
    ('BATTERIES', 'Automotive Batteries', 'Vehicle starting batteries'),
    ('BATTERIES', 'Lithium Batteries', 'Rechargeable lithium batteries'),
    ('BATTERIES', 'Solar Batteries', 'Solar energy storage batteries'),
    ('BATTERIES', 'Battery Accessories', 'Battery cables and accessories'),

    -- 20. SOLAR
    ('SOLAR', 'Solar Panels', 'Solar photovoltaic panels'),
    ('SOLAR', 'Solar Inverters', 'Solar power inverters'),
    ('SOLAR', 'Solar Charge Controllers', 'Solar battery charge controllers'),
    ('SOLAR', 'Solar Street Lights', 'Solar-powered street lights'),
    ('SOLAR', 'Solar Cables', 'Solar electrical cables'),
    ('SOLAR', 'Solar Connectors', 'Solar panel connectors'),
    ('SOLAR', 'Solar Mounting Structures', 'Solar panel mounting structures'),
    ('SOLAR', 'Solar Accessories', 'Solar installation accessories'),

    -- 21. BELLS
    ('BELLS', 'Electric Bells', 'Electric bells'),
    ('BELLS', 'Door Bells', 'Doorbell units'),
    ('BELLS', 'Wireless Door Bells', 'Wireless doorbell systems'),
    ('BELLS', 'Electronic Buzzers', 'Electronic buzzers'),
    ('BELLS', 'Alarm Bells', 'Electrical alarm bells'),
    ('BELLS', 'Bell Switches', 'Doorbell push switches'),
    ('BELLS', 'Bell Accessories', 'Bell installation accessories'),

    -- 22. EXTENSION
    ('EXTENSION', 'Extension Boards', 'Electrical extension boards'),
    ('EXTENSION', 'Multi Plug Boards', 'Multiple socket plug boards'),
    ('EXTENSION', 'Power Strips', 'Electrical power strips'),
    ('EXTENSION', 'Spike Guards', 'Surge-protected power strips'),
    ('EXTENSION', 'USB Extension Boards', 'Extension boards with USB ports'),
    ('EXTENSION', 'Industrial Extension Boards', 'Industrial extension boards'),
    ('EXTENSION', 'Extension Cords', 'Electrical extension cords'),

    -- 23. ELECTRIC-MOTORS
    ('ELECTRIC-MOTORS', 'Single Phase Motors', 'Single phase electric motors'),
    ('ELECTRIC-MOTORS', 'Three Phase Motors', 'Three phase electric motors'),
    ('ELECTRIC-MOTORS', 'Induction Motors', 'AC induction motors'),
    ('ELECTRIC-MOTORS', 'Monoblock Motors', 'Monoblock pump motors'),
    ('ELECTRIC-MOTORS', 'Submersible Motors', 'Submersible pump motors'),
    ('ELECTRIC-MOTORS', 'Openwell Motors', 'Openwell submersible motors'),
    ('ELECTRIC-MOTORS', 'Borewell Motors', 'Borewell pump motors'),
    ('ELECTRIC-MOTORS', 'Capacitor Start Motors', 'Capacitor start electric motors'),
    ('ELECTRIC-MOTORS', 'Capacitor Run Motors', 'Capacitor run electric motors'),
    ('ELECTRIC-MOTORS', 'Industrial Motors', 'Industrial electric motors'),

    -- 24. MOTOR-SPARES
    ('MOTOR-SPARES', 'Rotor Assemblies', 'Motor rotor assemblies'),
    ('MOTOR-SPARES', 'Stator Assemblies', 'Motor stator assemblies'),
    ('MOTOR-SPARES', 'Motor Body', 'Motor body and frame'),
    ('MOTOR-SPARES', 'End Shields', 'Motor end shields and end covers'),
    ('MOTOR-SPARES', 'Terminal Boxes', 'Motor terminal boxes'),
    ('MOTOR-SPARES', 'Terminal Boards', 'Motor terminal boards'),
    ('MOTOR-SPARES', 'Motor Mountings', 'Motor mounting components'),
    ('MOTOR-SPARES', 'Motor Covers', 'Motor protective covers'),
    ('MOTOR-SPARES', 'Cooling Covers', 'Motor cooling fan covers'),
    ('MOTOR-SPARES', 'Fan Guards', 'Motor fan guards'),

    -- 25. COPPER-WINDING
    ('COPPER-WINDING', 'Super Enamelled Copper Wire', 'Super enamelled copper winding wire'),
    ('COPPER-WINDING', 'Polyester Enamelled Copper Wire', 'Polyester enamelled copper wire'),
    ('COPPER-WINDING', 'Heavy Build Copper Wire', 'Heavy build enamelled copper wire'),
    ('COPPER-WINDING', 'Double Coated Copper Wire', 'Double coated copper winding wire'),
    ('COPPER-WINDING', 'Copper Winding Strips', 'Copper winding strips'),
    ('COPPER-WINDING', 'Copper Winding Accessories', 'Copper winding accessories'),

    -- 26. ALUMINIUM-WINDING
    ('ALUMINIUM-WINDING', 'Enamelled Aluminium Wire', 'Enamelled aluminium winding wire'),
    ('ALUMINIUM-WINDING', 'Aluminium Winding Wire', 'Aluminium wire for motor rewinding'),
    ('ALUMINIUM-WINDING', 'Aluminium Winding Strips', 'Aluminium winding strips'),
    ('ALUMINIUM-WINDING', 'Aluminium Winding Accessories', 'Aluminium winding accessories'),

    -- 27. INSULATION
    ('INSULATION', 'Insulation Paper', 'Electrical insulation paper'),
    ('INSULATION', 'Press Paper', 'Electrical press paper'),
    ('INSULATION', 'Fish Paper', 'Fish paper insulation sheets'),
    ('INSULATION', 'Nomex Paper', 'Nomex electrical insulation paper'),
    ('INSULATION', 'Insulation Sleeves', 'Electrical insulation sleeves'),
    ('INSULATION', 'Fiberglass Sleeves', 'Fiberglass insulation sleeves'),
    ('INSULATION', 'PVC Sleeves', 'PVC electrical insulation sleeves'),
    ('INSULATION', 'Slot Insulation Sheets', 'Motor slot insulation sheets'),
    ('INSULATION', 'Insulation Tapes', 'Motor insulation tapes'),
    ('INSULATION', 'Insulation Wedges', 'Motor slot insulation wedges'),
    ('INSULATION', 'DMD Insulation Sheets', 'DMD electrical insulation sheets'),
    ('INSULATION', 'Mylar Sheets', 'Mylar insulation films'),
    ('INSULATION', 'Electrical Insulation Films', 'Electrical insulation films'),

    -- 28. MOTOR-BEARINGS
    ('MOTOR-BEARINGS', 'Deep Groove Ball Bearings', 'Deep groove ball bearings'),
    ('MOTOR-BEARINGS', 'Single Row Bearings', 'Single row bearings'),
    ('MOTOR-BEARINGS', 'Double Row Bearings', 'Double row bearings'),
    ('MOTOR-BEARINGS', 'Roller Bearings', 'Roller bearings'),
    ('MOTOR-BEARINGS', 'Thrust Bearings', 'Thrust bearings'),
    ('MOTOR-BEARINGS', 'Angular Contact Bearings', 'Angular contact bearings'),
    ('MOTOR-BEARINGS', 'Bearing Accessories', 'Bearing accessories'),

    -- 29. MOTOR-CAPACITORS
    ('MOTOR-CAPACITORS', 'Starting Capacitors', 'Motor starting capacitors'),
    ('MOTOR-CAPACITORS', 'Running Capacitors', 'Motor running capacitors'),
    ('MOTOR-CAPACITORS', 'Dual Capacitors', 'Dual motor capacitors'),
    ('MOTOR-CAPACITORS', 'Oil Filled Capacitors', 'Oil-filled motor capacitors'),
    ('MOTOR-CAPACITORS', 'Dry Type Capacitors', 'Dry-type motor capacitors'),
    ('MOTOR-CAPACITORS', 'Motor Capacitor Accessories', 'Motor capacitor accessories'),

    -- 30. MOTOR-FANS
    ('MOTOR-FANS', 'Plastic Cooling Fans', 'Plastic motor cooling fans'),
    ('MOTOR-FANS', 'Aluminium Cooling Fans', 'Aluminium motor cooling fans'),
    ('MOTOR-FANS', 'Metal Cooling Fans', 'Metal motor cooling fans'),
    ('MOTOR-FANS', 'External Cooling Fans', 'External motor cooling fans'),
    ('MOTOR-FANS', 'Fan Covers', 'Motor fan covers'),
    ('MOTOR-FANS', 'Fan Guards', 'Motor fan guards'),

    -- 31. MOTOR-SHAFTS
    ('MOTOR-SHAFTS', 'Motor Shafts', 'Replacement electric motor shafts'),
    ('MOTOR-SHAFTS', 'Rotor Shafts', 'Motor rotor shafts'),
    ('MOTOR-SHAFTS', 'Pump Shafts', 'Water pump shafts'),
    ('MOTOR-SHAFTS', 'Shaft Sleeves', 'Motor and pump shaft sleeves'),
    ('MOTOR-SHAFTS', 'Shaft Accessories', 'Shaft components and accessories'),

    -- 32. MOTOR-SEALS
    ('MOTOR-SEALS', 'Oil Seals', 'Motor oil seals'),
    ('MOTOR-SEALS', 'Mechanical Seals', 'Motor and pump mechanical seals'),
    ('MOTOR-SEALS', 'Water Seals', 'Water pump seals'),
    ('MOTOR-SEALS', 'Rubber Seals', 'Rubber sealing components'),
    ('MOTOR-SEALS', 'O-Rings', 'Rubber O-ring seals'),
    ('MOTOR-SEALS', 'Seal Kits', 'Motor and pump seal kits'),

    -- 33. VARNISH
    ('VARNISH', 'Electrical Insulation Varnish', 'Electrical insulating varnish'),
    ('VARNISH', 'Motor Dipping Varnish', 'Motor winding dipping varnish'),
    ('VARNISH', 'Air Drying Varnish', 'Air drying insulation varnish'),
    ('VARNISH', 'Baking Varnish', 'Baking type insulation varnish'),
    ('VARNISH', 'Epoxy Resin', 'Electrical epoxy resin'),
    ('VARNISH', 'Insulating Compounds', 'Electrical insulating compounds'),
    ('VARNISH', 'Cleaning Chemicals', 'Motor cleaning chemicals'),
    ('VARNISH', 'Motor Cleaning Solutions', 'Motor winding cleaning solutions'),

    -- 34. REWINDING-TOOLS
    ('REWINDING-TOOLS', 'Winding Machines', 'Motor coil winding machines'),
    ('REWINDING-TOOLS', 'Coil Winding Accessories', 'Coil winding accessories'),
    ('REWINDING-TOOLS', 'Winding Mandrels', 'Winding mandrels'),
    ('REWINDING-TOOLS', 'Coil Measuring Tools', 'Coil measurement tools'),
    ('REWINDING-TOOLS', 'Winding Wire Guides', 'Winding wire guides'),
    ('REWINDING-TOOLS', 'Winding Accessories', 'Motor rewinding accessories'),

    -- 35. MOTOR-PUMPS
    ('MOTOR-PUMPS', 'Single Phase Motor Pumps', 'Single phase motor pump assemblies'),
    ('MOTOR-PUMPS', 'Three Phase Motor Pumps', 'Three phase motor pump assemblies'),
    ('MOTOR-PUMPS', 'Monoblock Motor Pumps', 'Monoblock motor pump assemblies'),
    ('MOTOR-PUMPS', 'Agricultural Motor Pumps', 'Agricultural motor pump assemblies'),
    ('MOTOR-PUMPS', 'Industrial Motor Pumps', 'Industrial motor pump assemblies'),

    -- 36. MOTOR-ACCESSORIES
    ('MOTOR-ACCESSORIES', 'Terminal Boxes', 'Motor terminal boxes'),
    ('MOTOR-ACCESSORIES', 'Terminal Blocks', 'Motor terminal blocks'),
    ('MOTOR-ACCESSORIES', 'Motor Connectors', 'Motor electrical connectors'),
    ('MOTOR-ACCESSORIES', 'Motor Cooling Covers', 'Motor cooling covers'),
    ('MOTOR-ACCESSORIES', 'Fan Guards', 'Motor fan guards'),
    ('MOTOR-ACCESSORIES', 'Mounting Accessories', 'Motor mounting accessories'),
    ('MOTOR-ACCESSORIES', 'Motor Feet', 'Motor mounting feet'),
    ('MOTOR-ACCESSORIES', 'Motor Name Plates', 'Motor identification name plates'),

    -- 37. WATER-PUMPS
    ('WATER-PUMPS', 'Domestic Water Pumps', 'Domestic water pumps'),
    ('WATER-PUMPS', 'Agricultural Water Pumps', 'Agricultural water pumps'),
    ('WATER-PUMPS', 'Industrial Water Pumps', 'Industrial water pumps'),
    ('WATER-PUMPS', 'Self Priming Pumps', 'Self-priming water pumps'),
    ('WATER-PUMPS', 'Centrifugal Pumps', 'Centrifugal water pumps'),
    ('WATER-PUMPS', 'Jet Pumps', 'Jet water pumps'),
    ('WATER-PUMPS', 'Shallow Well Pumps', 'Shallow well water pumps'),
    ('WATER-PUMPS', 'Deep Well Pumps', 'Deep well water pumps'),

    -- 38. SUBMERSIBLE
    ('SUBMERSIBLE', 'Domestic Submersible Pumps', 'Domestic submersible pumps'),
    ('SUBMERSIBLE', 'Agricultural Submersible Pumps', 'Agricultural submersible pumps'),
    ('SUBMERSIBLE', 'Openwell Submersible Pumps', 'Openwell submersible pumps'),
    ('SUBMERSIBLE', 'Borewell Submersible Pumps', 'Borewell submersible pumps'),
    ('SUBMERSIBLE', 'Submersible Pump Accessories', 'Submersible pump accessories'),

    -- 39. MONOBLOCK
    ('MONOBLOCK', 'Mini Monoblock Pumps', 'Mini monoblock water pumps'),
    ('MONOBLOCK', 'Domestic Monoblock Pumps', 'Domestic monoblock pumps'),
    ('MONOBLOCK', 'Agricultural Monoblock Pumps', 'Agricultural monoblock pumps'),
    ('MONOBLOCK', 'Self Priming Monoblock Pumps', 'Self-priming monoblock pumps'),
    ('MONOBLOCK', 'High Head Monoblock Pumps', 'High head monoblock pumps'),

    -- 40. BOREWELL
    ('BOREWELL', '3 Inch Borewell Pumps', '3 inch borewell pumps'),
    ('BOREWELL', '4 Inch Borewell Pumps', '4 inch borewell pumps'),
    ('BOREWELL', '6 Inch Borewell Pumps', '6 inch borewell pumps'),
    ('BOREWELL', 'Borewell Pump Motors', 'Borewell pump motors'),
    ('BOREWELL', 'Borewell Pump Accessories', 'Borewell pump accessories'),

    -- 41. SEWAGE-PUMPS
    ('SEWAGE-PUMPS', 'Sewage Submersible Pumps', 'Sewage submersible pumps'),
    ('SEWAGE-PUMPS', 'Drainage Pumps', 'Drainage water pumps'),
    ('SEWAGE-PUMPS', 'Wastewater Pumps', 'Wastewater pumping equipment'),
    ('SEWAGE-PUMPS', 'Dirty Water Pumps', 'Dirty water pumps'),
    ('SEWAGE-PUMPS', 'Slurry Pumps', 'Slurry pumping equipment'),

    -- 42. PRESSURE-PUMPS
    ('PRESSURE-PUMPS', 'Domestic Booster Pumps', 'Domestic water booster pumps'),
    ('PRESSURE-PUMPS', 'Automatic Booster Pumps', 'Automatic pressure booster pumps'),
    ('PRESSURE-PUMPS', 'Pressure Pump Sets', 'Complete pressure pump sets'),
    ('PRESSURE-PUMPS', 'Multistage Booster Pumps', 'Multistage pressure booster pumps'),
    ('PRESSURE-PUMPS', 'Pressure Controllers', 'Water pump pressure controllers'),

    -- 43. PUMP-SPARES
    ('PUMP-SPARES', 'Pump Impellers', 'Water pump impellers'),
    ('PUMP-SPARES', 'Pump Diffusers', 'Water pump diffusers'),
    ('PUMP-SPARES', 'Pump Shafts', 'Water pump shafts'),
    ('PUMP-SPARES', 'Mechanical Seals', 'Water pump mechanical seals'),
    ('PUMP-SPARES', 'Pump Bearings', 'Water pump bearings'),
    ('PUMP-SPARES', 'Pump Casings', 'Water pump casings'),
    ('PUMP-SPARES', 'Pump Bushes', 'Water pump bushes'),
    ('PUMP-SPARES', 'Pump Gaskets', 'Water pump gaskets'),
    ('PUMP-SPARES', 'Pump Accessories', 'Water pump accessories'),

    -- 44. PVC-PIPES
    ('PVC-PIPES', 'PVC Pressure Pipes', 'PVC pressure water pipes'),
    ('PVC-PIPES', 'PVC Agricultural Pipes', 'PVC agricultural pipes'),
    ('PVC-PIPES', 'PVC Drainage Pipes', 'PVC drainage pipes'),
    ('PVC-PIPES', 'PVC Column Pipes', 'PVC column pipes'),
    ('PVC-PIPES', 'PVC Plumbing Pipes', 'PVC plumbing pipes'),

    -- 45. CPVC-PIPES
    ('CPVC-PIPES', 'CPVC Hot Water Pipes', 'CPVC hot water pipes'),
    ('CPVC-PIPES', 'CPVC Cold Water Pipes', 'CPVC cold water pipes'),
    ('CPVC-PIPES', 'CPVC SDR Pipes', 'CPVC SDR plumbing pipes'),
    ('CPVC-PIPES', 'CPVC Pipe Accessories', 'CPVC pipe accessories'),

    -- 46. UPVC-PIPES
    ('UPVC-PIPES', 'UPVC Pressure Pipes', 'UPVC pressure pipes'),
    ('UPVC-PIPES', 'UPVC Plumbing Pipes', 'UPVC plumbing pipes'),
    ('UPVC-PIPES', 'UPVC Drainage Pipes', 'UPVC drainage pipes'),
    ('UPVC-PIPES', 'UPVC Column Pipes', 'UPVC column pipes'),

    -- 47. HDPE-PIPES
    ('HDPE-PIPES', 'HDPE Water Pipes', 'HDPE water supply pipes'),
    ('HDPE-PIPES', 'HDPE Agricultural Pipes', 'HDPE agricultural pipes'),
    ('HDPE-PIPES', 'HDPE Coil Pipes', 'HDPE coiled pipes'),
    ('HDPE-PIPES', 'HDPE Pressure Pipes', 'HDPE pressure pipes'),

    -- 48. PPR-PIPES
    ('PPR-PIPES', 'PPR Hot Water Pipes', 'PPR hot water pipes'),
    ('PPR-PIPES', 'PPR Cold Water Pipes', 'PPR cold water pipes'),
    ('PPR-PIPES', 'PPR Composite Pipes', 'PPR composite pipes'),
    ('PPR-PIPES', 'PPR Pipe Accessories', 'PPR pipe accessories'),

    -- 49. PIPE-FITTINGS
    ('PIPE-FITTINGS', 'Elbows', 'Pipe elbow fittings'),
    ('PIPE-FITTINGS', 'Tees', 'Pipe tee fittings'),
    ('PIPE-FITTINGS', 'Sockets', 'Pipe socket fittings'),
    ('PIPE-FITTINGS', 'Reducers', 'Pipe reducer fittings'),
    ('PIPE-FITTINGS', 'Couplings', 'Pipe couplings'),
    ('PIPE-FITTINGS', 'Unions', 'Pipe union fittings'),
    ('PIPE-FITTINGS', 'End Caps', 'Pipe end caps'),
    ('PIPE-FITTINGS', 'Nipples', 'Pipe nipples'),
    ('PIPE-FITTINGS', 'Flanges', 'Pipe flanges'),
    ('PIPE-FITTINGS', 'Bends', 'Pipe bends'),
    ('PIPE-FITTINGS', 'Bushes', 'Pipe reducing bushes'),
    ('PIPE-FITTINGS', 'Clamps', 'Pipe clamps'),
    ('PIPE-FITTINGS', 'Threaded Fittings', 'Threaded pipe fittings'),
    ('PIPE-FITTINGS', 'Compression Fittings', 'Compression pipe fittings'),

    -- 50. VALVES
    ('VALVES', 'Ball Valves', 'Water ball valves'),
    ('VALVES', 'Gate Valves', 'Water gate valves'),
    ('VALVES', 'Check Valves', 'Water check valves'),
    ('VALVES', 'Foot Valves', 'Pump foot valves'),
    ('VALVES', 'Non Return Valves', 'Non-return water valves'),
    ('VALVES', 'Butterfly Valves', 'Butterfly control valves'),
    ('VALVES', 'Globe Valves', 'Globe control valves'),
    ('VALVES', 'Float Valves', 'Water tank float valves'),
    ('VALVES', 'Air Valves', 'Air release valves'),
    ('VALVES', 'Solenoid Valves', 'Electrically operated solenoid valves'),

    -- 51. TAPS
    ('TAPS', 'Bib Cocks', 'Bib cock water taps'),
    ('TAPS', 'Pillar Cocks', 'Pillar mounted water taps'),
    ('TAPS', 'Sink Cocks', 'Kitchen sink taps'),
    ('TAPS', 'Wall Mixer Taps', 'Wall-mounted mixer taps'),
    ('TAPS', 'Basin Mixers', 'Wash basin mixer taps'),
    ('TAPS', 'Shower Mixers', 'Shower mixer taps'),
    ('TAPS', 'Angle Cocks', 'Angle water cocks'),
    ('TAPS', 'Health Faucets', 'Health faucet spray sets'),
    ('TAPS', 'Long Body Taps', 'Long body water taps'),
    ('TAPS', 'Short Body Taps', 'Short body water taps'),

    -- 52. BATHROOM
    ('BATHROOM', 'Shower Heads', 'Bathroom shower heads'),
    ('BATHROOM', 'Shower Arms', 'Shower arms'),
    ('BATHROOM', 'Health Faucets', 'Bathroom health faucet sets'),
    ('BATHROOM', 'Flexible Hoses', 'Bathroom flexible hoses'),
    ('BATHROOM', 'Floor Drains', 'Bathroom floor drains'),
    ('BATHROOM', 'Waste Couplings', 'Wash basin and sink waste couplings'),
    ('BATHROOM', 'Bottle Traps', 'Wash basin bottle traps'),
    ('BATHROOM', 'Towel Rings', 'Bathroom towel rings'),
    ('BATHROOM', 'Soap Holders', 'Bathroom soap holders'),
    ('BATHROOM', 'Bathroom Accessories', 'Other bathroom plumbing accessories'),

    -- 53. TANKS
    ('TANKS', 'Overhead Water Tanks', 'Overhead water storage tanks'),
    ('TANKS', 'Loft Water Tanks', 'Loft water storage tanks'),
    ('TANKS', 'Triple Layer Tanks', 'Triple layer water tanks'),
    ('TANKS', 'Four Layer Tanks', 'Four layer water tanks'),
    ('TANKS', 'Underground Water Tanks', 'Underground water storage tanks'),
    ('TANKS', 'Water Tank Accessories', 'Water tank fittings and accessories'),
    ('TANKS', 'Tank Float Valves', 'Water tank float valves'),

    -- 54. PLUMBING-TOOLS
    ('PLUMBING-TOOLS', 'Pipe Cutters', 'Plumbing pipe cutters'),
    ('PLUMBING-TOOLS', 'Pipe Wrenches', 'Pipe wrenches'),
    ('PLUMBING-TOOLS', 'Pipe Spanners', 'Pipe spanners'),
    ('PLUMBING-TOOLS', 'Threading Tools', 'Pipe threading tools'),
    ('PLUMBING-TOOLS', 'Pipe Clamps', 'Pipe installation clamps'),
    ('PLUMBING-TOOLS', 'Pipe Installation Tools', 'Plumbing pipe installation tools'),

    -- 55. ADHESIVES
    ('ADHESIVES', 'PVC Solvent Cement', 'PVC pipe solvent cement'),
    ('ADHESIVES', 'CPVC Solvent Cement', 'CPVC pipe solvent cement'),
    ('ADHESIVES', 'UPVC Solvent Cement', 'UPVC pipe solvent cement'),
    ('ADHESIVES', 'Pipe Jointing Compounds', 'Pipe jointing compounds'),
    ('ADHESIVES', 'Thread Sealants', 'Plumbing thread sealants'),
    ('ADHESIVES', 'Plumbing Sealants', 'Plumbing sealing compounds'),

    -- 56. TAPES
    ('TAPES', 'PVC Insulation Tape', 'PVC electrical insulation tape'),
    ('TAPES', 'Electrical Insulation Tape', 'Electrical insulation tape'),
    ('TAPES', 'Cotton Insulation Tape', 'Cotton insulation tape'),
    ('TAPES', 'Self-Amalgamating Tape', 'Self-amalgamating electrical tape'),
    ('TAPES', 'Fiberglass Tape', 'Fiberglass insulation tape'),
    ('TAPES', 'Aluminium Foil Tape', 'Aluminium foil adhesive tape'),
    ('TAPES', 'Duct Tape', 'General purpose duct tape'),
    ('TAPES', 'Double-Sided Tape', 'Double-sided adhesive tape'),
    ('TAPES', 'Masking Tape', 'Masking and painting tape'),
    ('TAPES', 'Teflon Tape', 'Teflon plumbing thread tape'),
    ('TAPES', 'PTFE Thread Seal Tape', 'PTFE pipe thread sealing tape'),
    ('TAPES', 'Harness Tape', 'Electrical wiring harness tape'),
    ('TAPES', 'Cloth Insulation Tape', 'Cloth electrical insulation tape'),
    ('TAPES', 'Kapton Tape', 'Polyimide electrical insulation tape'),
    ('TAPES', 'Warning Tape', 'Electrical and utility warning tape')
)

INSERT INTO public.subcategories
    (category_id, name, description, is_active)
SELECT
    c.id,
    s.name,
    s.description,
    TRUE
FROM seed s
INNER JOIN public.categories c
    ON c.code = s.category_code
WHERE NOT EXISTS (
    SELECT 1
    FROM public.subcategories existing
    WHERE existing.category_id = c.id
      AND LOWER(TRIM(existing.name)) = LOWER(TRIM(s.name))
);

INSERT INTO public.units (name, abbreviation, decimal_places, is_active)
VALUES
    ('Piece', 'PCS', 0, TRUE),
    ('Box', 'BOX', 0, TRUE),
    ('Meter', 'MTR', 2, TRUE),
    ('Feet', 'FT', 2, TRUE),
    ('Kilogram', 'KG', 3, TRUE),
    ('Roll', 'ROLL', 2, TRUE),
    ('Dozen', 'DOZ', 0, TRUE),
    ('Pair', 'PAIR', 0, TRUE),
    ('Set', 'SET', 0, TRUE),
    ('Pack', 'PACK', 0, TRUE),
    ('Packet', 'PKT', 0, TRUE),
    ('Bundle', 'BDL', 0, TRUE),
    ('Carton', 'CTN', 0, TRUE),
    ('Bag', 'BAG', 0, TRUE),
    ('Drum', 'DRUM', 0, TRUE),
    ('Can', 'CAN', 0, TRUE),
    ('Jar', 'JAR', 0, TRUE),
    ('Millimeter', 'MM', 2, TRUE),
    ('Centimeter', 'CM', 2, TRUE),
    ('Inch', 'IN', 2, TRUE),
    ('Kilometer', 'KM', 3, TRUE),
    ('Square Feet', 'SQFT', 2, TRUE),
    ('Square Meter', 'SQM', 2, TRUE),
    ('Gram', 'GM', 3, TRUE),
    ('Milligram', 'MG', 3, TRUE),
    ('Tonne', 'TON', 3, TRUE),
    ('Quintal', 'QTL', 2, TRUE),
    ('Litre', 'LTR', 3, TRUE),
    ('Millilitre', 'ML', 3, TRUE),
    ('Watt', 'W', 2, TRUE),
    ('Kilowatt', 'KW', 2, TRUE),
    ('Volt', 'V', 2, TRUE),
    ('Kilovolt', 'KV', 2, TRUE),
    ('Ampere', 'AMP', 2, TRUE),
    ('Kiloampere', 'KA', 2, TRUE),
    ('Microfarad', 'MFD', 2, TRUE),
    ('Ohm', 'OHM', 2, TRUE),
    ('Kilohm', 'KOHM', 2, TRUE),
    ('Meter per Roll', 'MTR-ROLL', 2, TRUE),
    ('Hour', 'HR', 2, TRUE),
    ('Day', 'DAY', 0, TRUE)
ON CONFLICT DO NOTHING;

INSERT INTO public.brands (name, company_name, contact_number, is_active)
VALUES
    ('Havells', 'Havells India Limited', NULL, TRUE),
    ('Polycab', 'Polycab India Limited', NULL, TRUE),
    ('Finolex Cables', 'Finolex Cables Limited', NULL, TRUE),
    ('RR Kabel', 'RR Kabel Limited', NULL, TRUE),
    ('KEI', 'KEI Industries Limited', NULL, TRUE),
    ('Crompton', 'Crompton Greaves Consumer Electricals Limited', NULL, TRUE),
    ('V-Guard', 'V-Guard Industries Limited', NULL, TRUE),
    ('Bajaj Electricals', 'Bajaj Electricals Limited', NULL, TRUE),
    ('Orient Electric', 'Orient Electric Limited', NULL, TRUE),
    ('Anchor by Panasonic', 'Anchor Electricals Private Limited', NULL, TRUE),
    ('Astral', 'Astral Limited', NULL, TRUE),
    ('Supreme Pipes', 'The Supreme Industries Limited', NULL, TRUE),
    ('Prince Pipes', 'Prince Pipes and Fittings Limited', NULL, TRUE),
    ('Finolex Pipes', 'Finolex Industries Limited', NULL, TRUE),
    ('Ashirvad Pipes', 'Ashirvad Pipes (Aliaxis Group)', NULL, TRUE),
    ('Ajay Pipes', 'Ajay Industrial Corporation Limited', NULL, TRUE),
    ('Kisan Pipes', 'Kisan Mouldings Limited', NULL, TRUE),
    ('Vectus', 'Vectus Industries Limited', NULL, TRUE),
    ('Cera', 'Cera Sanitaryware Limited', NULL, TRUE),
    ('Jaquar', 'Jaquar & Company', NULL, TRUE),
    ('Hindware', 'Somany Home Innovation Limited', NULL, TRUE),
    ('Kerovit', 'Kajaria Ceramics Limited', NULL, TRUE),
    ('Parryware', 'Roca Bathroom Products', NULL, TRUE),
    ('Schneider Electric', 'Schneider Electric India Private Limited', NULL, TRUE),
    ('Legrand', 'Legrand India Private Limited', NULL, TRUE),
    ('Siemens', 'Siemens Limited', NULL, TRUE),
    ('ABB', 'ABB India Limited', NULL, TRUE),
    ('Goldmedal', 'Goldmedal Electricals Private Limited', NULL, TRUE),
    ('GM Modular', 'GM Modular Private Limited', NULL, TRUE),
    ('Wipro', 'Wipro Enterprises Private Limited', NULL, TRUE),
    ('Philips', 'Signify Innovations India Limited', NULL, TRUE),
    ('Usha', 'Usha International Limited', NULL, TRUE),
    ('Panasonic', 'Panasonic Life Solutions India Private Limited', NULL, TRUE),
    ('CRI Pumps', 'CRI Pumps Private Limited', NULL, TRUE),
    ('Suguna Pumps', 'Suguna Pumps and Motors', NULL, TRUE),
    ('Bosch', 'Bosch Limited', NULL, TRUE)
ON CONFLICT (name) DO NOTHING;

-- Product rows use generated VEN codes and zero price/GST values from the supplied seed; replace with real values before production.

WITH seed(category_code, subcategory_name, product_name, unit_code, description) AS (
    VALUES

    -- ========================================================
    -- 1. LIGHTING
    -- ========================================================
    ('LIGHTING','LED Bulbs','LED Bulb 5W','PCS','5W LED bulb'),
    ('LIGHTING','LED Bulbs','LED Bulb 7W','PCS','7W LED bulb'),
    ('LIGHTING','LED Bulbs','LED Bulb 9W','PCS','9W LED bulb'),
    ('LIGHTING','LED Bulbs','LED Bulb 12W','PCS','12W LED bulb'),
    ('LIGHTING','LED Bulbs','LED Bulb 15W','PCS','15W LED bulb'),
    ('LIGHTING','LED Bulbs','LED Bulb 18W','PCS','18W LED bulb'),
    ('LIGHTING','LED Bulbs','LED Bulb 20W','PCS','20W LED bulb'),
    ('LIGHTING','LED Bulbs','LED Bulb 24W','PCS','24W LED bulb'),

    ('LIGHTING','LED Tube Lights','LED Tube Light 10W','PCS','LED tube light'),
    ('LIGHTING','LED Tube Lights','LED Tube Light 18W','PCS','LED tube light'),
    ('LIGHTING','LED Tube Lights','LED Tube Light 20W','PCS','LED tube light'),
    ('LIGHTING','LED Batten Lights','LED Batten 10W','PCS','LED batten light'),
    ('LIGHTING','LED Batten Lights','LED Batten 20W','PCS','LED batten light'),
    ('LIGHTING','LED Batten Lights','LED Batten 40W','PCS','LED batten light'),

    ('LIGHTING','LED Panel Lights','LED Panel Light 6W','PCS','LED panel light'),
    ('LIGHTING','LED Panel Lights','LED Panel Light 12W','PCS','LED panel light'),
    ('LIGHTING','LED Panel Lights','LED Panel Light 18W','PCS','LED panel light'),
    ('LIGHTING','LED Panel Lights','LED Panel Light 24W','PCS','LED panel light'),

    ('LIGHTING','LED Downlights','LED Downlight 6W','PCS','LED downlight'),
    ('LIGHTING','LED Downlights','LED Downlight 12W','PCS','LED downlight'),
    ('LIGHTING','LED Downlights','LED Downlight 18W','PCS','LED downlight'),

    ('LIGHTING','LED Spot Lights','LED Spot Light 3W','PCS','LED spotlight'),
    ('LIGHTING','LED Spot Lights','LED Spot Light 5W','PCS','LED spotlight'),
    ('LIGHTING','LED Strip Lights','LED Strip Light 5 Meter','ROLL','LED strip roll'),
    ('LIGHTING','LED Street Lights','LED Street Light 30W','PCS','LED street light'),
    ('LIGHTING','LED Street Lights','LED Street Light 50W','PCS','LED street light'),
    ('LIGHTING','LED Street Lights','LED Street Light 100W','PCS','LED street light'),
    ('LIGHTING','LED Flood Lights','LED Flood Light 50W','PCS','LED flood light'),
    ('LIGHTING','LED Flood Lights','LED Flood Light 100W','PCS','LED flood light'),
    ('LIGHTING','LED Flood Lights','LED Flood Light 200W','PCS','LED flood light'),
    ('LIGHTING','LED High Bay Lights','LED High Bay Light 100W','PCS','LED high bay light'),
    ('LIGHTING','LED High Bay Lights','LED High Bay Light 150W','PCS','LED high bay light'),
    ('LIGHTING','Decorative Lights','Decorative LED Light','PCS','Decorative lighting'),
    ('LIGHTING','Emergency Lights','Rechargeable Emergency Light','PCS','Emergency light'),
    ('LIGHTING','Night Lamps','LED Night Lamp','PCS','Night lamp'),

    -- ========================================================
    -- 2. WIRES AND CABLES
    -- ========================================================
    ('WIRES-CABLES','House Wires','House Wire 0.75 SQMM','MTR','Copper house wire'),
    ('WIRES-CABLES','House Wires','House Wire 1 SQMM','MTR','Copper house wire'),
    ('WIRES-CABLES','House Wires','House Wire 1.5 SQMM','MTR','Copper house wire'),
    ('WIRES-CABLES','House Wires','House Wire 2.5 SQMM','MTR','Copper house wire'),
    ('WIRES-CABLES','House Wires','House Wire 4 SQMM','MTR','Copper house wire'),
    ('WIRES-CABLES','House Wires','House Wire 6 SQMM','MTR','Copper house wire'),
    ('WIRES-CABLES','House Wires','House Wire 10 SQMM','MTR','Copper house wire'),
    ('WIRES-CABLES','House Wires','House Wire 16 SQMM','MTR','Copper house wire'),

    ('WIRES-CABLES','Flexible Wires','Flexible Wire 0.75 SQMM','MTR','Flexible electrical wire'),
    ('WIRES-CABLES','Flexible Wires','Flexible Wire 1 SQMM','MTR','Flexible electrical wire'),
    ('WIRES-CABLES','Flexible Wires','Flexible Wire 1.5 SQMM','MTR','Flexible electrical wire'),
    ('WIRES-CABLES','Flexible Wires','Flexible Wire 2.5 SQMM','MTR','Flexible electrical wire'),

    ('WIRES-CABLES','Multi Core Cables','2 Core Cable 1 SQMM','MTR','Two core cable'),
    ('WIRES-CABLES','Multi Core Cables','2 Core Cable 1.5 SQMM','MTR','Two core cable'),
    ('WIRES-CABLES','Multi Core Cables','2 Core Cable 2.5 SQMM','MTR','Two core cable'),
    ('WIRES-CABLES','Multi Core Cables','3 Core Cable 1.5 SQMM','MTR','Three core cable'),
    ('WIRES-CABLES','Multi Core Cables','3 Core Cable 2.5 SQMM','MTR','Three core cable'),
    ('WIRES-CABLES','Multi Core Cables','4 Core Cable 2.5 SQMM','MTR','Four core cable'),

    ('WIRES-CABLES','Submersible Cables','Submersible Cable 1.5 SQMM','MTR','Submersible cable'),
    ('WIRES-CABLES','Submersible Cables','Submersible Cable 2.5 SQMM','MTR','Submersible cable'),
    ('WIRES-CABLES','Submersible Cables','Submersible Cable 4 SQMM','MTR','Submersible cable'),
    ('WIRES-CABLES','Flat Cables','Flat Cable 2 Core','MTR','Flat electrical cable'),
    ('WIRES-CABLES','Flat Cables','Flat Cable 3 Core','MTR','Flat electrical cable'),
    ('WIRES-CABLES','Power Cables','Power Cable 4 SQMM','MTR','Power cable'),
    ('WIRES-CABLES','Power Cables','Power Cable 6 SQMM','MTR','Power cable'),
    ('WIRES-CABLES','Power Cables','Power Cable 10 SQMM','MTR','Power cable'),
    ('WIRES-CABLES','Control Cables','Control Cable 4 Core','MTR','Control cable'),
    ('WIRES-CABLES','Coaxial Cables','RG6 Coaxial Cable','MTR','Coaxial cable'),
    ('WIRES-CABLES','Telephone Cables','Telephone Cable 2 Pair','MTR','Telephone cable'),
    ('WIRES-CABLES','Networking Cables','CAT6 LAN Cable','MTR','CAT6 networking cable'),
    ('WIRES-CABLES','Aluminium Cables','Aluminium Cable 10 SQMM','MTR','Aluminium cable'),
    ('WIRES-CABLES','Aluminium Cables','Aluminium Cable 16 SQMM','MTR','Aluminium cable'),
    ('WIRES-CABLES','Welding Cables','Welding Cable 16 SQMM','MTR','Welding cable'),
    ('WIRES-CABLES','Welding Cables','Welding Cable 25 SQMM','MTR','Welding cable'),

    -- ========================================================
    -- 3. SWITCHES
    -- ========================================================
    ('SWITCHES','Modular Switches','6A 1-Way Modular Switch','PCS','Modular switch'),
    ('SWITCHES','Modular Switches','6A 2-Way Modular Switch','PCS','Modular switch'),
    ('SWITCHES','Modular Switches','16A Modular Switch','PCS','Modular switch'),
    ('SWITCHES','Modular Switches','20A Modular Switch','PCS','Modular switch'),
    ('SWITCHES','One-Way Switches','6A One-Way Switch','PCS','One way switch'),
    ('SWITCHES','Two-Way Switches','6A Two-Way Switch','PCS','Two way switch'),
    ('SWITCHES','Intermediate Switches','Intermediate Switch','PCS','Intermediate switch'),
    ('SWITCHES','Bell Push Switches','Bell Push Switch','PCS','Bell push switch'),
    ('SWITCHES','Double Pole Switches','32A DP Switch','PCS','Double pole switch'),
    ('SWITCHES','Double Pole Switches','40A DP Switch','PCS','Double pole switch'),
    ('SWITCHES','Triple Pole Switches','32A TP Switch','PCS','Triple pole switch'),
    ('SWITCHES','Four Pole Switches','63A FP Switch','PCS','Four pole switch'),
    ('SWITCHES','Fan Regulators','Fan Regulator 5 Step','PCS','Fan regulator'),
    ('SWITCHES','Fan Regulators','Electronic Fan Regulator','PCS','Electronic fan regulator'),
    ('SWITCHES','Step Regulators','Step Fan Regulator','PCS','Step regulator'),
    ('SWITCHES','Electronic Regulators','Electronic Fan Regulator','PCS','Electronic regulator'),
    ('SWITCHES','Dimmer Switches','LED Dimmer Switch','PCS','Dimmer switch'),
    ('SWITCHES','Touch Switches','Touch Switch 1 Module','PCS','Touch switch'),
    ('SWITCHES','Smart Switches','WiFi Smart Switch','PCS','Smart switch'),
    ('SWITCHES','Indicator Switches','Indicator Switch','PCS','Indicator switch'),
    ('SWITCHES','Changeover Switches','32A Changeover Switch','PCS','Changeover switch'),

    -- ========================================================
    -- 4. SOCKETS
    -- ========================================================
    ('SOCKETS','2-Pin Sockets','2 Pin Socket','PCS','Two pin socket'),
    ('SOCKETS','3-Pin Sockets','3 Pin Socket','PCS','Three pin socket'),
    ('SOCKETS','5-Pin Sockets','5 Pin Socket','PCS','Five pin socket'),
    ('SOCKETS','6A Sockets','6A Socket','PCS','6 amp socket'),
    ('SOCKETS','10A Sockets','10A Socket','PCS','10 amp socket'),
    ('SOCKETS','16A Sockets','16A Socket','PCS','16 amp socket'),
    ('SOCKETS','20A Sockets','20A Socket','PCS','20 amp socket'),
    ('SOCKETS','Universal Sockets','Universal Socket','PCS','Universal socket'),
    ('SOCKETS','USB Sockets','USB Charging Socket','PCS','USB socket'),
    ('SOCKETS','Shuttered Sockets','Shuttered Socket','PCS','Shuttered socket'),
    ('SOCKETS','Industrial Sockets','Industrial Socket 16A','PCS','Industrial socket'),
    ('SOCKETS','Weatherproof Sockets','Weatherproof Socket','PCS','Weatherproof socket'),
    ('SOCKETS','Modular Sockets','6A Modular Socket','PCS','Modular socket'),
    ('SOCKETS','Modular Sockets','16A Modular Socket','PCS','Modular socket'),

    -- ========================================================
    -- 5. PLUGS
    -- ========================================================
    ('PLUGS','2-Pin Plugs','2 Pin Plug Top','PCS','Two pin plug'),
    ('PLUGS','3-Pin Plugs','3 Pin Plug Top','PCS','Three pin plug'),
    ('PLUGS','6A Plug Tops','6A Plug Top','PCS','6 amp plug top'),
    ('PLUGS','16A Plug Tops','16A Plug Top','PCS','16 amp plug top'),
    ('PLUGS','20A Plug Tops','20A Plug Top','PCS','20 amp plug top'),
    ('PLUGS','Universal Plugs','Universal Plug Top','PCS','Universal plug'),
    ('PLUGS','Industrial Plugs','Industrial Plug 16A','PCS','Industrial plug'),
    ('PLUGS','Rubber Plugs','Rubber Plug Top','PCS','Rubber plug'),
    ('PLUGS','Angled Plugs','Angled Plug Top','PCS','Angled plug'),
    ('PLUGS','Rewireable Plugs','Rewireable Plug Top','PCS','Rewireable plug'),
    ('PLUGS','Travel Adapters','Universal Travel Adapter','PCS','Travel adapter'),

    -- ========================================================
    -- 6. MCB MCCB AND PROTECTION
    -- ========================================================
    ('MCB-MCCB','SP MCB','6A SP MCB','PCS','Single pole MCB'),
    ('MCB-MCCB','SP MCB','10A SP MCB','PCS','Single pole MCB'),
    ('MCB-MCCB','SP MCB','16A SP MCB','PCS','Single pole MCB'),
    ('MCB-MCCB','SP MCB','20A SP MCB','PCS','Single pole MCB'),
    ('MCB-MCCB','SP MCB','32A SP MCB','PCS','Single pole MCB'),
    ('MCB-MCCB','SP MCB','40A SP MCB','PCS','Single pole MCB'),
    ('MCB-MCCB','SP MCB','63A SP MCB','PCS','Single pole MCB'),
    ('MCB-MCCB','DP MCB','16A DP MCB','PCS','Double pole MCB'),
    ('MCB-MCCB','DP MCB','32A DP MCB','PCS','Double pole MCB'),
    ('MCB-MCCB','DP MCB','40A DP MCB','PCS','Double pole MCB'),
    ('MCB-MCCB','TP MCB','32A TP MCB','PCS','Triple pole MCB'),
    ('MCB-MCCB','TP MCB','63A TP MCB','PCS','Triple pole MCB'),
    ('MCB-MCCB','TPN MCB','63A TPN MCB','PCS','TPN MCB'),
    ('MCB-MCCB','MCCB','100A MCCB','PCS','Moulded case circuit breaker'),
    ('MCB-MCCB','MCCB','160A MCCB','PCS','Moulded case circuit breaker'),
    ('MCB-MCCB','MCCB','250A MCCB','PCS','Moulded case circuit breaker'),
    ('MCB-MCCB','RCCB','25A RCCB','PCS','Residual current circuit breaker'),
    ('MCB-MCCB','RCCB','40A RCCB','PCS','Residual current circuit breaker'),
    ('MCB-MCCB','RCCB','63A RCCB','PCS','Residual current circuit breaker'),
    ('MCB-MCCB','ELCB','40A ELCB','PCS','Earth leakage circuit breaker'),
    ('MCB-MCCB','RCBO','16A RCBO','PCS','Residual current breaker with overcurrent'),
    ('MCB-MCCB','Isolators','32A Isolator','PCS','Electrical isolator'),
    ('MCB-MCCB','Isolators','63A Isolator','PCS','Electrical isolator'),
    ('MCB-MCCB','HRC Fuses','HRC Fuse 32A','PCS','HRC fuse'),
    ('MCB-MCCB','Surge Protection Devices','Single Phase SPD','PCS','Surge protection device'),
    ('MCB-MCCB','Surge Protection Devices','Three Phase SPD','PCS','Surge protection device'),

    -- ========================================================
    -- 7. DISTRIBUTION BOARDS
    -- ========================================================
    ('DISTRIBUTION','SPN Distribution Boards','4 Way SPN DB','PCS','SPN distribution board'),
    ('DISTRIBUTION','SPN Distribution Boards','6 Way SPN DB','PCS','SPN distribution board'),
    ('DISTRIBUTION','SPN Distribution Boards','8 Way SPN DB','PCS','SPN distribution board'),
    ('DISTRIBUTION','SPN Distribution Boards','12 Way SPN DB','PCS','SPN distribution board'),
    ('DISTRIBUTION','TPN Distribution Boards','4 Way TPN DB','PCS','TPN distribution board'),
    ('DISTRIBUTION','TPN Distribution Boards','8 Way TPN DB','PCS','TPN distribution board'),
    ('DISTRIBUTION','Double Door DB','Double Door Distribution Board','PCS','Double door DB'),
    ('DISTRIBUTION','Single Door DB','Single Door Distribution Board','PCS','Single door DB'),
    ('DISTRIBUTION','Concealed DB','Concealed Distribution Board','PCS','Concealed DB'),
    ('DISTRIBUTION','Surface DB','Surface Mount Distribution Board','PCS','Surface DB'),
    ('DISTRIBUTION','Metal DB','Metal Distribution Board','PCS','Metal DB'),
    ('DISTRIBUTION','PVC DB','PVC Distribution Board','PCS','PVC DB'),
    ('DISTRIBUTION','Busbar Chambers','Busbar Chamber','PCS','Busbar chamber'),

    -- ========================================================
    -- 8. FANS
    -- ========================================================
    ('FANS','Ceiling Fans','Ceiling Fan 600MM','PCS','Ceiling fan'),
    ('FANS','Ceiling Fans','Ceiling Fan 900MM','PCS','Ceiling fan'),
    ('FANS','Ceiling Fans','Ceiling Fan 1200MM','PCS','Ceiling fan'),
    ('FANS','BLDC Fans','BLDC Ceiling Fan 1200MM','PCS','BLDC ceiling fan'),
    ('FANS','Table Fans','Table Fan','PCS','Table fan'),
    ('FANS','Wall Fans','Wall Fan','PCS','Wall fan'),
    ('FANS','Pedestal Fans','Pedestal Fan','PCS','Pedestal fan'),
    ('FANS','Exhaust Fans','Exhaust Fan 150MM','PCS','Exhaust fan'),
    ('FANS','Exhaust Fans','Exhaust Fan 200MM','PCS','Exhaust fan'),
    ('FANS','Exhaust Fans','Exhaust Fan 250MM','PCS','Exhaust fan'),
    ('FANS','Industrial Fans','Industrial Fan','PCS','Industrial fan'),
    ('FANS','Ventilation Fans','Ventilation Fan','PCS','Ventilation fan'),
    ('FANS','Fan Blades','Ceiling Fan Blade','PCS','Fan blade'),

    -- ========================================================
    -- 9. CAPACITORS
    -- ========================================================
    ('CAPACITORS','Fan Capacitors','Fan Capacitor 1.5 MFD','PCS','Fan capacitor'),
    ('CAPACITORS','Fan Capacitors','Fan Capacitor 2 MFD','PCS','Fan capacitor'),
    ('CAPACITORS','Fan Capacitors','Fan Capacitor 2.5 MFD','PCS','Fan capacitor'),
    ('CAPACITORS','Fan Capacitors','Fan Capacitor 3 MFD','PCS','Fan capacitor'),
    ('CAPACITORS','Fan Capacitors','Fan Capacitor 3.5 MFD','PCS','Fan capacitor'),
    ('CAPACITORS','Fan Capacitors','Fan Capacitor 4 MFD','PCS','Fan capacitor'),
    ('CAPACITORS','Fan Capacitors','Fan Capacitor 5 MFD','PCS','Fan capacitor'),
    ('CAPACITORS','Fan Capacitors','Fan Capacitor 6 MFD','PCS','Fan capacitor'),
    ('CAPACITORS','Starting Capacitors','Starting Capacitor 36 MFD','PCS','Motor starting capacitor'),
    ('CAPACITORS','Starting Capacitors','Starting Capacitor 50 MFD','PCS','Motor starting capacitor'),
    ('CAPACITORS','Starting Capacitors','Starting Capacitor 72 MFD','PCS','Motor starting capacitor'),
    ('CAPACITORS','Starting Capacitors','Starting Capacitor 100 MFD','PCS','Motor starting capacitor'),
    ('CAPACITORS','Running Capacitors','Running Capacitor 2 MFD','PCS','Motor running capacitor'),
    ('CAPACITORS','Running Capacitors','Running Capacitor 3 MFD','PCS','Motor running capacitor'),
    ('CAPACITORS','Running Capacitors','Running Capacitor 4 MFD','PCS','Motor running capacitor'),
    ('CAPACITORS','Running Capacitors','Running Capacitor 5 MFD','PCS','Motor running capacitor'),

    -- ========================================================
    -- 10. HOLDERS
    -- ========================================================
    ('HOLDERS','Batten Holders','B22 Batten Holder','PCS','B22 lamp holder'),
    ('HOLDERS','Pendant Holders','B22 Pendant Holder','PCS','Pendant lamp holder'),
    ('HOLDERS','Angle Holders','B22 Angle Holder','PCS','Angle lamp holder'),
    ('HOLDERS','Ceiling Holders','B22 Ceiling Holder','PCS','Ceiling holder'),
    ('HOLDERS','Screw Holders','E27 Screw Holder','PCS','E27 lamp holder'),
    ('HOLDERS','Screw Holders','E14 Screw Holder','PCS','E14 lamp holder'),
    ('HOLDERS','Ceramic Holders','Ceramic Lamp Holder','PCS','Ceramic holder'),
    ('HOLDERS','Pin Holders','Pin Type Holder','PCS','Pin holder'),

    -- ========================================================
    -- 11. ELECTRICAL ACCESSORIES
    -- ========================================================
    ('ELECTRICAL-ACCESSORIES','Connector Strips','Connector Strip 12 Way','PCS','Connector strip'),
    ('ELECTRICAL-ACCESSORIES','Terminal Blocks','Terminal Block 2 Way','PCS','Terminal block'),
    ('ELECTRICAL-ACCESSORIES','Terminal Blocks','Terminal Block 4 Way','PCS','Terminal block'),
    ('ELECTRICAL-ACCESSORIES','Cable Lugs','Copper Cable Lug 6 SQMM','PCS','Copper cable lug'),
    ('ELECTRICAL-ACCESSORIES','Cable Lugs','Copper Cable Lug 10 SQMM','PCS','Copper cable lug'),
    ('ELECTRICAL-ACCESSORIES','Cable Lugs','Copper Cable Lug 16 SQMM','PCS','Copper cable lug'),
    ('ELECTRICAL-ACCESSORIES','Cable Lugs','Aluminium Cable Lug 16 SQMM','PCS','Aluminium cable lug'),
    ('ELECTRICAL-ACCESSORIES','Cable Glands','PVC Cable Gland 20MM','PCS','Cable gland'),
    ('ELECTRICAL-ACCESSORIES','Cable Glands','PVC Cable Gland 25MM','PCS','Cable gland'),
    ('ELECTRICAL-ACCESSORIES','Junction Boxes','PVC Junction Box','PCS','Junction box'),
    ('ELECTRICAL-ACCESSORIES','Junction Boxes','Metal Junction Box','PCS','Junction box'),
    ('ELECTRICAL-ACCESSORIES','Wire Clips','Wire Clip 6MM','PACK','Wire clip'),
    ('ELECTRICAL-ACCESSORIES','Cable Ties','Cable Tie 100MM','PACK','Cable tie'),
    ('ELECTRICAL-ACCESSORIES','Cable Ties','Cable Tie 200MM','PACK','Cable tie'),
    ('ELECTRICAL-ACCESSORIES','Cable Ties','Cable Tie 300MM','PACK','Cable tie'),
    ('ELECTRICAL-ACCESSORIES','Modular Plates','1 Module Modular Plate','PCS','Modular plate'),
    ('ELECTRICAL-ACCESSORIES','Modular Plates','2 Module Modular Plate','PCS','Modular plate'),
    ('ELECTRICAL-ACCESSORIES','Modular Plates','4 Module Modular Plate','PCS','Modular plate'),
    ('ELECTRICAL-ACCESSORIES','Modular Plates','6 Module Modular Plate','PCS','Modular plate'),
    ('ELECTRICAL-ACCESSORIES','Switch Boxes','Concealed Switch Box','PCS','Switch box'),
    ('ELECTRICAL-ACCESSORIES','Switch Boxes','Surface Switch Box','PCS','Switch box'),
    ('ELECTRICAL-ACCESSORIES','Adaptors','Electrical Plug Adaptor','PCS','Electrical adaptor'),

    -- ========================================================
    -- 12. CONDUITS
    -- ========================================================
    ('CONDUITS','PVC Conduits','PVC Conduit 20MM','PCS','PVC conduit pipe'),
    ('CONDUITS','PVC Conduits','PVC Conduit 25MM','PCS','PVC conduit pipe'),
    ('CONDUITS','PVC Conduits','PVC Conduit 32MM','PCS','PVC conduit pipe'),
    ('CONDUITS','Flexible Conduits','Flexible Conduit 20MM','MTR','Flexible conduit'),
    ('CONDUITS','Flexible Conduits','Flexible Conduit 25MM','MTR','Flexible conduit'),
    ('CONDUITS','GI Conduits','GI Conduit 20MM','PCS','GI conduit'),
    ('CONDUITS','PVC Casing','PVC Casing 20MM','PCS','PVC casing'),
    ('CONDUITS','PVC Capping','PVC Capping 20MM','PCS','PVC capping'),
    ('CONDUITS','Cable Trays','Perforated Cable Tray','PCS','Cable tray'),
    ('CONDUITS','Cable Trunking','PVC Cable Trunking','PCS','Cable trunking'),
    ('CONDUITS','Conduit Bends','PVC Conduit Bend 20MM','PCS','Conduit bend'),
    ('CONDUITS','Conduit Junction Boxes','PVC Conduit Junction Box','PCS','Conduit junction box'),

    -- ========================================================
    -- 13. EARTHING
    -- ========================================================
    ('EARTHING','GI Earthing Rods','GI Earthing Rod','PCS','GI earthing rod'),
    ('EARTHING','Copper Earthing Rods','Copper Earthing Rod','PCS','Copper earthing rod'),
    ('EARTHING','Earthing Plates','Copper Earthing Plate','PCS','Copper earth plate'),
    ('EARTHING','Earthing Plates','GI Earthing Plate','PCS','GI earth plate'),
    ('EARTHING','Earth Wires','Earth Wire 2.5 SQMM','MTR','Earth wire'),
    ('EARTHING','Earth Wires','Earth Wire 4 SQMM','MTR','Earth wire'),
    ('EARTHING','Earth Wires','Earth Wire 6 SQMM','MTR','Earth wire'),
    ('EARTHING','Earth Clamps','Earthing Clamp','PCS','Earth clamp'),
    ('EARTHING','Earthing Electrodes','Earthing Electrode','PCS','Earthing electrode'),
    ('EARTHING','Earth Pits','Earth Pit Chamber','PCS','Earth pit chamber'),
    ('EARTHING','Lightning Arresters','Lightning Arrester','PCS','Lightning protection'),

    -- ========================================================
    -- 14. TRANSFORMERS
    -- ========================================================
    ('TRANSFORMERS','Step-Up Transformers','Step Up Transformer 1 KVA','PCS','Step up transformer'),
    ('TRANSFORMERS','Step-Up Transformers','Step Up Transformer 2 KVA','PCS','Step up transformer'),
    ('TRANSFORMERS','Step-Down Transformers','Step Down Transformer 1 KVA','PCS','Step down transformer'),
    ('TRANSFORMERS','Step-Down Transformers','Step Down Transformer 2 KVA','PCS','Step down transformer'),
    ('TRANSFORMERS','Control Transformers','Control Transformer 1 KVA','PCS','Control transformer'),
    ('TRANSFORMERS','Isolation Transformers','Isolation Transformer 1 KVA','PCS','Isolation transformer'),

    -- ========================================================
    -- 15. RELAYS AND CONTACTORS
    -- ========================================================
    ('RELAYS','Magnetic Contactors','Contactor 9A','PCS','Magnetic contactor'),
    ('RELAYS','Magnetic Contactors','Contactor 12A','PCS','Magnetic contactor'),
    ('RELAYS','Magnetic Contactors','Contactor 18A','PCS','Magnetic contactor'),
    ('RELAYS','Magnetic Contactors','Contactor 25A','PCS','Magnetic contactor'),
    ('RELAYS','Magnetic Contactors','Contactor 32A','PCS','Magnetic contactor'),
    ('RELAYS','Auxiliary Contactors','Auxiliary Contactor','PCS','Auxiliary contactor'),
    ('RELAYS','Overload Relays','Overload Relay 1-1.6A','PCS','Thermal overload relay'),
    ('RELAYS','Overload Relays','Overload Relay 4-6A','PCS','Thermal overload relay'),
    ('RELAYS','Overload Relays','Overload Relay 9-13A','PCS','Thermal overload relay'),
    ('RELAYS','Timer Relays','Timer Relay','PCS','Timer relay'),
    ('RELAYS','Control Relays','Control Relay','PCS','Control relay'),
    ('RELAYS','Voltage Relays','Voltage Protection Relay','PCS','Voltage relay'),
    ('RELAYS','Phase Failure Relays','Phase Failure Relay','PCS','Phase failure relay'),

    -- ========================================================
    -- 16. METERS
    -- ========================================================
    ('METERS','Energy Meters','Single Phase Energy Meter','PCS','Single phase energy meter'),
    ('METERS','Energy Meters','Three Phase Energy Meter','PCS','Three phase energy meter'),
    ('METERS','Digital Voltmeters','Digital Voltmeter','PCS','Digital voltmeter'),
    ('METERS','Digital Ammeters','Digital Ammeter','PCS','Digital ammeter'),
    ('METERS','Analog Voltmeters','Analog Voltmeter','PCS','Analog voltmeter'),
    ('METERS','Analog Ammeters','Analog Ammeter','PCS','Analog ammeter'),
    ('METERS','Multimeters','Digital Multimeter','PCS','Digital multimeter'),
    ('METERS','Clamp Meters','Digital Clamp Meter','PCS','Clamp meter'),
    ('METERS','Megger Meters','Insulation Resistance Tester','PCS','Megger meter'),
    ('METERS','Frequency Meters','Digital Frequency Meter','PCS','Frequency meter'),

    -- ========================================================
    -- 17. STABILIZERS
    -- ========================================================
    ('STABILIZERS','TV Stabilizers','TV Stabilizer','PCS','TV stabilizer'),
    ('STABILIZERS','Refrigerator Stabilizers','Refrigerator Stabilizer','PCS','Refrigerator stabilizer'),
    ('STABILIZERS','AC Stabilizers','AC Stabilizer 1 Ton','PCS','AC stabilizer'),
    ('STABILIZERS','AC Stabilizers','AC Stabilizer 1.5 Ton','PCS','AC stabilizer'),
    ('STABILIZERS','AC Stabilizers','AC Stabilizer 2 Ton','PCS','AC stabilizer'),
    ('STABILIZERS','Mainline Stabilizers','Mainline Stabilizer','PCS','Mainline stabilizer'),
    ('STABILIZERS','Servo Stabilizers','Servo Stabilizer 5 KVA','PCS','Servo stabilizer'),

    -- ========================================================
    -- 18. INVERTERS AND UPS
    -- ========================================================
    ('INVERTERS','Home Inverters','Home Inverter 600VA','PCS','Home inverter'),
    ('INVERTERS','Home Inverters','Home Inverter 800VA','PCS','Home inverter'),
    ('INVERTERS','Home Inverters','Home Inverter 1KVA','PCS','Home inverter'),
    ('INVERTERS','Home Inverters','Home Inverter 1.5KVA','PCS','Home inverter'),
    ('INVERTERS','Home Inverters','Home Inverter 2KVA','PCS','Home inverter'),
    ('INVERTERS','Pure Sine Wave Inverters','Pure Sine Wave Inverter 1KVA','PCS','Pure sine wave inverter'),
    ('INVERTERS','Modified Sine Wave Inverters','Modified Sine Wave Inverter 1KVA','PCS','Modified sine wave inverter'),
    ('INVERTERS','Solar Inverters','Solar Inverter 3KVA','PCS','Solar inverter'),
    ('INVERTERS','Online UPS','Online UPS 1KVA','PCS','Online UPS'),
    ('INVERTERS','Offline UPS','Offline UPS 600VA','PCS','Offline UPS'),
    ('INVERTERS','Line Interactive UPS','Line Interactive UPS 1KVA','PCS','Line interactive UPS'),

    -- ========================================================
    -- 19. BATTERIES
    -- ========================================================
    ('BATTERIES','Inverter Batteries','Inverter Battery 100AH','PCS','Inverter battery'),
    ('BATTERIES','Inverter Batteries','Inverter Battery 120AH','PCS','Inverter battery'),
    ('BATTERIES','Inverter Batteries','Inverter Battery 150AH','PCS','Inverter battery'),
    ('BATTERIES','Tubular Batteries','Tubular Battery 150AH','PCS','Tubular battery'),
    ('BATTERIES','Tubular Batteries','Tubular Battery 180AH','PCS','Tubular battery'),
    ('BATTERIES','Tubular Batteries','Tubular Battery 200AH','PCS','Tubular battery'),
    ('BATTERIES','Flat Plate Batteries','Flat Plate Battery 150AH','PCS','Flat plate battery'),
    ('BATTERIES','SMF Batteries','SMF Battery 12V 7AH','PCS','SMF battery'),
    ('BATTERIES','SMF Batteries','SMF Battery 12V 26AH','PCS','SMF battery'),
    ('BATTERIES','Automotive Batteries','Automotive Battery 35AH','PCS','Automotive battery'),
    ('BATTERIES','Lithium Batteries','Lithium Battery 12V','PCS','Lithium battery'),
    ('BATTERIES','Solar Batteries','Solar Battery 150AH','PCS','Solar battery'),

    -- ========================================================
    -- 20. SOLAR
    -- ========================================================
    ('SOLAR','Solar Panels','Solar Panel 100W','PCS','Solar panel'),
    ('SOLAR','Solar Panels','Solar Panel 150W','PCS','Solar panel'),
    ('SOLAR','Solar Panels','Solar Panel 250W','PCS','Solar panel'),
    ('SOLAR','Solar Panels','Solar Panel 330W','PCS','Solar panel'),
    ('SOLAR','Solar Panels','Solar Panel 400W','PCS','Solar panel'),
    ('SOLAR','Solar Panels','Solar Panel 540W','PCS','Solar panel'),
    ('SOLAR','Solar Inverters','Solar Inverter 3KW','PCS','Solar inverter'),
    ('SOLAR','Solar Charge Controllers','Solar Charge Controller 20A','PCS','Solar charge controller'),
    ('SOLAR','Solar Charge Controllers','Solar Charge Controller 40A','PCS','Solar charge controller'),
    ('SOLAR','Solar Street Lights','Solar Street Light 30W','PCS','Solar street light'),
    ('SOLAR','Solar Street Lights','Solar Street Light 50W','PCS','Solar street light'),
    ('SOLAR','Solar Cables','Solar Cable 4 SQMM','MTR','Solar cable'),
    ('SOLAR','Solar Cables','Solar Cable 6 SQMM','MTR','Solar cable'),
    ('SOLAR','Solar Connectors','MC4 Solar Connector Pair','PAIR','Solar connector'),

    -- ========================================================
    -- 21. BELLS
    -- ========================================================
    ('BELLS','Electric Bells','Electric Bell','PCS','Electric bell'),
    ('BELLS','Door Bells','Wired Door Bell','PCS','Door bell'),
    ('BELLS','Wireless Door Bells','Wireless Door Bell','PCS','Wireless door bell'),
    ('BELLS','Electronic Buzzers','Electronic Buzzer','PCS','Electronic buzzer'),
    ('BELLS','Alarm Bells','Alarm Bell','PCS','Alarm bell'),
    ('BELLS','Bell Switches','Bell Push Switch','PCS','Bell switch'),

    -- ========================================================
    -- 22. EXTENSION BOARDS
    -- ========================================================
    ('EXTENSION','Extension Boards','3 Way Extension Board','PCS','Extension board'),
    ('EXTENSION','Extension Boards','4 Way Extension Board','PCS','Extension board'),
    ('EXTENSION','Extension Boards','6 Way Extension Board','PCS','Extension board'),
    ('EXTENSION','Extension Boards','8 Way Extension Board','PCS','Extension board'),
    ('EXTENSION','Multi Plug Boards','Multi Plug Board','PCS','Multi plug board'),
    ('EXTENSION','Power Strips','Power Strip','PCS','Power strip'),
    ('EXTENSION','Spike Guards','Spike Guard','PCS','Spike guard'),
    ('EXTENSION','USB Extension Boards','USB Extension Board','PCS','USB extension board'),
    ('EXTENSION','Industrial Extension Boards','Industrial Extension Board','PCS','Industrial extension board'),
    ('EXTENSION','Extension Cords','Extension Cord 5M','PCS','Extension cord'),
    ('EXTENSION','Extension Cords','Extension Cord 10M','PCS','Extension cord'),

    -- ========================================================
    -- 23. ELECTRIC MOTORS
    -- ========================================================
    ('ELECTRIC-MOTORS','Single Phase Motors','Single Phase Motor 0.5HP','PCS','Single phase electric motor'),
    ('ELECTRIC-MOTORS','Single Phase Motors','Single Phase Motor 1HP','PCS','Single phase electric motor'),
    ('ELECTRIC-MOTORS','Single Phase Motors','Single Phase Motor 1.5HP','PCS','Single phase electric motor'),
    ('ELECTRIC-MOTORS','Single Phase Motors','Single Phase Motor 2HP','PCS','Single phase electric motor'),
    ('ELECTRIC-MOTORS','Three Phase Motors','Three Phase Motor 3HP','PCS','Three phase electric motor'),
    ('ELECTRIC-MOTORS','Three Phase Motors','Three Phase Motor 5HP','PCS','Three phase electric motor'),
    ('ELECTRIC-MOTORS','Three Phase Motors','Three Phase Motor 7.5HP','PCS','Three phase electric motor'),
    ('ELECTRIC-MOTORS','Three Phase Motors','Three Phase Motor 10HP','PCS','Three phase electric motor'),
    ('ELECTRIC-MOTORS','Induction Motors','Single Phase Induction Motor','PCS','Induction motor'),
    ('ELECTRIC-MOTORS','Induction Motors','Three Phase Induction Motor','PCS','Induction motor'),
    ('ELECTRIC-MOTORS','Openwell Motors','Openwell Motor 1HP','PCS','Openwell motor'),
    ('ELECTRIC-MOTORS','Submersible Motors','Submersible Motor 1HP','PCS','Submersible motor'),
    ('ELECTRIC-MOTORS','Submersible Motors','Submersible Motor 2HP','PCS','Submersible motor'),

    -- ========================================================
    -- 24. MOTOR SPARES
    -- ========================================================
    ('MOTOR-SPARES','Rotor Assemblies','Motor Rotor Assembly','PCS','Motor rotor'),
    ('MOTOR-SPARES','Stator Assemblies','Motor Stator Assembly','PCS','Motor stator'),
    ('MOTOR-SPARES','Motor Body','Motor Body','PCS','Motor body'),
    ('MOTOR-SPARES','End Shields','Motor End Shield','PCS','Motor end shield'),
    ('MOTOR-SPARES','Terminal Boxes','Motor Terminal Box','PCS','Motor terminal box'),
    ('MOTOR-SPARES','Terminal Boards','Motor Terminal Board','PCS','Motor terminal board'),
    ('MOTOR-SPARES','Motor Mountings','Motor Mounting Bracket','PCS','Motor mounting'),
    ('MOTOR-SPARES','Motor Covers','Motor Cover','PCS','Motor cover'),
    ('MOTOR-SPARES','Cooling Covers','Motor Cooling Cover','PCS','Motor cooling cover'),
    ('MOTOR-SPARES','Fan Guards','Motor Fan Guard','PCS','Motor fan guard'),

    -- ========================================================
    -- 25. COPPER WINDING
    -- ========================================================
    ('COPPER-WINDING','Super Enamelled Copper Wire','Copper Winding Wire 20 SWG','KG','Super enamelled copper wire'),
    ('COPPER-WINDING','Super Enamelled Copper Wire','Copper Winding Wire 22 SWG','KG','Super enamelled copper wire'),
    ('COPPER-WINDING','Super Enamelled Copper Wire','Copper Winding Wire 24 SWG','KG','Super enamelled copper wire'),
    ('COPPER-WINDING','Super Enamelled Copper Wire','Copper Winding Wire 26 SWG','KG','Super enamelled copper wire'),
    ('COPPER-WINDING','Super Enamelled Copper Wire','Copper Winding Wire 28 SWG','KG','Super enamelled copper wire'),
    ('COPPER-WINDING','Super Enamelled Copper Wire','Copper Winding Wire 30 SWG','KG','Super enamelled copper wire'),
    ('COPPER-WINDING','Super Enamelled Copper Wire','Copper Winding Wire 32 SWG','KG','Super enamelled copper wire'),
    ('COPPER-WINDING','Super Enamelled Copper Wire','Copper Winding Wire 34 SWG','KG','Super enamelled copper wire'),
    ('COPPER-WINDING','Super Enamelled Copper Wire','Copper Winding Wire 36 SWG','KG','Super enamelled copper wire'),
    ('COPPER-WINDING','Copper Winding Strips','Copper Winding Strip','KG','Copper winding strip'),

    -- ========================================================
    -- 26. ALUMINIUM WINDING
    -- ========================================================
    ('ALUMINIUM-WINDING','Enamelled Aluminium Wire','Aluminium Winding Wire 20 SWG','KG','Enamelled aluminium wire'),
    ('ALUMINIUM-WINDING','Enamelled Aluminium Wire','Aluminium Winding Wire 22 SWG','KG','Enamelled aluminium wire'),
    ('ALUMINIUM-WINDING','Enamelled Aluminium Wire','Aluminium Winding Wire 24 SWG','KG','Enamelled aluminium wire'),
    ('ALUMINIUM-WINDING','Enamelled Aluminium Wire','Aluminium Winding Wire 26 SWG','KG','Enamelled aluminium wire'),
    ('ALUMINIUM-WINDING','Enamelled Aluminium Wire','Aluminium Winding Wire 28 SWG','KG','Enamelled aluminium wire'),
    ('ALUMINIUM-WINDING','Enamelled Aluminium Wire','Aluminium Winding Wire 30 SWG','KG','Enamelled aluminium wire'),
    ('ALUMINIUM-WINDING','Enamelled Aluminium Wire','Aluminium Winding Wire 32 SWG','KG','Enamelled aluminium wire'),
    ('ALUMINIUM-WINDING','Aluminium Winding Strips','Aluminium Winding Strip','KG','Aluminium winding strip'),

    -- ========================================================
    -- 27. INSULATION MATERIALS
    -- ========================================================
    ('INSULATION','Insulation Paper','Electrical Insulation Paper','KG','Electrical insulation paper'),
    ('INSULATION','Press Paper','Press Paper','KG','Motor insulation press paper'),
    ('INSULATION','Fish Paper','Fish Paper','KG','Electrical fish paper'),
    ('INSULATION','Nomex Paper','Nomex Insulation Paper','KG','Nomex insulation paper'),
    ('INSULATION','Insulation Sleeves','Fiberglass Insulation Sleeve','MTR','Fiberglass sleeve'),
    ('INSULATION','Insulation Sleeves','PVC Insulation Sleeve','MTR','PVC sleeve'),
    ('INSULATION','Slot Insulation Sheets','Motor Slot Insulation Sheet','PCS','Slot insulation sheet'),
    ('INSULATION','Insulation Wedges','Motor Insulation Wedge','PCS','Motor insulation wedge'),
    ('INSULATION','DMD Insulation Sheets','DMD Insulation Sheet','KG','DMD insulation'),
    ('INSULATION','Mylar Sheets','Mylar Insulation Sheet','KG','Mylar insulation'),
    ('INSULATION','Electrical Insulation Films','Electrical Insulation Film','KG','Insulation film'),

    -- ========================================================
    -- 28. MOTOR BEARINGS
    -- ========================================================
    ('MOTOR-BEARINGS','Deep Groove Ball Bearings','Bearing 6201','PCS','Deep groove ball bearing'),
    ('MOTOR-BEARINGS','Deep Groove Ball Bearings','Bearing 6202','PCS','Deep groove ball bearing'),
    ('MOTOR-BEARINGS','Deep Groove Ball Bearings','Bearing 6203','PCS','Deep groove ball bearing'),
    ('MOTOR-BEARINGS','Deep Groove Ball Bearings','Bearing 6204','PCS','Deep groove ball bearing'),
    ('MOTOR-BEARINGS','Deep Groove Ball Bearings','Bearing 6205','PCS','Deep groove ball bearing'),
    ('MOTOR-BEARINGS','Deep Groove Ball Bearings','Bearing 6206','PCS','Deep groove ball bearing'),
    ('MOTOR-BEARINGS','Deep Groove Ball Bearings','Bearing 6207','PCS','Deep groove ball bearing'),
    ('MOTOR-BEARINGS','Deep Groove Ball Bearings','Bearing 6208','PCS','Deep groove ball bearing'),
    ('MOTOR-BEARINGS','Single Row Bearings','Bearing 6304','PCS','Single row bearing'),
    ('MOTOR-BEARINGS','Single Row Bearings','Bearing 6305','PCS','Single row bearing'),
    ('MOTOR-BEARINGS','Single Row Bearings','Bearing 6306','PCS','Single row bearing'),
    ('MOTOR-BEARINGS','Thrust Bearings','Thrust Bearing','PCS','Thrust bearing'),

    -- ========================================================
    -- 29. MOTOR CAPACITORS
    -- ========================================================
    ('MOTOR-CAPACITORS','Starting Capacitors','Motor Starting Capacitor 36 MFD','PCS','Motor starting capacitor'),
    ('MOTOR-CAPACITORS','Starting Capacitors','Motor Starting Capacitor 50 MFD','PCS','Motor starting capacitor'),
    ('MOTOR-CAPACITORS','Starting Capacitors','Motor Starting Capacitor 72 MFD','PCS','Motor starting capacitor'),
    ('MOTOR-CAPACITORS','Starting Capacitors','Motor Starting Capacitor 100 MFD','PCS','Motor starting capacitor'),
    ('MOTOR-CAPACITORS','Running Capacitors','Motor Running Capacitor 2 MFD','PCS','Motor running capacitor'),
    ('MOTOR-CAPACITORS','Running Capacitors','Motor Running Capacitor 3 MFD','PCS','Motor running capacitor'),
    ('MOTOR-CAPACITORS','Running Capacitors','Motor Running Capacitor 4 MFD','PCS','Motor running capacitor'),
    ('MOTOR-CAPACITORS','Running Capacitors','Motor Running Capacitor 5 MFD','PCS','Motor running capacitor'),
    ('MOTOR-CAPACITORS','Dual Capacitors','Dual Motor Capacitor','PCS','Dual capacitor'),

    -- ========================================================
    -- 30. MOTOR FANS
    -- ========================================================
    ('MOTOR-FANS','Plastic Cooling Fans','Plastic Motor Cooling Fan 80MM','PCS','Plastic cooling fan'),
    ('MOTOR-FANS','Plastic Cooling Fans','Plastic Motor Cooling Fan 90MM','PCS','Plastic cooling fan'),
    ('MOTOR-FANS','Plastic Cooling Fans','Plastic Motor Cooling Fan 100MM','PCS','Plastic cooling fan'),
    ('MOTOR-FANS','Aluminium Cooling Fans','Aluminium Motor Cooling Fan','PCS','Aluminium cooling fan'),
    ('MOTOR-FANS','Metal Cooling Fans','Metal Motor Cooling Fan','PCS','Metal cooling fan'),
    ('MOTOR-FANS','Fan Covers','Motor Fan Cover','PCS','Motor fan cover'),
    ('MOTOR-FANS','Fan Guards','Motor Fan Guard','PCS','Motor fan guard'),

    -- ========================================================
    -- 31. MOTOR SHAFTS
    -- ========================================================
    ('MOTOR-SHAFTS','Motor Shafts','Single Phase Motor Shaft','PCS','Motor shaft'),
    ('MOTOR-SHAFTS','Motor Shafts','Three Phase Motor Shaft','PCS','Motor shaft'),
    ('MOTOR-SHAFTS','Rotor Shafts','Motor Rotor Shaft','PCS','Rotor shaft'),
    ('MOTOR-SHAFTS','Pump Shafts','Water Pump Shaft','PCS','Pump shaft'),
    ('MOTOR-SHAFTS','Shaft Sleeves','Motor Shaft Sleeve','PCS','Shaft sleeve'),

    -- ========================================================
    -- 32. MOTOR SEALS
    -- ========================================================
    ('MOTOR-SEALS','Oil Seals','Oil Seal 10MM','PCS','Oil seal'),
    ('MOTOR-SEALS','Oil Seals','Oil Seal 12MM','PCS','Oil seal'),
    ('MOTOR-SEALS','Oil Seals','Oil Seal 15MM','PCS','Oil seal'),
    ('MOTOR-SEALS','Oil Seals','Oil Seal 20MM','PCS','Oil seal'),
    ('MOTOR-SEALS','Oil Seals','Oil Seal 25MM','PCS','Oil seal'),
    ('MOTOR-SEALS','Mechanical Seals','Mechanical Seal','PCS','Mechanical seal'),
    ('MOTOR-SEALS','Water Seals','Water Seal','PCS','Water seal'),
    ('MOTOR-SEALS','Rubber Seals','Rubber Seal','PCS','Rubber seal'),
    ('MOTOR-SEALS','O-Rings','O Ring','PCS','O ring'),

    -- ========================================================
    -- 33. VARNISH
    -- ========================================================
    ('VARNISH','Electrical Insulation Varnish','Electrical Insulation Varnish 1L','LTR','Insulation varnish'),
    ('VARNISH','Motor Dipping Varnish','Motor Dipping Varnish 1L','LTR','Motor dipping varnish'),
    ('VARNISH','Air Drying Varnish','Air Drying Varnish 1L','LTR','Air drying varnish'),
    ('VARNISH','Baking Varnish','Baking Varnish 1L','LTR','Baking varnish'),
    ('VARNISH','Epoxy Resin','Epoxy Resin 1KG','KG','Epoxy resin'),
    ('VARNISH','Insulating Compounds','Insulating Compound 1KG','KG','Insulating compound'),
    ('VARNISH','Cleaning Chemicals','Motor Cleaning Chemical 1L','LTR','Motor cleaning chemical'),

    -- ========================================================
    -- 34. REWINDING TOOLS
    -- ========================================================
    ('REWINDING-TOOLS','Winding Machines','Manual Coil Winding Machine','PCS','Manual winding machine'),
    ('REWINDING-TOOLS','Winding Machines','Electric Coil Winding Machine','PCS','Electric winding machine'),
    ('REWINDING-TOOLS','Coil Winding Accessories','Coil Winding Accessory Set','SET','Winding accessories'),
    ('REWINDING-TOOLS','Winding Mandrels','Motor Winding Mandrel','PCS','Winding mandrel'),
    ('REWINDING-TOOLS','Coil Measuring Tools','Coil Measuring Tool','PCS','Coil measuring tool'),
    ('REWINDING-TOOLS','Winding Wire Guides','Winding Wire Guide','PCS','Wire guide'),

    -- ========================================================
    -- 35. MOTOR PUMPS
    -- ========================================================
    ('MOTOR-PUMPS','Single Phase Motor Pumps','Single Phase Motor Pump 0.5HP','PCS','Single phase motor pump'),
    ('MOTOR-PUMPS','Single Phase Motor Pumps','Single Phase Motor Pump 1HP','PCS','Single phase motor pump'),
    ('MOTOR-PUMPS','Single Phase Motor Pumps','Single Phase Motor Pump 1.5HP','PCS','Single phase motor pump'),
    ('MOTOR-PUMPS','Single Phase Motor Pumps','Single Phase Motor Pump 2HP','PCS','Single phase motor pump'),
    ('MOTOR-PUMPS','Three Phase Motor Pumps','Three Phase Motor Pump 3HP','PCS','Three phase motor pump'),
    ('MOTOR-PUMPS','Three Phase Motor Pumps','Three Phase Motor Pump 5HP','PCS','Three phase motor pump'),

    -- ========================================================
    -- 36. MOTOR ACCESSORIES
    -- ========================================================
    ('MOTOR-ACCESSORIES','Terminal Boxes','Motor Terminal Box','PCS','Motor terminal box'),
    ('MOTOR-ACCESSORIES','Terminal Blocks','Motor Terminal Block','PCS','Motor terminal block'),
    ('MOTOR-ACCESSORIES','Motor Connectors','Motor Connector','PCS','Motor connector'),
    ('MOTOR-ACCESSORIES','Motor Cooling Covers','Motor Cooling Cover','PCS','Motor cooling cover'),
    ('MOTOR-ACCESSORIES','Fan Guards','Motor Fan Guard','PCS','Motor fan guard'),
    ('MOTOR-ACCESSORIES','Mounting Accessories','Motor Mounting Accessory','PCS','Motor mounting accessory'),
    ('MOTOR-ACCESSORIES','Motor Feet','Motor Foot','PCS','Motor foot'),
    ('MOTOR-ACCESSORIES','Motor Name Plates','Motor Name Plate','PCS','Motor name plate'),

    -- ========================================================
    -- 37. WATER PUMPS
    -- ========================================================
    ('WATER-PUMPS','Domestic Water Pumps','Domestic Water Pump 0.5HP','PCS','Domestic water pump'),
    ('WATER-PUMPS','Domestic Water Pumps','Domestic Water Pump 1HP','PCS','Domestic water pump'),
    ('WATER-PUMPS','Domestic Water Pumps','Domestic Water Pump 1.5HP','PCS','Domestic water pump'),
    ('WATER-PUMPS','Domestic Water Pumps','Domestic Water Pump 2HP','PCS','Domestic water pump'),
    ('WATER-PUMPS','Agricultural Water Pumps','Agricultural Water Pump 3HP','PCS','Agricultural water pump'),
    ('WATER-PUMPS','Industrial Water Pumps','Industrial Water Pump 5HP','PCS','Industrial water pump'),
    ('WATER-PUMPS','Self Priming Pumps','Self Priming Pump 1HP','PCS','Self priming pump'),
    ('WATER-PUMPS','Centrifugal Pumps','Centrifugal Pump 1HP','PCS','Centrifugal pump'),
    ('WATER-PUMPS','Jet Pumps','Jet Pump 1HP','PCS','Jet pump'),

    -- ========================================================
    -- 38. SUBMERSIBLE PUMPS
    -- ========================================================
    ('SUBMERSIBLE','Domestic Submersible Pumps','Domestic Submersible Pump 0.5HP','PCS','Submersible pump'),
    ('SUBMERSIBLE','Domestic Submersible Pumps','Domestic Submersible Pump 1HP','PCS','Submersible pump'),
    ('SUBMERSIBLE','Agricultural Submersible Pumps','Agricultural Submersible Pump 2HP','PCS','Submersible pump'),
    ('SUBMERSIBLE','Agricultural Submersible Pumps','Agricultural Submersible Pump 3HP','PCS','Submersible pump'),
    ('SUBMERSIBLE','Openwell Submersible Pumps','Openwell Submersible Pump 1HP','PCS','Openwell pump'),
    ('SUBMERSIBLE','Borewell Submersible Pumps','Borewell Submersible Pump 1HP','PCS','Borewell pump'),
    ('SUBMERSIBLE','Borewell Submersible Pumps','Borewell Submersible Pump 2HP','PCS','Borewell pump'),
    ('SUBMERSIBLE','Borewell Submersible Pumps','Borewell Submersible Pump 3HP','PCS','Borewell pump'),

    -- ========================================================
    -- 39. MONOBLOCK PUMPS
    -- ========================================================
    ('MONOBLOCK','Mini Monoblock Pumps','Mini Monoblock Pump 0.5HP','PCS','Mini monoblock pump'),
    ('MONOBLOCK','Domestic Monoblock Pumps','Domestic Monoblock Pump 1HP','PCS','Domestic monoblock pump'),
    ('MONOBLOCK','Domestic Monoblock Pumps','Domestic Monoblock Pump 1.5HP','PCS','Domestic monoblock pump'),
    ('MONOBLOCK','Agricultural Monoblock Pumps','Agricultural Monoblock Pump 2HP','PCS','Agricultural monoblock pump'),
    ('MONOBLOCK','High Head Monoblock Pumps','High Head Monoblock Pump 1HP','PCS','High head monoblock pump'),

    -- ========================================================
    -- 40. BOREWELL PUMPS
    -- ========================================================
    ('BOREWELL','3 Inch Borewell Pumps','3 Inch Borewell Pump','PCS','3 inch borewell pump'),
    ('BOREWELL','4 Inch Borewell Pumps','4 Inch Borewell Pump','PCS','4 inch borewell pump'),
    ('BOREWELL','6 Inch Borewell Pumps','6 Inch Borewell Pump','PCS','6 inch borewell pump'),
    ('BOREWELL','Borewell Pump Motors','Borewell Pump Motor 1HP','PCS','Borewell motor'),
    ('BOREWELL','Borewell Pump Motors','Borewell Pump Motor 2HP','PCS','Borewell motor'),
    ('BOREWELL','Borewell Pump Motors','Borewell Pump Motor 3HP','PCS','Borewell motor'),

    -- ========================================================
    -- 41. SEWAGE PUMPS
    -- ========================================================
    ('SEWAGE-PUMPS','Sewage Submersible Pumps','Sewage Submersible Pump 1HP','PCS','Sewage pump'),
    ('SEWAGE-PUMPS','Drainage Pumps','Drainage Pump 0.5HP','PCS','Drainage pump'),
    ('SEWAGE-PUMPS','Wastewater Pumps','Wastewater Pump 1HP','PCS','Wastewater pump'),
    ('SEWAGE-PUMPS','Dirty Water Pumps','Dirty Water Pump 1HP','PCS','Dirty water pump'),
    ('SEWAGE-PUMPS','Slurry Pumps','Slurry Pump 1HP','PCS','Slurry pump'),

    -- ========================================================
    -- 42. PRESSURE PUMPS
    -- ========================================================
    ('PRESSURE-PUMPS','Domestic Booster Pumps','Domestic Booster Pump 0.5HP','PCS','Booster pump'),
    ('PRESSURE-PUMPS','Domestic Booster Pumps','Domestic Booster Pump 1HP','PCS','Booster pump'),
    ('PRESSURE-PUMPS','Automatic Booster Pumps','Automatic Booster Pump 1HP','PCS','Automatic booster pump'),
    ('PRESSURE-PUMPS','Pressure Pump Sets','Pressure Pump Set 1HP','PCS','Pressure pump set'),
    ('PRESSURE-PUMPS','Multistage Booster Pumps','Multistage Booster Pump 1HP','PCS','Multistage booster pump'),
    ('PRESSURE-PUMPS','Pressure Controllers','Automatic Pressure Controller','PCS','Pressure controller'),

    -- ========================================================
    -- 43. PUMP SPARES
    -- ========================================================
    ('PUMP-SPARES','Pump Impellers','Water Pump Impeller','PCS','Pump impeller'),
    ('PUMP-SPARES','Pump Diffusers','Pump Diffuser','PCS','Pump diffuser'),
    ('PUMP-SPARES','Pump Shafts','Pump Shaft','PCS','Pump shaft'),
    ('PUMP-SPARES','Mechanical Seals','Pump Mechanical Seal','PCS','Pump mechanical seal'),
    ('PUMP-SPARES','Pump Bearings','Pump Bearing','PCS','Pump bearing'),
    ('PUMP-SPARES','Pump Casings','Pump Casing','PCS','Pump casing'),
    ('PUMP-SPARES','Pump Bushes','Pump Bush','PCS','Pump bush'),
    ('PUMP-SPARES','Pump Gaskets','Pump Gasket','PCS','Pump gasket'),
    ('PUMP-SPARES','Pump Accessories','Pump Accessory','PCS','Pump accessory'),

    -- ========================================================
    -- 44. PVC PIPES
    -- ========================================================
    ('PVC-PIPES','PVC Pressure Pipes','PVC Pressure Pipe 1/2 Inch','PCS','PVC pressure pipe'),
    ('PVC-PIPES','PVC Pressure Pipes','PVC Pressure Pipe 3/4 Inch','PCS','PVC pressure pipe'),
    ('PVC-PIPES','PVC Pressure Pipes','PVC Pressure Pipe 1 Inch','PCS','PVC pressure pipe'),
    ('PVC-PIPES','PVC Pressure Pipes','PVC Pressure Pipe 1.5 Inch','PCS','PVC pressure pipe'),
    ('PVC-PIPES','PVC Pressure Pipes','PVC Pressure Pipe 2 Inch','PCS','PVC pressure pipe'),
    ('PVC-PIPES','PVC Pressure Pipes','PVC Pressure Pipe 3 Inch','PCS','PVC pressure pipe'),
    ('PVC-PIPES','PVC Pressure Pipes','PVC Pressure Pipe 4 Inch','PCS','PVC pressure pipe'),
    ('PVC-PIPES','PVC Agricultural Pipes','PVC Agricultural Pipe 2 Inch','PCS','Agricultural PVC pipe'),
    ('PVC-PIPES','PVC Drainage Pipes','PVC Drainage Pipe 4 Inch','PCS','PVC drainage pipe'),
    ('PVC-PIPES','PVC Column Pipes','PVC Column Pipe 1.5 Inch','PCS','PVC column pipe'),

    -- ========================================================
    -- 45. CPVC PIPES
    -- ========================================================
    ('CPVC-PIPES','CPVC Hot Water Pipes','CPVC Hot Water Pipe 1/2 Inch','PCS','CPVC hot water pipe'),
    ('CPVC-PIPES','CPVC Hot Water Pipes','CPVC Hot Water Pipe 3/4 Inch','PCS','CPVC hot water pipe'),
    ('CPVC-PIPES','CPVC Hot Water Pipes','CPVC Hot Water Pipe 1 Inch','PCS','CPVC hot water pipe'),
    ('CPVC-PIPES','CPVC Cold Water Pipes','CPVC Cold Water Pipe 1/2 Inch','PCS','CPVC cold water pipe'),
    ('CPVC-PIPES','CPVC Cold Water Pipes','CPVC Cold Water Pipe 3/4 Inch','PCS','CPVC cold water pipe'),
    ('CPVC-PIPES','CPVC SDR Pipes','CPVC SDR Pipe 1 Inch','PCS','CPVC SDR pipe'),

    -- ========================================================
    -- 46. UPVC PIPES
    -- ========================================================
    ('UPVC-PIPES','UPVC Pressure Pipes','UPVC Pressure Pipe 1/2 Inch','PCS','UPVC pressure pipe'),
    ('UPVC-PIPES','UPVC Pressure Pipes','UPVC Pressure Pipe 3/4 Inch','PCS','UPVC pressure pipe'),
    ('UPVC-PIPES','UPVC Pressure Pipes','UPVC Pressure Pipe 1 Inch','PCS','UPVC pressure pipe'),
    ('UPVC-PIPES','UPVC Pressure Pipes','UPVC Pressure Pipe 2 Inch','PCS','UPVC pressure pipe'),
    ('UPVC-PIPES','UPVC Drainage Pipes','UPVC Drainage Pipe 4 Inch','PCS','UPVC drainage pipe'),
    ('UPVC-PIPES','UPVC Column Pipes','UPVC Column Pipe 1.5 Inch','PCS','UPVC column pipe'),

    -- ========================================================
    -- 47. HDPE PIPES
    -- ========================================================
    ('HDPE-PIPES','HDPE Water Pipes','HDPE Water Pipe 20MM','MTR','HDPE water pipe'),
    ('HDPE-PIPES','HDPE Water Pipes','HDPE Water Pipe 25MM','MTR','HDPE water pipe'),
    ('HDPE-PIPES','HDPE Water Pipes','HDPE Water Pipe 32MM','MTR','HDPE water pipe'),
    ('HDPE-PIPES','HDPE Water Pipes','HDPE Water Pipe 40MM','MTR','HDPE water pipe'),
    ('HDPE-PIPES','HDPE Water Pipes','HDPE Water Pipe 50MM','MTR','HDPE water pipe'),
    ('HDPE-PIPES','HDPE Water Pipes','HDPE Water Pipe 63MM','MTR','HDPE water pipe'),
    ('HDPE-PIPES','HDPE Coil Pipes','HDPE Coil Pipe 25MM','ROLL','HDPE coil pipe'),

    -- ========================================================
    -- 48. PPR PIPES
    -- ========================================================
    ('PPR-PIPES','PPR Hot Water Pipes','PPR Hot Water Pipe 20MM','PCS','PPR hot water pipe'),
    ('PPR-PIPES','PPR Hot Water Pipes','PPR Hot Water Pipe 25MM','PCS','PPR hot water pipe'),
    ('PPR-PIPES','PPR Hot Water Pipes','PPR Hot Water Pipe 32MM','PCS','PPR hot water pipe'),
    ('PPR-PIPES','PPR Cold Water Pipes','PPR Cold Water Pipe 20MM','PCS','PPR cold water pipe'),
    ('PPR-PIPES','PPR Cold Water Pipes','PPR Cold Water Pipe 25MM','PCS','PPR cold water pipe'),
    ('PPR-PIPES','PPR Composite Pipes','PPR Composite Pipe 20MM','PCS','PPR composite pipe'),

    -- ========================================================
    -- 49. PIPE FITTINGS
    -- ========================================================
    ('PIPE-FITTINGS','Elbows','PVC Elbow 1/2 Inch','PCS','PVC elbow'),
    ('PIPE-FITTINGS','Elbows','PVC Elbow 3/4 Inch','PCS','PVC elbow'),
    ('PIPE-FITTINGS','Elbows','PVC Elbow 1 Inch','PCS','PVC elbow'),
    ('PIPE-FITTINGS','Elbows','CPVC Elbow 1/2 Inch','PCS','CPVC elbow'),
    ('PIPE-FITTINGS','Tees','PVC Tee 1/2 Inch','PCS','PVC tee'),
    ('PIPE-FITTINGS','Tees','PVC Tee 1 Inch','PCS','PVC tee'),
    ('PIPE-FITTINGS','Tees','CPVC Tee 1/2 Inch','PCS','CPVC tee'),
    ('PIPE-FITTINGS','Sockets','PVC Socket 1/2 Inch','PCS','PVC pipe socket'),
    ('PIPE-FITTINGS','Sockets','PVC Socket 1 Inch','PCS','PVC pipe socket'),
    ('PIPE-FITTINGS','Sockets','CPVC Socket 1/2 Inch','PCS','CPVC pipe socket'),
    ('PIPE-FITTINGS','Reducers','PVC Reducer 1 Inch x 1/2 Inch','PCS','PVC reducer'),
    ('PIPE-FITTINGS','Couplings','PVC Coupling 1/2 Inch','PCS','PVC coupling'),
    ('PIPE-FITTINGS','Unions','PVC Union 1/2 Inch','PCS','PVC union'),
    ('PIPE-FITTINGS','End Caps','PVC End Cap 1/2 Inch','PCS','PVC end cap'),
    ('PIPE-FITTINGS','Nipples','GI Nipple 1/2 Inch','PCS','GI nipple'),
    ('PIPE-FITTINGS','Flanges','PVC Flange 1 Inch','PCS','PVC flange'),
    ('PIPE-FITTINGS','Bushes','PVC Bush 1 Inch','PCS','PVC bush'),
    ('PIPE-FITTINGS','Clamps','Pipe Clamp 1/2 Inch','PCS','Pipe clamp'),
    ('PIPE-FITTINGS','Compression Fittings','HDPE Compression Coupler 25MM','PCS','HDPE compression fitting'),

    -- ========================================================
    -- 50. VALVES
    -- ========================================================
    ('VALVES','Ball Valves','PVC Ball Valve 1/2 Inch','PCS','PVC ball valve'),
    ('VALVES','Ball Valves','PVC Ball Valve 3/4 Inch','PCS','PVC ball valve'),
    ('VALVES','Ball Valves','PVC Ball Valve 1 Inch','PCS','PVC ball valve'),
    ('VALVES','Ball Valves','Brass Ball Valve 1/2 Inch','PCS','Brass ball valve'),
    ('VALVES','Gate Valves','Gate Valve 1/2 Inch','PCS','Gate valve'),
    ('VALVES','Gate Valves','Gate Valve 1 Inch','PCS','Gate valve'),
    ('VALVES','Check Valves','Check Valve 1 Inch','PCS','Check valve'),
    ('VALVES','Foot Valves','Foot Valve 1 Inch','PCS','Foot valve'),
    ('VALVES','Non Return Valves','NRV 1 Inch','PCS','Non return valve'),
    ('VALVES','Butterfly Valves','Butterfly Valve 2 Inch','PCS','Butterfly valve'),
    ('VALVES','Float Valves','Float Valve 1/2 Inch','PCS','Float valve'),
    ('VALVES','Solenoid Valves','Solenoid Valve 1/2 Inch','PCS','Solenoid valve'),

    -- ========================================================
    -- 51. TAPS
    -- ========================================================
    ('TAPS','Bib Cocks','Bib Cock 1/2 Inch','PCS','Bib cock'),
    ('TAPS','Pillar Cocks','Pillar Cock','PCS','Pillar cock'),
    ('TAPS','Sink Cocks','Sink Cock','PCS','Sink cock'),
    ('TAPS','Wall Mixer Taps','Wall Mixer Tap','PCS','Wall mixer'),
    ('TAPS','Basin Mixers','Basin Mixer','PCS','Basin mixer'),
    ('TAPS','Shower Mixers','Shower Mixer','PCS','Shower mixer'),
    ('TAPS','Angle Cocks','Angle Cock 1/2 Inch','PCS','Angle cock'),
    ('TAPS','Health Faucets','Health Faucet Set','SET','Health faucet'),
    ('TAPS','Long Body Taps','Long Body Tap','PCS','Long body tap'),
    ('TAPS','Short Body Taps','Short Body Tap','PCS','Short body tap'),

    -- ========================================================
    -- 52. BATHROOM ACCESSORIES
    -- ========================================================
    ('BATHROOM','Shower Heads','Overhead Shower 4 Inch','PCS','Shower head'),
    ('BATHROOM','Shower Heads','Overhead Shower 6 Inch','PCS','Shower head'),
    ('BATHROOM','Shower Arms','Shower Arm','PCS','Shower arm'),
    ('BATHROOM','Flexible Hoses','Flexible Hose 1 Meter','PCS','Flexible hose'),
    ('BATHROOM','Floor Drains','Stainless Steel Floor Drain','PCS','Floor drain'),
    ('BATHROOM','Waste Couplings','Basin Waste Coupling','PCS','Waste coupling'),
    ('BATHROOM','Bottle Traps','Bottle Trap','PCS','Bottle trap'),
    ('BATHROOM','Towel Rings','Towel Ring','PCS','Towel ring'),
    ('BATHROOM','Soap Holders','Soap Holder','PCS','Soap holder'),

    -- ========================================================
    -- 53. WATER TANKS
    -- ========================================================
    ('TANKS','Overhead Water Tanks','Water Tank 500L','PCS','Overhead water tank'),
    ('TANKS','Overhead Water Tanks','Water Tank 750L','PCS','Overhead water tank'),
    ('TANKS','Overhead Water Tanks','Water Tank 1000L','PCS','Overhead water tank'),
    ('TANKS','Overhead Water Tanks','Water Tank 1500L','PCS','Overhead water tank'),
    ('TANKS','Overhead Water Tanks','Water Tank 2000L','PCS','Overhead water tank'),
    ('TANKS','Overhead Water Tanks','Water Tank 3000L','PCS','Overhead water tank'),
    ('TANKS','Loft Water Tanks','Loft Water Tank 500L','PCS','Loft water tank'),
    ('TANKS','Water Tank Accessories','Water Tank Connector','PCS','Tank connector'),
    ('TANKS','Tank Float Valves','Water Tank Float Valve','PCS','Tank float valve'),

    -- ========================================================
    -- 54. PLUMBING TOOLS
    -- ========================================================
    ('PLUMBING-TOOLS','Pipe Cutters','PVC Pipe Cutter','PCS','Pipe cutter'),
    ('PLUMBING-TOOLS','Pipe Wrenches','Pipe Wrench 10 Inch','PCS','Pipe wrench'),
    ('PLUMBING-TOOLS','Pipe Wrenches','Pipe Wrench 14 Inch','PCS','Pipe wrench'),
    ('PLUMBING-TOOLS','Pipe Wrenches','Pipe Wrench 18 Inch','PCS','Pipe wrench'),
    ('PLUMBING-TOOLS','Pipe Spanners','Pipe Spanner','PCS','Pipe spanner'),
    ('PLUMBING-TOOLS','Threading Tools','Pipe Threading Tool','PCS','Threading tool'),
    ('PLUMBING-TOOLS','Pipe Clamps','Pipe Clamp Tool','PCS','Pipe clamp tool'),

    -- ========================================================
    -- 55. ADHESIVES
    -- ========================================================
    ('ADHESIVES','PVC Solvent Cement','PVC Solvent Cement 50ML','PCS','PVC solvent cement'),
    ('ADHESIVES','PVC Solvent Cement','PVC Solvent Cement 100ML','PCS','PVC solvent cement'),
    ('ADHESIVES','PVC Solvent Cement','PVC Solvent Cement 250ML','PCS','PVC solvent cement'),
    ('ADHESIVES','CPVC Solvent Cement','CPVC Solvent Cement 50ML','PCS','CPVC solvent cement'),
    ('ADHESIVES','CPVC Solvent Cement','CPVC Solvent Cement 100ML','PCS','CPVC solvent cement'),
    ('ADHESIVES','CPVC Solvent Cement','CPVC Solvent Cement 250ML','PCS','CPVC solvent cement'),
    ('ADHESIVES','UPVC Solvent Cement','UPVC Solvent Cement 100ML','PCS','UPVC solvent cement'),
    ('ADHESIVES','Pipe Jointing Compounds','Pipe Jointing Compound','PCS','Pipe jointing compound'),
    ('ADHESIVES','Thread Sealants','Thread Sealant','PCS','Thread sealant'),
    ('ADHESIVES','Plumbing Sealants','Plumbing Sealant','PCS','Plumbing sealant'),

    -- ========================================================
    -- 56. TAPES
    -- ========================================================
    ('TAPES','PVC Insulation Tape','PVC Insulation Tape Black','PCS','Black PVC insulation tape'),
    ('TAPES','PVC Insulation Tape','PVC Insulation Tape Red','PCS','Red PVC insulation tape'),
    ('TAPES','PVC Insulation Tape','PVC Insulation Tape Blue','PCS','Blue PVC insulation tape'),
    ('TAPES','PVC Insulation Tape','PVC Insulation Tape Green','PCS','Green PVC insulation tape'),
    ('TAPES','Electrical Insulation Tape','Electrical Insulation Tape','PCS','Electrical insulation tape'),
    ('TAPES','Cotton Insulation Tape','Cotton Insulation Tape','PCS','Cotton insulation tape'),
    ('TAPES','Self-Amalgamating Tape','Self Amalgamating Tape','PCS','Self amalgamating tape'),
    ('TAPES','Fiberglass Tape','Fiberglass Tape','PCS','Fiberglass tape'),
    ('TAPES','Aluminium Foil Tape','Aluminium Foil Tape','PCS','Aluminium foil tape'),
    ('TAPES','Duct Tape','Duct Tape','PCS','Duct tape'),
    ('TAPES','Double-Sided Tape','Double Sided Tape','PCS','Double sided tape'),
    ('TAPES','Masking Tape','Masking Tape','PCS','Masking tape'),
    ('TAPES','Teflon Tape','Teflon Tape','PCS','PTFE thread seal tape'),
    ('TAPES','Harness Tape','Harness Tape','PCS','Harness tape'),
    ('TAPES','Cloth Insulation Tape','Cloth Insulation Tape','PCS','Cloth insulation tape'),
    ('TAPES','Kapton Tape','Kapton Tape','PCS','Kapton tape'),
    ('TAPES','Warning Tape','Electrical Warning Tape','PCS','Warning tape')
),

resolved AS (
    SELECT
        s.*,
        ROW_NUMBER() OVER (ORDER BY s.category_code, s.subcategory_name, s.product_name) AS seed_number,
        c.id AS category_id,
        sc.id AS subcategory_id,
        u.id AS unit_id
    FROM seed s
    JOIN public.categories c
      ON c.code = s.category_code
    JOIN public.subcategories sc
      ON sc.category_id = c.id
     AND LOWER(TRIM(sc.name)) = LOWER(TRIM(s.subcategory_name))
    JOIN public.units u
      ON UPPER(u.abbreviation) = UPPER(s.unit_code)
),

inserted AS (
    INSERT INTO public.products (
        product_code,
        barcode,
        product_name,
        category_id,
        subcategory_id,
        brand_id,
        unit_id,
        tax_rate_id,
        hsn_code,
        gst_percentage,
        mrp,
        purchase_price,
        selling_price,
        wholesale_price,
        opening_stock,
        minimum_stock,
        maximum_stock,
        description,
        rack_location,
        is_active
    )
    SELECT
        'VEN-' || LPAD(r.seed_number::TEXT, 6, '0') AS product_code,
        NULL AS barcode,
        r.product_name,
        r.category_id,
        r.subcategory_id,
        NULL AS brand_id,
        r.unit_id,
        NULL AS tax_rate_id,
        NULL AS hsn_code,
        0 AS gst_percentage,
        0 AS mrp,
        0 AS purchase_price,
        0 AS selling_price,
        0 AS wholesale_price,
        0 AS opening_stock,
        0 AS minimum_stock,
        0 AS maximum_stock,
        r.description,
        NULL AS rack_location,
        TRUE AS is_active
    FROM resolved r
    WHERE NOT EXISTS (
        SELECT 1
        FROM public.products p
        WHERE p.category_id = r.category_id
          AND p.subcategory_id = r.subcategory_id
          AND LOWER(TRIM(p.product_name)) = LOWER(TRIM(r.product_name))
    )
    RETURNING id
)

SELECT COUNT(*) AS inserted_products
FROM inserted;

-- Suggested category defaults; verify these against actual labels or purchase records.
-- Existing product brand assignments are preserved.
WITH category_brand_defaults(category_code, brand_name) AS (
    VALUES
        ('LIGHTING', 'Havells'),
        ('WIRES-CABLES', 'Polycab'),
        ('SWITCHES', 'Anchor by Panasonic'),
        ('SOCKETS', 'Anchor by Panasonic'),
        ('PLUGS', 'Anchor by Panasonic'),
        ('MCB-MCCB', 'Schneider Electric'),
        ('DISTRIBUTION', 'Schneider Electric'),
        ('FANS', 'Crompton'),
        ('CAPACITORS', 'Crompton'),
        ('HOLDERS', 'Havells'),
        ('ELECTRICAL-ACCESSORIES', 'Legrand'),
        ('CONDUITS', 'Polycab'),
        ('EARTHING', 'Polycab'),
        ('TRANSFORMERS', 'Siemens'),
        ('RELAYS', 'Schneider Electric'),
        ('METERS', 'Schneider Electric'),
        ('STABILIZERS', 'V-Guard'),
        ('INVERTERS', 'V-Guard'),
        ('BATTERIES', 'V-Guard'),
        ('SOLAR', 'Havells'),
        ('BELLS', 'Anchor by Panasonic'),
        ('EXTENSION', 'GM Modular'),
        ('ELECTRIC-MOTORS', 'Crompton'),
        ('MOTOR-SPARES', 'Crompton'),
        ('COPPER-WINDING', 'Polycab'),
        ('ALUMINIUM-WINDING', 'Polycab'),
        ('INSULATION', 'Havells'),
        ('MOTOR-BEARINGS', 'Bosch'),
        ('MOTOR-CAPACITORS', 'Crompton'),
        ('MOTOR-FANS', 'Crompton'),
        ('MOTOR-SHAFTS', 'CRI Pumps'),
        ('MOTOR-SEALS', 'CRI Pumps'),
        ('VARNISH', 'Havells'),
        ('REWINDING-TOOLS', 'Bosch'),
        ('MOTOR-PUMPS', 'CRI Pumps'),
        ('MOTOR-ACCESSORIES', 'CRI Pumps'),
        ('WATER-PUMPS', 'CRI Pumps'),
        ('SUBMERSIBLE', 'CRI Pumps'),
        ('MONOBLOCK', 'Suguna Pumps'),
        ('BOREWELL', 'CRI Pumps'),
        ('SEWAGE-PUMPS', 'CRI Pumps'),
        ('PRESSURE-PUMPS', 'V-Guard'),
        ('PUMP-SPARES', 'CRI Pumps'),
        ('PVC-PIPES', 'Supreme Pipes'),
        ('CPVC-PIPES', 'Ashirvad Pipes'),
        ('UPVC-PIPES', 'Prince Pipes'),
        ('HDPE-PIPES', 'Finolex Pipes'),
        ('PPR-PIPES', 'Astral'),
        ('PIPE-FITTINGS', 'Astral'),
        ('VALVES', 'Ashirvad Pipes'),
        ('TAPS', 'Jaquar'),
        ('BATHROOM', 'Cera'),
        ('TANKS', 'Vectus'),
        ('PLUMBING-TOOLS', 'Bosch'),
        ('ADHESIVES', 'Astral'),
        ('TAPES', 'Havells')
),
brand_assignments AS (
    SELECT c.id AS category_id, sc.id AS subcategory_id, b.id AS brand_id
    FROM category_brand_defaults AS defaults
    JOIN public.categories AS c ON c.code = defaults.category_code
    JOIN public.subcategories AS sc ON sc.category_id = c.id
    JOIN public.brands AS b ON b.name = defaults.brand_name
),
updated AS (
    UPDATE public.products AS p
    SET brand_id = assignments.brand_id,
        updated_at = CURRENT_TIMESTAMP,
        version = p.version + 1
    FROM brand_assignments AS assignments
    WHERE p.category_id = assignments.category_id
      AND p.subcategory_id = assignments.subcategory_id
      AND p.brand_id IS NULL
    RETURNING p.id
)
SELECT COUNT(*) AS products_assigned_brand
FROM updated;

COMMIT;

-- VERIFY SUBCATEGORY COUNT BY CATEGORY

SELECT
    c.code AS category_code,
    c.name AS category_name,
    COUNT(sc.category_id) AS subcategory_count
FROM public.categories c
LEFT JOIN public.subcategories sc
    ON sc.category_id = c.id
GROUP BY c.id, c.code, c.name
ORDER BY c.code;

-- VIEW ALL CATEGORY AND SUBCATEGORY DETAILS

SELECT
    c.code AS category_code,
    c.name AS category_name,
    sc.id AS subcategory_id,
    sc.name AS subcategory_name,
    sc.description,
    sc.is_active
FROM public.categories c
INNER JOIN public.subcategories sc
    ON sc.category_id = c.id
ORDER BY c.code, sc.name;

-- TOTAL SUBCATEGORY COUNT

SELECT COUNT(*) AS total_subcategories
FROM public.subcategories;
