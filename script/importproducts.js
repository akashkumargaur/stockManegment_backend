const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// --- Step 1: Transcribe Data ---
// !! CRITICAL: PLEASE VERIFY THIS DATA AGAINST YOUR ORIGINAL IMAGE !!
// !! Transcription errors are possible. !!
const productDataRaw = [
  // Page 1 Data (approx)
  { CATAGORY: 'COMMON', productcode : '300101001AA', name: 'BATTERY 12V 8 AH', description: '12v battery', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300102002AA', name: 'POWERTRAIN (SRM MOTOR+CONTROLLER)', description: 'power train', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300203003AA', name: 'SOLID BALL CAGE UPPER (SMALL)', description: 'rescone small', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300203004AA', name: 'UPPER OUTER BEARING RACE', description: 'rescone small', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300203005AA', name: 'UPPER INNER BEARING RACE', description: 'rescone small', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300203006AA', name: 'SOLID BALL CAGE LOWER (BIG)', description: 'rescone small', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300203007AA', name: 'LOWER OUTER BEARING RACE', description: 'rescone small', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300203008AA', name: 'LOWER INNER BEARING RACE', description: 'rescone small', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300203009AA', name: 'BALL BEARING FRONT WHEEL HUB 6802', description: 'ball bearing front wheel hub', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300203010AA', name: 'NEEDLE BEARING FRONT WHEEL HUB DL2520', description: 'niddle bearing front wheel hub', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300203011AA', name: 'NEEDLE BEARING REAR WHEEL HUB DL3520', description: 'niddle bearing rear wheel hub', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300203012AA', name: 'BALL BEARING REAR WHEEL HUB 62/22 C3', description: 'ball bearing rear wheel hub', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300204013AA', name: 'WHEEL CYLINDER ASSY. (22.226 MM) FRT', description: 'wheel cylinder front', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300204014AA', name: 'SHOE HOLD DOWN SPRING', description: 'hold down spring', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300204015AA', name: 'SHOE RETURN SPRING (UPPER)', description: 'return spring (upper)', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300204016AA', name: 'SHOE RETURN SPRING (LOWER)', description: 'return spring (lower)', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300204017AA', name: 'SHOE KIT FRONT (A.L)', description: 'shoe kit front', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300204018AA', name: 'REPAIR KIT ADJUSTER LH', description: 'repair kit adjuster lh', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300204019AA', name: 'BRIDGE LOCK LH', description: 'bridge lock lh', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300204020AA', name: 'WHEEL CYLINDER ASSY. (25.4 MM) RR', description: 'wheel cylinder rear', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300204021AA', name: 'SHOE KIT RR (A.L)', description: 'shoe kit rear', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300204022AA', name: 'SHOE KIT RH (A.A)', description: 'shoe kit rh', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300204023AA', name: 'REPAIR KIT ADJUSTER RH', description: 'repair kit adjuster rh', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300204024AA', name: 'BRIDGE LOCK RH', description: 'bridge lock rh', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300204025AA', name: 'ELE. TANDEM MASTER CYLINDER ASSY.', description: 'tmc', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300205027AA', name: 'HORN ASSY (12V DC)', description: 'horn', unit: 'NOS' },
  { CATAGORY: 'PASSENGER', productcode : '300205028AA', name: 'REAR VIEW MIRROR - LH', description: 'mirror lh', unit: 'NOS' },
  { CATAGORY: 'PASSENGER', productcode : '300205029AA', name: 'REAR VIEW MIRROR - RH', description: 'mirror rh', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300206031AA', name: 'HAND BRAKE CABLE CARGO L-5520', description: 'hand brake cable cargo l-5520', unit: 'NOS' }, // Highlighted in red
  { CATAGORY: 'COMMON', productcode : '300206032AA', name: 'HAND BRAKE / PARKING LEVER ASSY.', description: 'hand brake / parking lever', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300207036AA', name: 'FRONT LOGO', description: 'front logo', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300207037AA', name: 'REAR BRAND NAME STICKER', description: 'brand name sticker rear', unit: 'NOS' },
  { CATAGORY: 'PASSENGER', productcode : '300207038AA', name: 'SIDE MODEL NAME STICKER', description: 'model name sticker side', unit: 'NOS' },
  { CATAGORY: 'PASSENGER', productcode : '300207039AA', name: 'DOOR ELECTRIC SIGN STICKER', description: 'electric sign sticker door', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300207040AA', name: 'GLASS PDI OK STICKER', description: 'pdi ok sticker glass', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300208041AA', name: 'LAMINATED WINDSHIELD GLASS', description: 'windshield glass', unit: 'NOS' },
  { CATAGORY: 'PASSENGER', productcode : '300209042AA', name: 'LOCK SETS WITH KEYS (CARGO) 8 SET', description: 'ignition lock set cargo', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300210044AA', name: 'GREASE LUBRICATING', description: 'grease', unit: 'KG' },
  { CATAGORY: 'COMMON', productcode : '300210045AA', name: 'BRAKE OIL (DOT-3)', description: 'brake oil', unit: 'LTR' },
  { CATAGORY: 'PASSENGER', productcode : '300211047AA', name: 'DRIVER BACK REST SEAT CARGO', description: 'driver back rest seat cargo', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300212050AA', name: 'STEERING COLUMN / WHEEL SHAFT ASSY.', description: 'steering column', unit: 'NOS' },
  { CATAGORY: 'PASSENGER', productcode : '300213051AA', name: 'FRONT SHOCK ABSORBER CARGO 601', description: 'front shocker cargo 601', unit: 'NOS' },
  { CATAGORY: 'PASSENGER', productcode : '300213052AA', name: 'FRONT SUSPENSION SPRING CARGO(601) GRAY', description: 'front schoker spring cargo gray 601', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300213053AA', name: 'REAR SHOCK ABSORBER', description: 'rear shocker', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300214054AA', name: 'SCREW JACK-700KG', description: 'screw jack 700kg', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300214055AA', name: 'TOOL KIT BAG (WITH SPANNER & PLIER)', description: 'tool kit bag with spanner and plier', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300214056AA', name: 'WHEEL SPANNER 19MM', description: 'wheel spanner 19mm', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300214057AA', name: 'SCREW DRIVER 2 IN 1', description: 'screw driver 2in one', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300214058AA', name: 'SPANNER 10/12', description: 'spanner 10/12', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300214059AA', name: 'SPANNER 14/15', description: 'spanner 14/15', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300214060AA', name: 'SMALL PLIER', description: 'small plier', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300215061AA', name: 'TYRE (4.5 -10, 8 PR)', description: 'tyre', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300215062AA', name: 'INNER TUBE (4.5-10)', description: 'inner tube', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300216063AA', name: 'WHEEL RIM', description: 'wheel rim', unit: 'NOS' }, // Highlighted in red
  { CATAGORY: 'COMMON', productcode : '300318064AA', name: 'HANDLE BAR PIPE WITH BACK FLOATING', description: 'handle bar', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300318065AA', name: 'FRONT WHEEL HUB', description: 'front wheel hub', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300318066AA', name: 'REAR WHEEL HUB', description: 'rear wheel hub', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300318067AA', name: 'BRAKE DRUM', description: 'drum', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300419068AA', name: 'MAIN BATTERY ASSY. (51.2V LI-ION BATTERY)', description: 'main battery', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300420069AA', name: 'BATTERY CHARGER 3.5 KW', description: 'main battery charger', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300421070AA', name: 'TAIL LAMP ASSY RH', description: 'tail light assy rh', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300421071AA', name: 'TAIL LAMP ASSY LH', description: 'tail light assy lh', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300421072AA', name: 'LED CABIN LIGHT ASSY', description: 'led cabin light', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300421073AA', name: 'REG. NO. PLATE LAMP ASSY', description: 'reg no. Plate lamp', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300421074AA', name: 'HEAD LAMP ASSY WITH INDICATOR LH', description: 'head light with indicator lh', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300421075AA', name: 'HEAD LAMP ASSY WITH INDICATOR RH', description: 'head light with indicator rh', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300422076AA', name: 'SWITCH ASSY (HANDLE BAR)', description: 'handle bar switches', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300422077AA', name: 'ELECTRONIC FLASHER (12V 85C/M)', description: 'flasher', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300422078AA', name: 'BRAKE LIGHT SWITCH', description: 'brake light switch', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300422079AA', name: 'WIPER MOTOR SWITCH', description: 'wiper motor switch', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300422080AA', name: 'HEAD LAMP SWITCH', description: 'head light switch', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300422081AA', name: 'HAZARD SWITCH', description: 'hazard switch', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300422082AA', name: 'MOBILE CHARGER (12V USB)', description: 'usb mobile charger', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300423083AA', name: 'WIPER BLADE WITH ARM(375 MM)', description: 'wiper blade with arm', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300423084AA', name: 'WIPER MOTOR ASSY WITH WIPER M/C & BUNDY TUBE', description: 'wiper moto complete assy with bandi tube', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300524085AA', name: 'FRONT WHEEL AXLE', description: 'front wheel axle', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300524086AA', name: 'REAR WHEEL AXLE', description: 'rear wheel axle', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300524087AA', name: 'ELASTIC COUPLING HUB BRG (REAR AXLE)', description: 'yoke bearing rear', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300524088AA', name: 'ELASTIC COUPLING HUB SMALL (DRIVESHAFT)', description: 'yoke bearing small', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300524089AA', name: 'PROPELLER DRIVE SHAFT ASSY.(L-344MM)', description: 'propeller shaft', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300625090AA', name: 'BANJO BOLT FRONT BRAKE HOSE', description: 'banjo bolt front hose', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300626091AA', name: 'BRAKE BUNDY TUBE REAR RH 735MM', description: 'bundy tube rear RH 735mm', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300626092AA', name: 'BRAKE BUNDY TUBE REAR LH 735MM', description: 'bundy tube rear LH 735mm', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300626093AA', name: 'BUNDY TUBE TMC TO FRONT BRAKE HOSE PIPE', description: 'bundy tube TMC to front hose pipe', unit: 'NOS' },
  { CATAGORY: 'PASSENGER', productcode : '300626094AA', name: 'BUNDY TUBE TMC TO THREE WAY CONNECTOR CARGO (1100MM)', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300627095AA', name: 'INTERNAL CIRCLIP 42MM', description: 'circlip 42mm', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300627096AA', name: 'BRAKE DRUM LOCKING RING', description: 'brake drum lock ring', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300627097AA', name: 'STEERING LOCK CIRCLIP 19MM INTERNAL', description: 'circlip 19mm', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300627098AA', name: 'CIRCLIP DIA 48 (INT)', description: 'circlip 48mm', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300627099AA', name: 'PVC INSULATING TAPE', description: 'pvc insulating tape', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300628100AA', name: 'ANABOND 871', description: 'bond', unit: 'ML' },
  { CATAGORY: 'COMMON', productcode : '300629101AA', name: 'M10*25 FLANGE HEX BOLT CL10.9', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300629102AA', name: 'M10*35 HEX BOLT CL10.9', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300629103AA', name: 'M10*50 FLANGE HEX BOLT CL10.9', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300629104AA', name: 'M10*60 FLANGE HEX BOLT CL10.9', description: null, unit: 'NOS' },
  { CATAGORY: 'PASSENGER', productcode : '300629105AA', name: 'M10*70 FLANGE HEX BOLT CL10.9', description: null, unit: 'NOS' },
  { CATAGORY: 'PASSENGER', productcode : '300629106AA', name: 'M5*16 FLANGE HEX BOLT', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300629108AA', name: 'M6*12 FLANGE HEX BOLT', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300629109AA', name: 'M6*16 FLANGE HEX BOLT', description: null, unit: 'NOS' },
  { CATAGORY: 'PASSENGER', productcode : '300629110AA', name: 'M6*20 FLANGE HEX BOLT', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300629111AA', name: 'M6*35 FLANGE HEX BOLT', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300629112AA', name: 'M6*45 FLANGE HEX BOLT', description: null, unit: 'NOS' },
  { CATAGORY: 'PASSENGER', productcode : '300629113AA', name: 'M8*120 FLANGE HEX BOLT T-35 CL 8.8', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300629114AA', name: 'M8*16 FLANGE HEX BOLT', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300629115AA', name: 'M8*25 FLANGE HEX BOLT', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300629116AA', name: 'M8*35 FLANGE HEX BOLT', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300629290AA', name: 'M8*50 FLANGE HEX BOLT', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300629291AA', name: 'M10*65 FLANGE HEX BOLT T 30 CL10.9', description: null, unit: 'NOS' },
  { CATAGORY: 'PASSENGER', productcode : '300630119AA', name: 'M10*85 HEX BOLT CL 12.9', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300631121AA', name: 'M5 HEX NUT', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300631122AA', name: 'M6 HEX NUT', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300631123AA', name: 'M8 HEX NUT', description: null, unit: 'NOS' },
  { CATAGORY: 'PASSENGER', productcode : '300631124AA', name: 'WHEEL NUT M12', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300632125AA', name: 'M10 NYLOCK NUT', description: null, unit: 'NOS' },
  { CATAGORY: 'PASSENGER', productcode : '300632126AA', name: 'M5 NYLOCK NUT', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300632127AA', name: 'M6 NYLOCK NUT', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300632128AA', name: 'M8 NYLOCK NUT', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300634130AA', name: 'M3*12 MACHINE SCREW', description: null, unit: 'NOS' },
  { CATAGORY: 'PASSENGER', productcode : '300634133AA', name: 'M4*16 CSK MACHINE SCREW (BOLT)', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300634134AA', name: 'M4.2*13 PHILIPS HEAD SELF SCREW', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300634135AA', name: 'M4.2*25 PHILIPS HEAD SELF SCREW', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300634136AA', name: 'M5*12 MACHINE SCREW', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300634137AA', name: 'M5*25 MACHINE SCREW', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300634138AA', name: 'M5*30 MACHINE SCREW', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300635139AA', name: 'FRONT BRAKE HOSE NUT M16*1.25FINCH', description: 'brake hose nut', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300635140AA', name: 'SECURING RING NUT (CHUCK NUT)', description: 'chuck nut', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300635141AA', name: 'FRONT AXLE NUT (COLLER NUT WITH LOCKING)', description: 'front axle nut (coller nut with locking)', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300635142AA', name: 'WHEEL STUD NUT', description: 'stud nut', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300635143AA', name: 'BRAKE DRUM LOCKING NUT FRONT', description: 'front brake drum locking nut', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300635144AA', name: 'REAR AXLE LOCKING NUT', description: 'rear axle locking nut', unit: 'NOS' },
  { CATAGORY: 'PASSENGER', productcode : '300635145AA', name: 'FRONT SHOCKER NUT (LOCKING NUT M14)', description: 'front shocker nut', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300635146AA', name: 'STEERING NUT', description: 'steering nut', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300636147AA', name: 'SPL LOCKING WASHER (GEAR TUBE) LOCKING', description: 'spl locking washer', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300636148AA', name: 'BUSH LH', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300636149AA', name: 'COPPER WASHER (BANJO BOLT) M10', description: 'copper washer m10', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300636150AA', name: 'COIN WASHER (FR WHEEL HUB)', description: 'coin washer', unit: 'NOS' },
  // Page 2 Data (approx)
  { CATAGORY: 'COMMON', productcode : '300636150AA', name: 'M10 COPPER WASHER', description: 'm10 copper washer', unit: 'NOS' }, // Duplicate Part No. with different description? Verify. Assumed typo in image was corrected here. If intended, needs handling.
  { CATAGORY: 'COMMON', productcode : '300636151AA', name: 'WASHER WITH LEATHER PROTECTION (FORK SEAL 56*90*8)', description: 'STEERING COLUMN FRONT FORK OIL SEAR 56*90*8', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300636152AA', name: 'FORK LOCK WASHER (CHUCK NUT WASHER)', description: 'chuck nut washer', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300636153AA', name: 'SLIDER BLOCK WASHER (SIM)', description: 'slider block washer', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300637156AA', name: 'HAND BRAKE WIRE LOCK', description: 'hand brake wire lock', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300637157AA', name: 'GEAR WIRE LOCK (RAKHI)', description: 'rakhi', unit: 'NOS' },
  { CATAGORY: 'PASSENGER', productcode : '300637158AA', name: 'SPLIT PIN SMALL (TMC LEVER 1 Inch)', description: 'split pin tmc lever 1inch', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300637159AA', name: 'SPLIT PIN BIG (BRAKE 1.5 Inch)', description: 'split pin big brake 1.5 inch', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300638160AA', name: 'BRAKE PEDAL SPRING', description: 'brake pedal spring', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300639162AA', name: 'M10 PLANE WASHER', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300639163AA', name: 'M10 SPRING WASHER', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300639164AA', name: 'M5 PLANE WASHER', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300639165AA', name: 'M6 PLANE WASHER', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300639166AA', name: 'M6 SPRING WASHER', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300639167AA', name: 'M8 PLANE WASHER', description: null, unit: 'NOS' },
  { CATAGORY: 'PASSENGER', productcode : '300639168AA', name: 'M8 SPRING WASHER', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300639169AA', name: 'SPACER BUSH POWERTRAIN MNTG (BHOGLI)', description: 'spacer bush powertrain mntg', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300740170AA', name: 'THREE WAY CONNECTOR (T-JOINT)', description: 't-joint', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300740171AA', name: 'STEERING HUB PIN KIT', description: 'steering hub pin kit', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300740172AA', name: 'TAPER BUSH REAR AXLE (CONE)', description: 'taper bush rear axle', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300740173AA', name: 'SLIDER BLOCK (DRIVE SHAFT)', description: 'SLIDER BLOCK', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300740174AA', name: 'PIN FOR TMC LEVER (BRAKE PEDAL PIN) M8X25 WITH HOLE', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300740175AA', name: 'SPACER FRONT SHOCKER', description: 'SPACER FRONT SHOCKER', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300740177AA', name: 'SPACER RING REAR HUB (STAP WASHER)', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841179AA', name: 'AVM POWERTRAIN MNTG RUBBER', description: 'AVM POWER TRAIN MNTG RUBBER', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841180AA', name: 'REAR BRAKE HOSE PIPE ASSY. L-260MM', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841181AA', name: 'GROMMET ENGINE FRAME (SMALL) 50 MM', description: 'GROMMET SMALL', unit: 'NOS' }, // Highlighted in blue
  { CATAGORY: 'COMMON', productcode : '300841182AA', name: 'GROMMET ENGINE FRAME (MEDIUM) 50 MM', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841183AA', name: 'GROMMET ENGINE FRAME (BIG) 75 MM', description: 'GROMMET BIG', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841184AA', name: 'FRONT BRAKE HOSE PIPE ASSY.', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841185AA', name: 'PROTECTION CAP GRAB BAR TOP GREY', description: 'DUST CAP TOP GREY', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841186AA', name: 'SPLASH GUARD PVC WHITE FORK BOTTOM', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841187AA', name: 'O RING KIT (STEERING PIN) SET OF 6', description: 'O RING KIT', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841188AA', name: 'OIL SEAL FRONT HUB (NEEDLE BEARING) (885) 26*33*4', description: 'OIL SEAL 26*33*4', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841189AA', name: 'RUBBER CAP HOSE NUT', description: 'FRONT RUBBER CAP HOSE NUT', unit: 'NOS' },
  { CATAGORY: 'PASSENGER', productcode : '300841190AA', name: 'RUBBER SPRING BUFFER CARGO', description: 'BUFFER CARGO', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841191AA', name: 'OIL SEAL REAR HUB (NEEDLE BEARING) 35*47*7', description: 'OIL SEAL 35*47*7', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841192AA', name: 'OIL SEAL REAR HUB (BALL BEARING) 33*50*6', 'Part N ame AS Per Local Staff': 'OIL SEAL 33*50*6', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841193AA', name: 'RUBBER FLEXIBLE COUPLING', description: 'RUBBER COUPLING', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841194AA', name: 'COIN DOLLAR RUBBER (DRIVE SHAFT) (35MM)', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841195AA', name: 'RUBBER BELLOW (DRIVE SHAFT)', description: 'AXLE BOOT', unit: 'NOS' },
  { CATAGORY: 'PASSENGER', productcode : '300841196AA', name: 'DOME & WINDSHIELD FRAME PACKING 9 HOLE', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841197AA', name: 'WINDSHIELD GLASS BEADING', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841198AA', name: 'BALATA BELT / ADHESIVE PACKING', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841200AA', name: 'RUBBER PROTECTION BRAKE PEDAL', description: 'BRAKE PEDAL RUBBER', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841201AA', name: 'HANDLE BAR COVER WITH COIN BOX', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841202AA', name: 'PROTECTION COLLAR CABLE', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841203AA', name: 'CABLE PROTECTION GROMMET', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841204AA', name: 'FRONT DECORATION BEADING (MIDDLE)', description: null, unit: 'MTR' },
  { CATAGORY: 'COMMON', productcode : '300841205AA', name: 'DASHBOARD ASSY.', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841206AA', name: 'FLOOR MAT FOR DRIVER CABIN (FRONT)', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841208AA', name: 'FRONT MUDGUARD', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841209AA', name: 'FRONT CENTRE MUDFLAP', description: 'FRONT MUD FLAP', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841210AA', name: 'GASKET FRONT MUDGUARD TOP', description: 'FRONT MUDGUARD RUBBER BEADING TOP', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841211AA', name: 'GASKET FRONT MUDGUARD SIDE', description: 'FRONT MUDGUARD RUBBER BEADING SIDE', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841212AA', name: 'REAR MUDGUARD', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841214AA', name: 'REAR MUD FLAP', description: 'REAR MUDFLAP LH+RH', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841215AA', name: 'HEAD LAMP COVER LH', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841216AA', name: 'HEAD LAMP COVER RH', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841216AA', name: 'HEAD LIGHT GROMMET', description: null, unit: 'NOS' }, // Duplicate Part No. again? Verify.
  { CATAGORY: 'COMMON', productcode : '300841217AA', name: 'HEAD LIGHT COVER BEADING', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841218AA', name: 'BOTTLE CARRIER STAND', description: 'BOTTLE STAND', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841219AA', name: 'PLASTIC SCREW ANCHOR', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841220AA', name: 'CABLE TIE 100 MM', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841221AA', name: 'CABLE TIE 200 MM', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841222AA', name: 'CABLE TIE 300 MM', description: null, unit: 'NOS' },
  { CATAGORY: 'PASSENGER', productcode : '300942229AA', name: 'REAR VIEW MIRROR MNTG BRKT', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300942230AA', name: 'TAIL GUARD MNTG BRKT ASSY.', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300942328AA', name: 'LOCKING STRIP FOR BRAKE HOSE', description: null, unit: 'NOS' }, // Highlighted in blue
  { CATAGORY: 'COMMON', productcode : '300943238AA', name: 'INNER PLATE / LINK PLATE', description: 'chassis patti', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943239AA', name: 'AVM PLATE PLATED (SILVER WHITE)', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943240AA', name: 'CUP UPPER POWERTRAIN MNTG', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943241AA', name: 'CUP LOWER POWERTRAIN MNTG', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943242AA', name: 'FRONT POWERTRAIN MNTG BRKT.', description: 'front motor mntg brkt', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943243AA', name: 'REAR POWERTRAIN MNTG BRKT ASSY.', description: 'rear motor mntg brkt', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943244AA', name: 'AVM BRKT ASSY. (POWERTRAIN MNTG BKT)', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943245AA', name: 'DUST COVER FORK BOTTOM (METAL)', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943247AA', name: 'BACKPLATE FRONT WITH LEADING LINK ASSY.', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943248AA', name: 'TRIANGLE WELDED LHS ASSY.', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943249AA', name: 'TRIANGLE WELDED RHS ASSY.', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943250AA', name: 'PROTECTION CAP REAR LH HUB', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943251AA', name: 'BACKPLATE REAR LH', description: null, unit: 'NOS' },
  // Page 3 Data (approx)
  { CATAGORY: 'COMMON', productcode : '300943252AA', name: 'BACKPLATE REAR RH', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943253AA', name: 'BRAKE PEDAL WITH FOOT REST ASSY.', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943254AA', name: 'GEAR CONTROL WITH FOOT REST ASSY.', description: 'GEAR TUBE', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943255AA', name: 'FOOT REST ASSY.', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943256AA', name: 'ACCELERATOR CONTROL TUBE', description: 'ACCELERATOR TUBE', unit: 'NOS' }, // Highlighted in blue
  { CATAGORY: 'COMMON', productcode : '300943257AA', name: 'REGISTRATION NO. PLATE', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300630295AA', name: 'M10*90 HEX BOLT CL 12.9', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300629292AA', name: 'M10*25*1.25 FLANGE HEX BOLT', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300633302AA', name: 'STEERING LOCK SPRING', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300629293AA', name: 'M6*16 FLANGE HEX BOLT', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300634298AA', name: 'M6*35 ALLEN BOLT CSK TAPE', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300630296AA', name: 'M5*12 HEX BOLT', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300630297AA', name: 'M8X180 HEX BOLT CL 10.9', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300942319AA', name: 'Z CROSS MEMBER ASSY.', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300208270AA', name: 'VENT WINDOW GLASS RH', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300208271AA', name: 'VENT WINDOW GLASS LH', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300209274AA', name: 'VENT GLASS LOCK RH KIT', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300209275AA', name: 'VENT GLASS LOCK LH KIT', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841306AA', name: 'VENT GLASS LOCK GROMMET', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841307AA', name: 'TOP & SIDE GASKET VENT GLASS', description: 'TOP & SIDE GASKET VENT GLASS', unit: 'NOS' }, // Highlighted in red
  { CATAGORY: 'COMMON', productcode : '300841308AA', name: 'RUBBER BUFFER', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841309AA', name: 'RUBBER BUTTON', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '3006288AA', name: 'PROTECTION COLLAR CABLE (DUMMY)', description: null, unit: 'NOS' }, // Part No. seems short/incomplete? Verify.
  { CATAGORY: 'COMMON', productcode : '300943324AA', name: 'PROTECTION CAP REAR HUB (DUST CAP METAL)', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300942320AA', name: 'PLATFORM ASSY. - HALF BOX', description: 'HALF CARGO BOX 6.5 FIT', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300639303AA', name: 'PLAIN WASHER (CONE) (CHIDI WASHER) SIZE 30*52*3', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300639304AA', name: 'PLAIN WASHER (14X24X2.5)', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300634299AA', name: 'M6X35 HEX SOCKET FLAT CSK HEAD M/C SCREW', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300634300AA', name: 'M6X25 HEX SOCKET FLAT CSK HEAD M/C SCREW', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300628289AA', name: 'LOCTITE 542 (THREAD SEALENT)', description: null, unit: 'ML' },
  { CATAGORY: 'COMMON', productcode : '300943325AA', name: 'LOCKING STRIP FOR BRAKE HOSE (M LOCK)', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943326AA', name: 'LOCK PLATE (HEAD LAMP COVER)', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841310AA', name: 'GROMMET WIRING INSULATION (CHASSIS FRAME)', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841311AA', name: 'GROMMET (CHASSIS FRAME)', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300205265AA', name: 'GEAR SHIFTER LEVER (GEAR CHAKARI)', description: null, unit: 'NOS' }, // Highlighted in blue
  { CATAGORY: 'COMMON', productcode : '300208272AA', name: 'FIXED GLASS CABIN DOOR', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841312AA', name: 'FIXED GLASS BEADING SET', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300214288AA', name: 'FIRST AID KIT', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943327AA', name: 'ENGINE FRAME ASSY. CARGO 1100 MM', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300422286AA', name: 'EMERGENCY SWITCH', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300639305AA', name: 'E SHIM PLATE 4MM E PATTI', description: 'E PATTI', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943328AA', name: 'DUST COVER (METAL) FRONT FORK', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943329AA', name: 'DUST CAP FRONT HUB (CAP AXLE)', description: null, unit: 'NOS' },
  { CATAGORY: 'PASSENGER', productcode : '300211278AA', name: 'DRIVER SEAT FRONT-BACK CARGO', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300211047AA', name: 'DRIVER BACK REST SEAT CARGO', description: null, unit: 'NOS' }, // Duplicate Part No. ? Verify.
  { CATAGORY: 'COMMON', productcode : '300943330AA', name: 'COLLISION BLOCK RH', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943331AA', name: 'COLLISION BLOCK LH', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300207267AA', name: 'CAUTION STICKER', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300942321AA', name: 'CARGO CABIN DOOR R.H', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841313AA', name: 'CARGO CABIN DOOR L.H', description: null, unit: 'NOS' }, // Part No. mismatch with desc? Verify.
  { CATAGORY: 'COMMON', productcode : '300841314AA', name: 'CABLE PROTECTION (DRIVER CABIN)', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841314AA', name: 'CABIN REAR SLIDING WINDOW BEADING', description: null, unit: 'NOS' }, // Duplicate Part No. again? Verify.
  { CATAGORY: 'COMMON', productcode : '300208273AA', name: 'CABIN REAR SLIDING WINDOW', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841315AA', name: 'CABIN DOOR RUBBER BEADING CARGO', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300209276AA', name: 'CABIN DOOR LOCK LATCH RH', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300209277AA', name: 'CABIN DOOR LOCK LATCH LH', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300445280AA', name: 'BUZZER ASSY WITH COUPLER', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841316AA', name: 'CABIN DOOR BELT', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841317AA', name: 'BOTTOM GASKET VENT GLASS', description: 'BOTTOM GASKET VENT GLASS', unit: 'NOS' }, // Highlighted in red
  { CATAGORY: 'COMMON', productcode : '300634301AA', name: 'BELT SCREW GRIP', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943321AA', name: 'AVM BRKT ASSY. (POWERTRAIN MNTG)', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943323AA', name: 'CHASSIS ASSY. CARGO', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300445281AA', name: 'SPEEDOMETER', description: 'CLUSTER METER', unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300445282AA', name: 'DC-DC CONVERTER', description: 'dc dc converter', unit: 'NOS' }, // Highlighted in blue
  { CATAGORY: 'COMMON', productcode : '300444283AA', name: 'CABIN WIRE HARNESS', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300444284AA', name: 'MAIN WIRE HARNESS', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300444285AA', name: 'POWER CABLE (BATTERY CABLE)', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300422287AA', name: 'THROTTLE WITH COMBI SWITCH', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841318AA', name: 'LH GRIP', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300207268AA', name: 'SAFETY ALARM STICKER DASHBOARD', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300207267AA', name: 'CAUTION STICKER', description: null, unit: 'NOS' }, // Duplicate Part No.? Verify
  { CATAGORY: 'COMMON', productcode : '300943333AA', name: 'FRONT NUMBER PLATE', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943334AA', name: 'FRONT NUMBER PLATE BRACKET', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300205030AA', name: 'SEAT BELT RH/LH', description: null, unit: 'NOS' }, // Highlighted in blue
  { CATAGORY: 'PASSENGER', productcode : '300209043AA', name: 'PASSENGER DOOR LOCK ASSY. (MURGA LOCK)', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300211046AA', name: 'DRIVER SEAT ASSY PASS.', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300211048AA', name: 'PASSENGER LONG SEAT ASSY.', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300211049AA', name: 'LONG SEAT HINGE (BRKT)', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300214055AA', name: 'TOOL KIT BAG (WITH SPANNER & PLIER)', description: null, unit: 'NOS' }, // Duplicate Part No.? Verify
  { CATAGORY: 'COMMON', productcode : '300841319AA', name: 'BUNDY TUBE TMC TO THREE WAY CONNECTOR PASSANGER (633MM)', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300629107AA', name: 'M5*16 HEX BOLT', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300629107AA', name: 'M5*30 FLANGE HEX BOLT', description: null, unit: 'NOS' }, // Duplicate Part No.? Verify
  { CATAGORY: 'COMMON', productcode : '300631129AA', name: 'COVERING PLYWOOD', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300634130AA', name: 'M3*12 MACHINE SCREW', description: null, unit: 'NOS' }, // Duplicate Part No.? Verify
  { CATAGORY: 'COMMON', productcode : '300634131AA', name: 'M3*20 CSK SCREW', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300634132AA', name: 'M3*25 MACHINE SCREW', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300639161AA', name: 'PLAIN WASHER (CONE) (CHADI WASHER)', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841198AA', name: 'CABIN BOTH SIDE BEADING PASS', description: null, unit: 'NOS' }, // Duplicate Part No.? Verify
  { CATAGORY: 'COMMON', productcode : '300841227AA', name: 'FLOOR MAT FOR PASSANGER CABIN (REAR)', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841229AA', name: 'SEAT TIE BELT', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841223AA', name: 'SIDE PANEL LH', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300841223AA', name: 'SIDE PANEL RH', description: null, unit: 'NOS' }, // Duplicate Part No.? Verify
  { CATAGORY: 'COMMON', productcode : '300942226AA', name: 'WINDSHIELD FRAME ASSY.', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300942227AA', name: 'PASSENGER CHASSIS ASSY.', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300942228AA', name: 'CHARGING PLUG MNTG BOX ASSY PASS', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300942231AA', name: 'PASSENGER BODY ASSY.', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300942232AA', name: 'CANOPY STRUCTURE ASSY.', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300942233AA', name: 'PASS DOOR ASSY - RH', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300942234AA', name: 'PASS DOOR ASSY - LH', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300942235AA', name: 'POWERTRAIN INSPECTION COVER', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300942326AA', name: 'ENGINE FRAME ASSY. (LENTH 633 MM)', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300942358AA', name: 'SECTION BAR FRONT STRIP', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943259AA', name: 'PROFILE BAR SIDE STRIP', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943260AA', name: 'MAIN BATTERY MNTG FRAME ASSY. PASS', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943261AA', name: 'FRONT SHOCK ABSORBER PASS(501)', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943262AA', name: 'FRONT SUSPENSION SPRING PASS(501) back', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943263AA', name: 'DRIVER BACK REST SEAT PASS', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943264AA', name: '4.2X16 FLANGE HEAD SELF TAPING SCREW', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943265AA', name: 'CIRCLIP DIA 11 (EXT) E TYPE', description: null, unit: 'NOS' },
  { CATAGORY: 'COMMON', productcode : '300943266AA', name: 'HAND BRAKE WIRE PASSANGER-4975IL', description: null, unit: 'NOS' },
];

// --- Step 2: Seeding Function (Corrected) ---
async function seedProductTypes() {
  // Assuming productDataRaw is defined above this function in your file
  // with the new structure: { CATAGORY: '...', productcode: '...', name: '...', description: '...', unit: '...' }

  console.log(`Start seeding ${productDataRaw.length} product types...`);
  let successfulCreations = 0;
  let skippedDuplicates = 0;
  let skippedMissingData = 0;
  let failedOther = 0;

  for (let i = 0; i < productDataRaw.length; i++) {
    const item = productDataRaw[i];

    // --- Directly access properties using the NEW keys ---
    const productCode = item.productcode?.trim();
    const name = item.name?.trim();
    // Still need to map 'CATAGORY' from your data to 'category' for the model
    const category = item.CATAGORY?.trim();
    const description = item.description?.trim() || null; // Use description key directly
    const unit = item.unit?.trim();

    // --- Validation using the DIRECT properties ---
    if (!productCode) {
      // Log using the available 'name' if possible, otherwise indicate missing code
      console.warn(`[WARN] Skipping row ${i + 1} due to missing 'productcode'. Name: "${name || 'N/A'}"`);
      skippedMissingData++;
      continue;
    }
    if (!name) {
        // Log using the 'productCode' since 'name' is missing
        console.warn(`[WARN] Skipping row ${i + 1} due to missing 'name'. Code: "${productCode}"`);
        skippedMissingData++;
        continue;
      }
    // Validate the mapped category
    if (!category) {
        console.warn(`[WARN] Skipping row ${i + 1} due to missing 'CATAGORY'. Code: "${productCode}"`);
        skippedMissingData++;
        continue;
      }
    if (!unit) {
        console.warn(`[WARN] Skipping row ${i + 1} due to missing 'unit'. Code: "${productCode}"`);
        skippedMissingData++;
        continue;
      }


    try {
      // --- Use direct item properties in Prisma create ---
      await prisma.productType.create({
        data: {
          warehouseId:'e00c8b53-4797-4a15-95e9-2c7f4f203581',
          name: name,                   // Use direct name
          productcode: productCode,     // Use direct productcode
          description: description,     // Use direct description
          category: category,           // Use mapped category
          unit: unit,                   // Use direct unit
          minStockLevel: 1,             // Default as requested
          maxStockLevel: 10,            // Default as requested
          reorderPoint: null,           // Default as requested
        },
      });
      successfulCreations++;
    //   console.log(`  Created ProductType ${productCode}: ${name}`);
    } catch (error) {
      if (error.code === 'P2002') {
        // Unique constraint violation - Use direct properties in logging
        const target = error.meta?.target ;
        if (target?.includes('productcode')) {
             console.warn(`[WARN] Skipping duplicate ProductType based on productcode: ${productCode} (Name: ${name})`);
        } else if (target?.includes('name')) {
             console.warn(`[WARN] Skipping duplicate ProductType based on name: "${name}" (Code: ${productCode})`);
        } else {
            // Ensure target is an array before joining
            const constraint = Array.isArray(target) ? target.join(', ') : target;
            console.warn(`[WARN] Skipping duplicate ProductType (Constraint: ${constraint}): Code=${productCode}, Name="${name}"`);
        }
        skippedDuplicates++;
      } else {
        // Other errors - Use direct properties in logging
        console.error(`[ERROR] Failed to create ProductType ${productCode} (${name}):`, error);
        failedOther++;
      }
    }
  }

  console.log('\n--- ProductType Seeding Summary ---');
  console.log(`Total items processed: ${productDataRaw.length}`);
  console.log(`Successfully created: ${successfulCreations}`);
  console.log(`Skipped (Duplicates): ${skippedDuplicates}`);
  console.log(`Skipped (Missing Data): ${skippedMissingData}`);
  console.log(`Failed (Other Errors): ${failedOther}`);
  console.log('ProductType seeding finished.');
}

// --- REMEMBER TO KEEP THE REST OF YOUR SCRIPT ---
// (The PrismaClient import, the productDataRaw array, the main execution function)
// --- Step 3: Execute Seeding ---
async function main() {
  console.log('Connecting to database...');
  await prisma.$connect();
  console.log('Database connected. Starting ProductType seed process...');
  try {
      await seedProductTypes();
  } catch (e) {
      console.error('[CRITICAL] An error occurred during ProductType seeding:', e);
      process.exit(1);
  } finally {
      console.log('Disconnecting from database...');
      await prisma.$disconnect();
      console.log('Database disconnected.');
  }
}

main();