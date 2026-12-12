import "dotenv/config";

const url = "http://localhost:3000/api/system/api/endpoint/source/summary/prd";
const token = process.env.OFAPI_TEST_TOKEN || "FAKE-JWT-REPLACE-WITH-A-REAL-TOKEN";

async function run() {
    console.log(`Testing POST ${url}...`);
    try {
        const testRes = await fetch(url, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "User-Agent": "Mozilla/5.0"
            }
        });
        const body = await testRes.text();
        console.log(`Response: ${testRes.status} ${testRes.statusText}`);
        console.log(`Body: ${body}`);
    } catch (err) {
        console.error(`Error:`, err.message);
    }
}

run();
