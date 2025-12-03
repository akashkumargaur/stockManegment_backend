const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// --- Complete Transcribed Data ---
// !! PLEASE REVIEW THIS CAREFULLY FOR ACCURACY !!
const vendorDataRaw = [
  { vendorName: 'G S Enterprises', address: '1957, Air Force colony , Faridabad 121005 Haryana', accountDetailsRaw: 'NA' },
  { vendorName: 'Hitachi Astemo India pvt.ltd', address: 'Gut no. 1279, 10th Mile Milkat No. 1258-A Vadakke Pune 412308 Maharashtra', accountDetailsRaw: 'NA' },
  { vendorName: 'Kasuyra GPP Auto products pvt.ltd', address: 'Meerut Road Industrial area Uttar Pradesh', accountDetailsRaw: 'NA' },
  { vendorName: 'Valiant Alu cast Technology Pvt.ltd', address: 'Gat no. 247 Hatkanangle – Kamboj Road a/p – Alate 410109 Dist. Kolhapur Maharashtra', accountDetailsRaw: 'NA' },
  { vendorName: 'Bharat mechatronics', address: 'Gut no. 650 , Sant sav tamali Nagar Moshi telco road borhadewadi , Moshi Pune 412105', accountDetailsRaw: 'NA' },
  { vendorName: 'Vijay Tyres', address: 'Shop no. 83-84 P. no. 94 , Main Ajmer road Tagore Nager Jaipur', accountDetailsRaw: 'HDFC Bank, 50200082224377 fisci HDFC0008810' },
  { vendorName: 'Shivalik Industries', address: '5A S.S., M.I.E 20/2 Mathura Road Faridabad Haryana', accountDetailsRaw: 'Punjab national bank, 016002100065165, PUNB0016700' },
  { vendorName: 'Green fit Industries LLP', address: 'Gata no. 39 Kunderki Bypass, Hasanpura Patti, , Bilari Moradabad- 244411 (UP)', accountDetailsRaw: 'HDFC BANK, HDFC0000440, 50200073882374' },
  { vendorName: 'SENSING TECHNOLOGY PVT.LTD', address: '18-C KANDIVALI IND. EST CHARKOP KANDIVALI WEST MUMBAI 400067', accountDetailsRaw: 'NA' },
  { vendorName: 'Moulders Shriram India pvt.ltd', address: 'plot no. C-47 and C-48 MIDC Area Baramati Pune Maharashtra 413133', accountDetailsRaw: 'NA' },
  { vendorName: 'Kayge Foam pvt.ltd', address: 'D26, MIDC AREA, Baramati Dist. Pune – 413133 Maharashtra', accountDetailsRaw: 'Kotak Mahindra bank , 7611441825, KKBK0000271' },
  { vendorName: 'Indian Material Handling Crop', address: 'F-537, Road no. 1D vki Area, Jaipur – 302013', accountDetailsRaw: 'NA' },
  { vendorName: 'Steel strips wheels ltd', address: 'village Somal heri/Leh"ll, P.O. Dapper Ambala Chandigarh Road. SAS Nagar – 140506, Punjab', accountDetailsRaw: 'HDFC BANK RAMGHAT ROAD ALIGARH , 19377610000251, HDFC0000380' },
  { vendorName: 'Pavna Industries Ltd', address: 'Unit 3rd 9th KM GT Road – Village Bhankari Aligarh – 202001', accountDetailsRaw: 'HDFC BANK, 50200051730486, HDFC0001466 First Floore, Sector 14 Faridabad' },
  { vendorName: 'Prakant Electronics pvt. Ltd', address: '58 SMIE. 20/2 Mathura Road Faridabad', accountDetailsRaw: 'HDFC BANK, 50200051730486, HDFC0001466' }, // Verify duplicate account
  { vendorName: 'Hindustan Glass Works Ltd', address: 'G.T. Road , Bamrauli Prayag Raj (UP) 211012', accountDetailsRaw: 'State Bank Of India , 10878532704, SBIN0004523' },
  { vendorName: 'Freyes Polymer Pvt.ltd', address: '172 Chinchwadgaon, AGA Industries Compound, Pune 411033 Maharashtra', accountDetailsRaw: 'NA' },
  { vendorName: 'Thacker Rubber & Allied Industries pvt.ltd', address: 'C-34 M I D C , Ahmednagar Maharashtra 414111', accountDetailsRaw: 'NA' },
  { vendorName: 'Bharat Hardware Store', address: 'Shop no. 31, D-1 Sanjay Colony, Sector 23-24, Main Road Faridabad – 121005', accountDetailsRaw: 'HDFC BANK , 00862320001756, HDFC0000086 Andheri EAST' },
  { vendorName: 'A.J. Auto pvt ltd', address: 'H-110, Ansa Industrial Estate Saki Vihar road, Andheri (E), Mumbai Maharashtra – 400072', accountDetailsRaw: 'NA' },
  { vendorName: 'Fitwell Fastners', address: 'plot no. – 296, Sector -6 IMT Manesar, Gurgaon (HR)', accountDetailsRaw: 'NA' },
  { vendorName: 'Dunung Industries pvt.ltd', address: 'Gat no. 640/B S.NO. 135. AT Post Kushira Tal Panhala. Dist. Kolhapur 416129 Maharashtra', accountDetailsRaw: 'PNB , 09974015006716 , PUNB0099710 JAIPUR CHITRAKOOT' },
  { vendorName: 'Genome Corporation', address: '706 Love Kush Marg Sanganer Road', accountDetailsRaw: 'HDFC BANK , 50200057700798, HDFC0005141' },
  { vendorName: 'Industrial power controls (JPR)', address: 'Shop no. 72, new Aatish market , Mansarovar, Jaipur – 302020', accountDetailsRaw: 'NA' },
  { vendorName: 'Green fuel Energy Solution pvt.ltd', address: 'Plot no. 131, Sector -5 IMT Manesar 122050 Gurgaon (HR)', accountDetailsRaw: 'NA' },
  { vendorName: 'Haryana Industries plant-III', address: 'Plot no. 83, sector -8 IMT Manesar Gurgaon (HR)', accountDetailsRaw: 'HDFC BANK, 50200066359683, HDFC0000391' },
  { vendorName: 'BG LI-IN Electricals ltd', address: 'plot no. M -13, MIDC Industrial area Waluj Aurangabad 431136', accountDetailsRaw: 'NA' },
  { vendorName: 'SAP Swiss Electric private ltd', address: '3 SSI Co-Op Industrial Area G T K Road Delhi 110033', accountDetailsRaw: 'HDFC BANK, 50200022529713, HDFC0000348' },
  { vendorName: 'Ahuja Motors', address: '966, Hamilton Road, Kashmere gate, Delhi – 110006', accountDetailsRaw: 'NA' },
  { vendorName: 'Rajoria Tyres', address: 'Shop no. 7, Ricco compound Opp road no. 12, VKI Sikar road Jaipur', accountDetailsRaw: 'Hdfc Bank, 07072020000308, HDFC0000707' },
  { vendorName: 'J.P Enterprises', address: 'Plot no. F-20 MIDC Stapor Nashik -422007 Maharashtra', accountDetailsRaw: 'NA' },
  { vendorName: 'Impex Auto Corporation', address: 'Firozpur\\ Approach Road Rajena Chhapi Vad gam Banas kantha Gujrat', accountDetailsRaw: 'BNB, 07681132000486, PUNB0076810' },
  { vendorName: 'Shiv Screw (Cold Forging Industrial Fasteners)', address: 'Head Office : 94, Wazirpur Road, Nehar Par, Faridabad – 121002', accountDetailsRaw: 'NA' },
  { vendorName: 'Garg Automobiles', address: '21/1381, Nawala,Karol Bagh New Delhi – 110005', accountDetailsRaw: 'NA' },
  { vendorName: 'Klassic Wheels Ltd', address: 'Unit II, Plot no. E-7&E-8, Nager – Manmad Road MIDC Ahmednagar Maharashtra – 414111', accountDetailsRaw: 'KARUR VYSYA BANK, 4204135000002862,KVBL0004204 AND ANDHRA BANK, 284613100000274,ANDB0002846' },
  { vendorName: 'Sushant Industries', address: 'Near Keshar Gulab Mangal Karyalya Station Road Ahmednagar Maharashtra 414001', accountDetailsRaw: 'Deutsche Bank,000030071780019,DEUT0784PBC' },
  { vendorName: 'Taneja Enterprises', address: '547-C, Sector-37,, Pace City II Gurgaon (Haryana)-122001', accountDetailsRaw: 'NA' },
  { vendorName: 'Y.K. Industries', address: 'Plot no. 6, Jeevan Nagar, Guanache, Ballabgarh-121004, Faridabad (HR)', accountDetailsRaw: 'NA' },
  { vendorName: 'Iobot Technologies India pvt.ltd', address: 'B102 Shreenand Classic Rahatani, Pune Maharashtra 411017', accountDetailsRaw: 'SBI, 62261449729, SBIN0021495' },
  { vendorName: 'Gulati Auto Electric Pvt.ltd', address: 'A-21/16, Nariana Industrial Area, Phase-II, New Delhi – 110028', accountDetailsRaw: 'NA' },
  { vendorName: 'Accord power Conversion pvt.ltd', address: 'Plot no. 56,57 IDA Phase II, Chetlapalli, Medchal-Malkajgiri Dist. Hyderabad, Telangana -500051', accountDetailsRaw: 'State Bank Of India , 32219069989, SBIN0013913' },
  { vendorName: 'Autofit Pvt.ltd', address: 'Plot no. 40-41, Sector-4 IMT Manesar, Gurgaon-122050', accountDetailsRaw: 'NA' },
  { vendorName: 'Karo Colls Pvt.ltd', address: 'Plot no. A-53, Ricco Industrial Area kahrani, Bhiwandi, Alwar, 301019', accountDetailsRaw: 'ICICI Bank, 683505602531, ICIC0006835 and IDBI Bank,IBKL0000058, 0058102000064585' },
  { vendorName: 'National Bearing House', address: 'Jawari Kunj, Upper Chopasani Road, Jodhpur, 342001 Rajasthan', accountDetailsRaw: 'Hdfc Bank, 00902320004355, HDFC0000090' },
  { vendorName: 'Medic Industries', address: 'H-1-584, Ricco Industrial area, Chopanki Bhiwadi , Rajasthan, 301019', accountDetailsRaw: 'NA' },
  { vendorName: 'Apex Seals', address: 'V.P.O Kachhwa, Dist. Karnal-132116 (HR)', accountDetailsRaw: 'NA' },
  { vendorName: 'Atop Fasteners pvt.ltd', address: 'Unit -II C-162, Phase-8B, Industrial area, Mohali 160071 Panjab', accountDetailsRaw: 'NA' },
  { vendorName: 'Advik Autocomp pvt.ltd', address: 'Phase 1, plot no.191,Sector – 3, HSIIDC Ground Cehtre, Imt Bawal, Rewari (HR)', accountDetailsRaw: 'HDFC Bank, 50200068667347, Ifsc HDFC0000589' },
  { vendorName: 'System and renewable control', address: '453,Gandhi Kutir, RHB Bhiwadi, 301019', accountDetailsRaw: 'ICICI Bank, 151551000002, ICIC0001515' },
  { vendorName: 'Pabla Bearings Ltd', address: '81/B, Bhai Himmat Singh Nagar Dugri, Ludhiana – 141013', accountDetailsRaw: 'NA' },
  { vendorName: 'Syndicate Wiper System pvt.ltd', address: '8/9, new Delhi Industrial area Estate, office Mahakal caves road, Andheri(E), Mumbai 400093, Maharashtra', accountDetailsRaw: 'NA' },
  { vendorName: 'Chheda Electricals & electronics pvt ltd', address: '30, KIE indl area Mundiyakni 247670 tehsil Roorkee, Uttarkhand', accountDetailsRaw: 'Bank of Maharashtra, 60146798142, MAHB0000340' },
  { vendorName: 'Thanusar enterprises', address: 'Sector 10 plot no. 4/50 Opp, times of india pcntda, Bhasuri Pune 411026', accountDetailsRaw: 'HDFC Bank, 50200070101803, HDFC0001466' },
  { vendorName: 'PMG Polymers pvt.ltd', address: 'plot no. T-165 /13. Opp Trishul Garage, T-Block, MIIDC Bhasuri, Pune 411026', accountDetailsRaw: 'The Baramati Shakari bank, 017000700000126, BARA0000017' },
  { vendorName: 'Shubham Engineering works', address: 'plot no. 46-47, Shubham complex, Gali no. 6 Krishana colony sector – 25 Faridabad 121004', accountDetailsRaw: 'NA' },
  { vendorName: 'unity enterprises', address: 'plot no. w-21,MIIDC. Behind BSNL office Baramati Dist-Pune 413133', accountDetailsRaw: 'NA' },
  { vendorName: 'D.R Industries', address: 'Flat no.7 Rushikesh Housing society midc Baramati, Pune 413102', accountDetailsRaw: 'NA' },
  { vendorName: 'Nishiki India pvt.ltd', address: 'Sagar Complex Godown no. 1-2 gala no 12,13,14,&15 owali village Bhiwandi Thane- 421302', accountDetailsRaw: 'NA' },
  { vendorName: 'Match well Engineering pvt.ltd – Unit-I', address: 'Gat no. 165, Nigri – Talwandi road, near Kesav mangal karyalay, Triveni Nagar, talawade pune-411062', accountDetailsRaw: 'Axis bank 919030075754282, UTIB0003604' },
  { vendorName: 'Pacoline industries pvt.ltd', address: '21/1 Hadapsar Industrial Estate, Hadapsar, Pune, Maharashtra 411013', accountDetailsRaw: 'NA' },
  { vendorName: 'Steel indie pvt.ltd', address: 'plot no. 19,27,28,45, Chh Shahu co-op ind, estate ltd agar Bhag, Sharol (Jaysingh) dist. Kolhapur 222155', accountDetailsRaw: 'NA' },
  { vendorName: 'Marathwada Auto Compo pvt.ltd', address: 'Unit 3rd K22,K23 MIDC Industrial Area Waluj Aurangabad – 431136', accountDetailsRaw: 'NA' },
  { vendorName: 'Tushar Industries (23-24)', address: 'Plot no. A-120, Five Star, M.I.D.C Kagal, Dist -Kolhapur, 416216 Maharashtra', accountDetailsRaw: 'Kotak Mahindra bank, 02042090002584, KKBK0000204' },
  { vendorName: 'Galactic Electric Pvt.ltd', address: 'Gate no. 1143/A, Shinde wadi - Palshi Road, Shirwad, Tal-Kandala, Dist-Satara, 412801', accountDetailsRaw: 'NA' },
  { vendorName: 'Vi-Son Control Cable Pvt Ltd', address: 'First Floor 204 (5) 1, Hingral Industrial Area Attiawad Dabhel Daman – 396210', accountDetailsRaw: 'HSBC, 054-741103-001,HSBC011005' },
  { vendorName: 'Ashish Automotives Pvt Ldt', address: 'Kataria Potteries Complex Daultabad, Road Industrial Area Gurugram (HR) 122001', accountDetailsRaw: 'NA' },
  { vendorName: 'Aarvi Shinx india pvt.ltd', address: 'Plot no-79, Pocket G, Sector -4, DSIIDC Bawana Industrial Area New Delhi- 110039', accountDetailsRaw: 'NA' },
  { vendorName: 'Diamond International pvt ltd', address: '4, Sector -4, IMT Manesar, Gurgaon – 122051, Regd. Office:- A-9, maya Puri Industrial Area, phase-2 new delhi', accountDetailsRaw: 'ICICI Bank,135205000885,ICIC0001352' },
  { vendorName: 'JGD Engineering Solution pvt.ltd', address: 'Plot no. 88, Sector -8 IMT Manesar Gurgaon (HR)', accountDetailsRaw: 'NA' },
  { vendorName: 'Av light Automotive pvt.ltd', address: 'plot no. 1 phase 6, IMT- Manesar Gurgaon', accountDetailsRaw: 'NA' },
  { vendorName: 'Unique Coaters', address: 'Plot no. 809, Sector-58, Ballanger, Faridabad', accountDetailsRaw: 'NA' },
  { vendorName: 'API Motors Pvt.ltd', address: 'Kasra no. 195 Raipur Industrial Area bhagwanpur, Roorkee Haridwar 247661', accountDetailsRaw: 'NA' },
  { vendorName: 'Kube AutoTech pvt.ltd', address: 'Khewat no. 752, khata no. 851, Kila no. 94//9/3/2 (5-0), 10(8-0) Akbarpur Barota, Janti Kalan Sonipat, HR', accountDetailsRaw: 'NA' }
];


// --- Parsing Function (Improved) ---
function parseAccountDetails(detailsString) {
  if (!detailsString || typeof detailsString !== 'string' || detailsString.trim().toUpperCase() === 'NA') {
    return { bankName: null, accountNumber: null, ifscCode: null };
  }

  // Normalize: remove extra spaces, handle variations, standardise separators
  let cleanedString = detailsString.replace(/,/g, ' ').replace(/\s+/g, ' ').trim();
  let bankName = null;
  let accountNumber = null;
  let ifscCode = null;

  // --- Strategy 1: Find IFSC first (most standard format) ---
  const ifscMatch = cleanedString.match(/([A-Z]{4}0[A-Z0-9]{6})\b/i);
  if (ifscMatch) {
    ifscCode = ifscMatch[0].toUpperCase();
    cleanedString = cleanedString.replace(ifscCode, '').trim();
  }

  // --- Strategy 2: Find Account Number (long sequences of digits) ---
  // Prioritize longer sequences, avoid splitting potential IFSC parts if not found yet
  const accNumMatches = cleanedString.match(/\b(\d{9,18})\b/g); // Find all potential account numbers
  if (accNumMatches && accNumMatches.length > 0) {
      // Sort by length descending to pick the longest likely account number
      accNumMatches.sort((a, b) => b.length - a.length);
      accountNumber = accNumMatches[0];
      cleanedString = cleanedString.replace(accountNumber, '').trim();

      // If IFSC wasn't found, check if a part of the remaining string looks like IFSC
      if (!ifscCode) {
          const potentialIfscMatch = cleanedString.match(/([A-Z]{4}0[A-Z0-9]{6})\b/i);
           if (potentialIfscMatch) {
               ifscCode = potentialIfscMatch[0].toUpperCase();
               cleanedString = cleanedString.replace(ifscCode, '').trim();
           }
      }
  }

  // --- Strategy 3: What's left is likely the Bank Name (with potential noise) ---
  // Remove common noise words and standardize common bank names
  bankName = cleanedString
    .replace(/\b(bank|ltd|limited|pvt|fisci|ifsc|and|branch|road)\b/gi, '') // Remove common noise/suffixes
    .replace(/sbi\b/gi, 'State Bank Of India') // Standardize common names
    .replace(/pnb\b/gi, 'Punjab National Bank')
    .replace(/bnb\b/gi, 'Bank Of Baroda') // Assuming BNB is Bank of Baroda
    .replace(/\s+/g, ' ') // Consolidate spaces
    .trim();

   // Handle cases where multiple banks might have been listed initially
   // Take the most significant remaining part before potential conjunctions were removed
   const nameParts = bankName.split(' ').filter(part => part.length > 1); // Filter out single letters/noise
   bankName = nameParts.join(' ');

   // If after all this, bank name is empty, set to null
   if (bankName === '') {
       bankName = null;
   }

   // --- Sanity Checks / Edge Cases ---
   // If we only found one piece of information, it might be wrongly assigned
   if (bankName && !accountNumber && !ifscCode && /^\d{9,18}$/.test(bankName)) {
       accountNumber = bankName; // It was probably the account number
       bankName = null;
   } else if (bankName && !accountNumber && !ifscCode && /^[A-Z]{4}0[A-Z0-9]{6}$/i.test(bankName)) {
       ifscCode = bankName.toUpperCase(); // It was probably the IFSC
       bankName = null;
   }
   // Add more checks if needed based on observed parsing errors

    // Handle multiple banks explicitly - take first found set for now
    // Example: 'KARUR VYSYA BANK 4204135000002862 KVBL0004204 AND ANDHRA BANK 284613100000274 ANDB0002846'
    // The current logic will likely extract the first set (Karur Vysya). This might need adjustment
    // depending on business requirements (e.g., store all, prompt user, etc.)

  return {
    bankName: bankName || null,
    accountNumber: accountNumber || null,
    ifscCode: ifscCode || null,
  };
}

// --- Seeding Function ---
async function seedVendors() {
  console.log(`Start seeding ${vendorDataRaw.length} vendors...`);
  let successfulCreations = 0;
  let failedCreations = 0;

  const allVendorData = [];

  for (let i = 0; i < vendorDataRaw.length; i++) {
    const vendorRaw = vendorDataRaw[i];

    // --- Generate Vendor Code (IMPORTANT: Review this logic) ---
    const vendorCode = `VDR-${String(i + 1).padStart(3, '0')}`;
    // console.log(`Processing: ${vendorRaw.vendorName} (Code: ${vendorCode})`);

    // --- Parse Account Details ---
    const accountInfo = parseAccountDetails(vendorRaw.accountDetailsRaw);
    // Log if parsing seems problematic for complex strings
    if (vendorRaw.accountDetailsRaw && vendorRaw.accountDetailsRaw.length > 30 && (!accountInfo.accountNumber || !accountInfo.ifscCode)) {
        // console.warn(`  [Potential Parse Issue] Raw: "${vendorRaw.accountDetailsRaw}" -> Parsed: Bank=${accountInfo.bankName}, Acc=${accountInfo.accountNumber}, IFSC=${accountInfo.ifscCode}`);
    }

    const vendorRecord = {
          warehouseId:'e00c8b53-4797-4a15-95e9-2c7f4f203581',
        vendorName: vendorRaw.vendorName,
        vendorCode: vendorCode, // Using generated code
        vendorGST: null,        // GST not available in image
        vendorAddress: vendorRaw.address ? vendorRaw.address.trim() : null,
        bankName: accountInfo.bankName,
        accountNumber: accountInfo.accountNumber,
        ifscCode: accountInfo.ifscCode,
    };

    allVendorData.push(vendorRecord); // Add to the list for potential batch creation

    // *** Option 1: Create one by one (good for debugging) ***
    try {
       await prisma.vendor.create({ data: vendorRecord });
       successfulCreations++;
       // console.log(`  Created vendor ${vendorCode}: ${vendorRaw.vendorName}`);
    } catch (error) {
        failedCreations++;
        if (error.code === 'P2002' && error.meta?.target?.includes('vendorCode')) {
             console.error(`  Error: Vendor code ${vendorCode} already exists for ${vendorRaw.vendorName}. Skipping.`);
        } else {
            console.error(`  Error creating vendor ${vendorCode} (${vendorRaw.vendorName}):`, error);
        }
        // Decide if you want to stop seeding on error or continue
        // break; // Uncomment to stop on first error
    }

  }

   // *** Option 2: Batch Creation (faster for large datasets, less granular error info) ***
   /*
   if (allVendorData.length > 0) {
       try {
           const result = await prisma.vendor.createMany({
               data: allVendorData,
               skipDuplicates: true, // Skip if vendorCode already exists (adjust if needed)
           });
           console.log(`Batch created ${result.count} vendors.`);
           successfulCreations = result.count;
           failedCreations = allVendorData.length - result.count;
       } catch (error) {
           console.error("Error during batch vendor creation:", error);
           failedCreations = allVendorData.length; // Assume all failed on batch error
       }
   }
   */


  console.log('--- Seeding Summary ---');
  console.log(`Total vendors processed: ${vendorDataRaw.length}`);
  console.log(`Successfully created: ${successfulCreations}`);
  console.log(`Failed/Skipped: ${failedCreations}`);
  console.log('Seeding finished.');
}

// --- Execute Seeding ---
async function main() {
    console.log('Connecting to database...');
    await prisma.$connect();
    console.log('Database connected. Starting seed process...');
    try {
        await seedVendors();
    } catch (e) {
        console.error('An critical error occurred during seeding:', e);
        process.exit(1);
    } finally {
        console.log('Disconnecting from database...');
        await prisma.$disconnect();
        console.log('Database disconnected.');
    }
}

main();