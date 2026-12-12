import "dotenv/config";

const mcpUrl = "http://localhost:3000/api/system/mcp/server/prd";
const token = process.env.OFAPI_TEST_TOKEN || "FAKE-JWT-REPLACE-WITH-A-REAL-TOKEN";

async function callMcp(method, params = {}) {
    const response = await fetch(mcpUrl, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json, text/event-stream",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
            jsonrpc: "2.0",
            id: Date.now(),
            method: method,
            params: params
        })
    });
    const text = await response.text();
    const lines = text.split("\n");
    for (const line of lines) {
        if (line.startsWith("data: ")) {
            const data = line.slice(6);
            return JSON.parse(data);
        }
    }
    return JSON.parse(text);
}

async function run() {
    try {
        console.log("Calling endpoint_source_summary via MCP...");
        const result = await callMcp("tools/call", {
            name: "endpoint_source_summary",
            arguments: {
                idendpoint: "0f9b28e3-5412-45dd-82f6-c5bf1778d104" // The id from system.js
            }
        });
        console.log("Result:", JSON.stringify(result, null, 2));
    } catch (error) {
        console.error("Error:", error);
    }
}

run();
