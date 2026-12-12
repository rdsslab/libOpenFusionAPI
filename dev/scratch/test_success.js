import "dotenv/config";

const url = "http://localhost:3000/api/system/api/endpoint/source/summary/prd";
const token = process.env.OFAPI_TEST_TOKEN || "FAKE-JWT-REPLACE-WITH-A-REAL-TOKEN";

async function test() {
    console.log(`Testing POST ${url} with body...`);
    const response = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "User-Agent": "Mozilla/5.0",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
            idendpoint: "0f9b28e3-5412-45dd-82f6-c5bf1778d104"
        })
    });
    console.log(`Response: ${response.status} ${response.statusText}`);
    const data = await response.text();
    console.log(`Body: ${data}`);
}

test();
