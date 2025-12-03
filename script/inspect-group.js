// File: inspect-group.js
// Purpose: A powerful diagnostic tool to inspect the data structure being built from the XML.

const fs = require('fs').promises;
const xml2js = require('xml2js');
const util = require('util'); // Used for printing large objects clearly

const XML_FILE_PATH = './DayBook.xml';

async function inspectXmlDataStructure() {
    console.log(`[INSPECT] Starting full inspection of: ${XML_FILE_PATH}`);

    // --- Part 1: Read and Parse the File ---
    let fileBuffer = await fs.readFile(XML_FILE_PATH);
    let encoding = 'utf16le';
    fileBuffer = fileBuffer.slice(2);
    const xmlString = fileBuffer.toString(encoding);

    const parser = new xml2js.Parser({
        explicitChildren: true,
        preserveChildrenOrder: true,
        charkey: '_',
    });
    const parsedXml = await parser.parseStringPromise(xmlString);
    const allTags = parsedXml.ENVELOPE?.$$ ?? [];
    if (allTags.length === 0) {
        console.error('[INSPECT] Could not find <ENVELOPE> tag or it is empty.');
        return;
    }

    // --- Part 2: Structure the Data (Using the same logic we are debugging) ---
    const groupedRecords = [];
    let currentGroup = null;

    for (const tag of allTags) {
        const tagName = tag['#name'];
        const tagContent = (tag._ ?? '').trim();

        if (tagName === 'DBCBUYERNAME' && tagContent) {
            if (currentGroup) groupedRecords.push(currentGroup);
            currentGroup = {
                details: { DBCBUYERNAME: tagContent },
                productNames: [],
                productQuantities: []
            };
        } else if (currentGroup && tagName === 'DBCFIXED') {
            const partyName = (tag.DBCPARTY[0]?._ ?? '').trim();
            if (partyName) {
                currentGroup.productNames.push(partyName);
            }
        } else if (currentGroup && tagName === 'DBCQTY' && tagContent) {
            currentGroup.productQuantities.push(tagContent);
        } else if (currentGroup && tagContent) {
            if (!currentGroup.details[tagName]) {
                currentGroup.details[tagName] = tagContent;
            }
        }
    }
    if (currentGroup) groupedRecords.push(currentGroup);

    // --- Part 3: The Comprehensive Report ---
    console.log(`\n[INSPECT] Total vendor groups structured: ${groupedRecords.length}`);
    console.log('--------------------------------------------------------------------------');
    console.log('                 GROUP SUMMARY REPORT');
    console.log(' This report shows what the script has gathered for each vendor group.');
    console.log('--------------------------------------------------------------------------');

    for (let i = 0; i < groupedRecords.length; i++) {
        const group = groupedRecords[i];
        const vendorName = group.details.DBCBUYERNAME || '!! NO VENDOR NAME !!';
        const partyCount = group.productNames?.length || 0;
        const qtyCount = group.productQuantities?.length || 0;

        // Highlight problematic groups where counts are zero or mismatched
        const highlight = (partyCount === 0 || qtyCount === 0) ? ' <--- PROBLEM?' : '';
        
        console.log(`[Group #${i + 1}] Vendor: ${vendorName.padEnd(40)} | Product Names Found: ${partyCount} | Quantity Tags Found: ${qtyCount}${highlight}`);
    }

    // --- Part 4: Detailed View for a Specific Vendor ---
    const targetGroup = groupedRecords.find(g => g.details.DBCBUYERNAME === 'API Motors Pvt Ltd.');

    if (targetGroup) {
        console.log('\n--------------------------------------------------------------------------');
        console.log('          DETAILED INSPECTION FOR: "API Motors Pvt Ltd."');
        console.log('--------------------------------------------------------------------------');
        console.log(util.inspect(targetGroup, { showHidden: false, depth: null, colors: true }));
        console.log('--------------------------------------------------------------------------');
    } else {
        console.log('\n[INSPECT] FAILED: Could not find the specific group for "API Motors Pvt Ltd." for detailed inspection.');
    }
}

inspectXmlDataStructure().catch(error => {
    console.error("\n[INSPECT] A critical error occurred during inspection:");
    console.error(error);
});