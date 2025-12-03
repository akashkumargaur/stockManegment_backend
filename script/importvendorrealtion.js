// File: importvendorrealtion.js

const { PrismaClient } = require('@prisma/client');
const fs = require('fs').promises;
const xml2js = require('xml2js');

const prisma = new PrismaClient();

// --- CONFIGURATION ---
const XML_FILE_PATH = './DayBook.xml';
const WAREHOUSE_ID = 'e00c8b53-4797-4a15-95e9-2c7f4f203581';

// --- HELPER FUNCTIONS (Unchanged) ---
function parseQuantityAndUnit(qtyString) {
  if (!qtyString) return { quantity: null, unit: null };
  const match = qtyString.match(/(\d+)\s*(.*)/);
  if (match) {
    return { quantity: parseInt(match[1], 10), unit: match[2].trim() || 'unit' };
  }
  return { quantity: null, unit: qtyString.trim() };
}

function extractEmail(text) {
  if (!text) return null;
  const match = text.match(/[\w\.-]+@[\w\.-]+\.\w+/);
  return match ? match[0] : null;
}

function generateConsistentCode(prefix, name) {
    if (!name) return `${prefix}-UNKNOWN`;
    const slug = name.toUpperCase().replace(/[^A-Z0-9]/g, '');
    return `${prefix}-${slug}`;
}

// --- MAIN IMPORT FUNCTION ---
async function importSuppliersFromXml() {
  console.log(`Starting import from: ${XML_FILE_PATH}`);
  
  let fileBuffer = await fs.readFile(XML_FILE_PATH);
  let encoding = 'utf16le';
  fileBuffer = fileBuffer.slice(2);
  const xmlString = fileBuffer.toString(encoding);
  
  const parser = new xml2js.Parser({
      explicitChildren: true, preserveChildrenOrder: true, charkey: '_',
  });
  const parsedXml = await parser.parseStringPromise(xmlString);
  const allTags = parsedXml.ENVELOPE?.$$ ?? [];
  if (allTags.length === 0) {
      console.error('Could not find <ENVELOPE> tag or it is empty.');
      return;
  }
  
  // --- FINAL, ROBUST DATA STRUCTURING LOGIC ---
  const groupedRecords = [];
  let currentGroup = null;

  for (const tag of allTags) {
      const tagName = tag['#name'];
      
      // The trigger for a new vendor group is a <DBCBUYERNAME> with content.
      if (tagName === 'DBCBUYERNAME' && tag._ && tag._.trim()) {
          if (currentGroup) groupedRecords.push(currentGroup);
          currentGroup = { 
              details: { DBCBUYERNAME: tag._.trim() },
              DBCPARTY_names: [],
              DBCQTY_values: []
          };
      } 
      else if (currentGroup) {
          // --- THIS IS THE CORRECTED LOGIC ---
          if (tagName === 'DBCFIXED' && tag.$$) {
              // Find the DBCPARTY child tag within the DBCFIXED's children ($$) array
              const partyChild = tag.$$.find(child => child['#name'] === 'DBCPARTY');
              const partyName = (partyChild?._ ?? '').trim();
              if (partyName) {
                  currentGroup.DBCPARTY_names.push(partyName);
              }
          }
          // --- END OF CORRECTION ---
          else if (tag._ && tag._.trim()) {
              const tagContent = tag._.trim();
              if (tagName === 'DBCQTY') {
                  currentGroup.DBCQTY_values.push(tagContent);
              } 
              else if (!currentGroup.details[tagName]) {
                  currentGroup.details[tagName] = tagContent;
              }
          }
      }
  }
  if (currentGroup) groupedRecords.push(currentGroup);
  // --- END OF DATA STRUCTURING ---

  console.log(`Structured ${groupedRecords.length} vendor groups from XML. Now importing to DB...`);
  
  const summary = {
      vendors: { created: 0, updated: 0, failed: 0 },
      products: { created: 0, updated: 0, failed: 0 },
      links: { created: 0, updated: 0, failed: 0 },
  };

  for (const group of groupedRecords) {
    const vendorName = group.details.DBCBUYERNAME;
    if (!vendorName) {
        summary.vendors.failed++;
        continue;
    }
    
    console.log(`--- Processing Vendor Group: ${vendorName} ---`);
    const vendorCode = generateConsistentCode('VDR', vendorName);
    let currentVendorDbRecord = null;
    
    try {
        const email = extractEmail(group.details.DBCPARTYADDRESS);
        const existingVendor = await prisma.vendor.findUnique({ where: { vendorCode } });
        currentVendorDbRecord = await prisma.vendor.upsert({
            where: { vendorCode },
            update: { vendorName, vendorAddress: group.details.DBCBUYERADDRESS, vendorGST: group.details.DBCGSTIN, email },
            create: { vendorCode, vendorName, warehouseId: WAREHOUSE_ID, vendorAddress: group.details.DBCBUYERADDRESS, vendorGST: group.details.DBCGSTIN, email }
        });
        if (existingVendor) summary.vendors.updated++; else summary.vendors.created++;
        console.log(`  [OK] Upserted Vendor: ${vendorName}`);
    } catch(e) {
        summary.vendors.failed++;
        console.error(`  [FAIL] Could not upsert vendor ${vendorName}:`, e);
        continue;
    }
    
    // The first DBCPARTY name belongs to the vendor. The rest are products.
    const productNames = group.DBCPARTY_names.slice(1);
    // The first DBCQTY belongs to the vendor's total. The rest are for products.
    const productQuantities = group.DBCQTY_values.slice(1);

    for (let i = 0; i < productNames.length; i++) {
        const productName = productNames[i];
        const productQty = productQuantities[i] || null;

        console.log(`  -> Processing Product: ${productName} | Qty: ${productQty || 'N/A'}`);
        try {
            const { unit } = parseQuantityAndUnit(productQty);
            const productCode = generateConsistentCode('PROD', productName);
            const existingProduct = await prisma.productType.findUnique({ where: { productcode: productCode } });

            const productType = await prisma.productType.upsert({
                where: { productcode: productCode },
                update: { name: productName, unit: unit || 'unit' },
                create: { warehouseId: WAREHOUSE_ID, name: productName, productcode: productCode, unit: unit || 'unit', category: 'Imported', description: `Imported from XML for vendor ${vendorName}` }
            });

            if (existingProduct) summary.products.updated++; else summary.products.created++;
            console.log(`    [OK] Upserted ProductType: ${productName}`);

            const existingLink = await prisma.productSupplier.findUnique({
                where: { vendorId_productTypeId: { vendorId: currentVendorDbRecord.id, productTypeId: productType.id } }
            });
            await prisma.productSupplier.upsert({
                where: { vendorId_productTypeId: { vendorId: currentVendorDbRecord.id, productTypeId: productType.id } },
                update: {}, create: { vendorId: currentVendorDbRecord.id, productTypeId: productType.id }
            });
            if (existingLink) summary.links.updated++; else summary.links.created++;
            console.log(`    [OK] Linked Vendor and Product`);
        } catch (e) {
            summary.products.failed++;
            console.error(`  [FAIL] Could not process product ${productName}:`, e);
        }
    }
  }

  // Final Summary
  console.log('\n----------------------------------');
  console.log('      XML IMPORT SUMMARY');
  console.log('----------------------------------');
  console.log(`Vendors Created:  ${summary.vendors.created}`);
  console.log(`Vendors Updated:  ${summary.vendors.updated}`);
  console.log(`Vendors Failed:   ${summary.vendors.failed}`);
  console.log('---');
  console.log(`Products Created: ${summary.products.created}`);
  console.log(`Products Updated: ${summary.products.updated}`);
  console.log(`Products Failed:  ${summary.products.failed}`);
  console.log('---');
  console.log(`New Links Created: ${summary.links.created}`);
  console.log(`Existing Links Verified: ${summary.links.updated}`);
  console.log('----------------------------------');
}

// MAIN EXECUTION BLOCK
async function main() {
    console.log('Connecting to database...');
    await prisma.$connect();
    console.log('Database connected.');
    try {
        await importSuppliersFromXml();
    } catch (e) {
        console.error('A critical error occurred during the import process:', e);
        process.exit(1);
    } finally {
        console.log('Disconnecting from database...');
        await prisma.$disconnect();
        console.log('Database disconnected.');
    }
}

main();