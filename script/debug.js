// File: debug.js

const fs = require('fs').promises;
const xml2js = require('xml2js');

const XML_FILE_PATH = './DayBook.xml'; // Make sure this path is correct

async function debugXmlParser() {
    console.log(`[DEBUG] Starting debug run for: ${XML_FILE_PATH}`);

    // --- Part 1: Read the file (This part is working) ---
    let fileBuffer = await fs.readFile(XML_FILE_PATH);
    let encoding = 'utf16le'; // We know this from the previous run
    fileBuffer = fileBuffer.slice(2); // Remove the UTF-16 LE BOM
    const xmlString = fileBuffer.toString(encoding);
    
    const parser = new xml2js.Parser({
        explicitChildren: true,
        preserveChildrenOrder: true,
        charkey: '_',
    });
    const parsedXml = await parser.parseStringPromise(xmlString);
    const allTags = parsedXml.ENVELOPE?.$$ ?? [];

    console.log(`[DEBUG] Found ${allTags.length} total tags inside <ENVELOPE>`);
    if (allTags.length === 0) {
        console.log('[DEBUG] SCRIPT STOPPED: No tags were found inside the <ENVELOPE> tag.');
        return;
    }

    // --- Part 2: The Grouping Logic with Heavy Debugging ---
    const groupedRecords = [];
    let currentGroup = null;

    // We will only loop through the first 50 tags to keep the log readable
    for (let i = 0; i < Math.min(allTags.length, 50); i++) {
        const tag = allTags[i];
        const tagName = tag['#name'];
        console.log(`\n[DEBUG] Processing Tag #${i + 1}: <${tagName}>`);

        if (tagName === 'DBCFIXED') {
            const dateContent = tag.DBCDATE[0]?._ ?? '';
            const date = dateContent.trim();
            
            console.log(`[DEBUG]   This is a <DBCFIXED> tag.`);
            console.log(`[DEBUG]   Raw date content found: "${dateContent}"`);
            console.log(`[DEBUG]   Trimmed date content: "${date}"`);

            if (date) {
                console.log("[DEBUG]   ✅ Condition 'if (date)' is TRUE. This should be a new vendor group marker.");
                if (currentGroup) {
                    console.log("[DEBUG]   Saving the previously completed group.");
                    groupedRecords.push(currentGroup);
                }
                currentGroup = { details: {}, sourceTagIndex: i + 1 };
                console.log("[DEBUG]   🚀 NEW GROUP CREATED. 'currentGroup' is now an object.");
            } else {
                console.log("[DEBUG]   ❌ Condition 'if (date)' is FALSE.");
            }
        }

        if (!currentGroup) {
            console.log("[DEBUG]   - Skipping tag accumulation because 'currentGroup' is still null.");
            continue;
        }

        // If we reach here, it means we are inside a group.
        console.log(`[DEBUG]   -> Accumulating data for the group that started at Tag #${currentGroup.sourceTagIndex}.`);
        const tagContent = tag._ ? tag._.trim() : null;
        if(tagContent) {
           console.log(`[DEBUG]      -> Storing value: "${tagContent}" for tag <${tagName}>`);
        }
    }

    if (currentGroup) {
        console.log("\n[DEBUG] Loop finished. Saving the final group.");
        groupedRecords.push(currentGroup);
    }

    // --- Part 3: The Final Report ---
    console.log('\n--------------------------');
    console.log('    DEBUGGER SUMMARY');
    console.log('--------------------------');
    console.log(`Total vendor groups structured: ${groupedRecords.length}`);
    if (groupedRecords.length > 0) {
        console.log('This means the grouping logic is now working!');
    } else {
        console.log('This confirms no groups were created, and the problem is in the logic above.');
    }
    console.log('--------------------------');
}

debugXmlParser().catch(error => console.error("A critical error occurred in the debugger:", error));