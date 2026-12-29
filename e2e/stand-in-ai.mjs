// Answers like an OpenAI-style service, so the tests need no key and cost nothing.
import { createServer } from "node:http"

let calls = 0
createServer((request, response) => {
  let body = ""
  request.on("data", (part) => (body += part))
  request.on("end", () => {
    const send = (data) => {
      response.writeHead(200, { "Content-Type": "application/json" })
      response.end(JSON.stringify(data))
    }
    if (request.url === "/") return send({ ok: true })
    if (request.url === "/v1/models") return send({ object: "list", data: [{ id: "stand-in-model", object: "model" }] })
    calls++
    const answer = body.includes("You review the record")
      ? { summary: "A made-up review.", findings: [{ finding: "Few trades", evidence: "Only a few closed" }], suggestions: ["Keep notes"] }
      : { action: calls % 2 ? "TAKE" : "SKIP", confidence: 60, reason: "A made-up answer." }
    send({
      choices: [{ index: 0, finish_reason: "stop", message: { role: "assistant", content: JSON.stringify(answer) } }],
      usage: { prompt_tokens: 100, completion_tokens: 10 },
    })
  })
}).listen(4010, "127.0.0.1")
