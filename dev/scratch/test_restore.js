
import fetch from 'node-fetch';

const token = process.env.OFAPI_TEST_TOKEN || "FAKE-JWT-REPLACE-WITH-A-REAL-TOKEN";

async function test() {
    try {
        const response = await fetch("http://localhost:3000/api/system/restore/prd", {
            "headers": {
                "accept": "*/*",
                "accept-language": "es-ES,es;q=0.6",
                "content-type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            "body": JSON.stringify({"restore":false}),
            "method": "PUT"
        });
        const data = await response.json();
        console.log("RESPONSE_START");
        console.log(JSON.stringify(data, null, 2));
        console.log("RESPONSE_END");
    } catch (error) {
        console.error("Fetch error:", error.message);
    }
}
test();
